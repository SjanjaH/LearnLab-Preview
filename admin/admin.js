/* Адмінка learnlab.digital
   Працює з ../api/api.php. Якщо API недоступне (наприклад, у попередньому перегляді), вмикається демо-режим без збереження. */
{
const API="../api/api.php",IMG_BASE="../api/";
const FMTS=[{"n":"Інтелектуально-розважальні","f":[["quiz","Квіз / вікторина"],["casino","Інтелектуальне казино"],["gameteka","Тематична ігротека"],["show","Ігрове шоу"]]},{"n":"Сюжетно-пригодницькі","f":[["detective","Детективна гра"],["quest","Квест"],["legend","Гра-легенда"],["immersive","Імерсивна пригода"]]},{"n":"Командно-інтеграційні","f":[["coop","Кооперативна гра"],["onb","Ігровий онбординг"],["net","Структурований нетворкінг"]]},{"n":"Симуляційно-навчальні","f":[["biz","Бізнес-гра"],["sim","Управлінська симуляція"],["strategic","Стратегічна гра"],["trainer","Ігровий тренажер-практикум"]]},{"n":"Творчо-експериментальні","f":[["workshop","Творча чи культурна майстерня"],["story","Сторітелінгова гра"],["art","Командний артпроєкт"]]},{"n":"Рефлексивно-святкові","f":[["retro","Ігрова ретроспектива"],["thanks","Подія вдячності"],["chronicle","Командна хроніка"],["capsule","Капсула часу"]]},{"n":"Фасилітаційно-проєктні","f":[["strat","Ігрова стратегічна сесія"],["lab","Лабораторія ідей"],["hack","Хакатон"],["session","Командна сесія"]]}];
const ICONS=[["rubik","Кубик Рубіка"],["dice","Кубики"],["sparkles","Зірочки"],["rook","Шахова тура"],["hand","Рука"],["chain","Ланцюг"],["controller","Геймпад"],["rings","Кільця"],["star-orbit","Зірка на орбіті"],["orbit","Орбіта"],["torus","Тор"],["cube","Куб"]];
const TYPES={game:"Гра",deck:"Колода / картки",solution:"Готове рішення",workshop:"Воркшоп / програма",case:"Реалізований кейс"};
const STS={ready:"Готово до проведення",case:"Реалізований кейс",dev:"У розробці"};
const WAYS={R:"Ready to Play",T:"Tailor Made",D:"Experience Design"};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2800)};
const imgUrl=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(p||"")?IMG_BASE+p:(String(p||"").startsWith("blob:")?p:"");
const fmtName=Object.fromEntries(FMTS.flatMap(d=>d.f));
const ERR={auth:"Сеанс завершився, увійдіть знову.",csrf:"Сеанс завершився, оновіть сторінку.",bad_image:"Файл не схожий на зображення.",too_large:"Файл завеликий (до 10 МБ).",required_n:"Вкажіть назву.",required_t:"Вкажіть назву послуги.",bad_password:"Невірний пароль.",locked:"Забагато спроб. Спробуйте за 15 хвилин.",weak_password:"Пароль має містити щонайменше 10 символів.",already_setup:"Пароль уже задано.",quota:"Забагато записів у розділі.",required_text:"Впишіть текст відгуку."};
const errText=e=>ERR[e&&e.code]||"Не вдалося зберегти. Спробуйте ще раз.";

let D={profile:{},items:{},cyfro:{},services:{},gallery:{},reviews:{},posts:{}},csrf="",demo=false,tab="profil",editing=null,q="",filter="all";

/* ---------- data layer ---------- */
async function post(a,body){
  if(demo)return demoPost(a,body);
  const r=await fetch(API+"?a="+a,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-CSRF":csrf},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({ok:false,error:"bad_response"}));
  if(!j.ok)throw Object.assign(new Error(j.error),{code:j.error});
  if(j.data){D=norm(j.data);csrf=j.csrf||csrf}return j}
async function upload(file){
  const b=await shrink(file);
  if(demo)return URL.createObjectURL(b);
  const fd=new FormData();fd.append("file",b,"img."+((b.type||"image/jpeg").split("/")[1]));
  const r=await fetch(API+"?a=upload",{method:"POST",credentials:"same-origin",headers:{"X-CSRF":csrf},body:fd});
  const j=await r.json().catch(()=>({ok:false}));if(!j.ok)throw Object.assign(new Error(j.error),{code:j.error});return j.path}
function demoPost(a,{col,id,data}={}){
  if(a==="save"){id=id||("x"+Date.now().toString(36));D[col][id]={...data};return{ok:true,id}}
  if(a==="patch"){D[col][id]={...D[col][id],...data};return{ok:true}}
  if(a==="delete"){delete D[col][id];return{ok:true}}
  if(a==="profile"){D.profile={...data};return{ok:true}}
  if(a==="restore"){D=norm(data);return{ok:true}}
  return{ok:true}}
const norm=d=>{const o={profile:{},items:{},cyfro:{},services:{},gallery:{},reviews:{},posts:{}};for(const k in o)if(d&&d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k]))o[k]=d[k];return o};
async function shrink(file,max=1800){
  try{const bmp=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bmp.width,bmp.height));if(k===1&&file.size<2.5e6)return file;
    const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(b=>r(b||file),"image/jpeg",.86))}catch(e){return file}}
const sorted=col=>Object.entries(D[col]).map(([id,r])=>({...r,id})).sort((a,b)=>(a.o??999)-(b.o??999));
const nextO=col=>Object.values(D[col]).reduce((m,r)=>Math.max(m,r.o||0),0)+10;

/* ---------- start ---------- */
async function start(){demo=true;$("demo").hidden=false;D=norm(JSON.parse(JSON.stringify(window.LEARNLAB_PREVIEW_STATE||{})));showApp()}
function showLogin(setup){$("app").hidden=true;$("logout").hidden=true;const L=$("login");L.hidden=false;
  L.innerHTML=`<form class="form hud loginbox" id="lform" novalidate><h1>${setup?"Перше налаштування":"Вхід в адмінку"}</h1>
  ${setup?`<p class="hint">Придумайте пароль (щонайменше 10 символів). Забули пароль: видаліть файл api/data/config.php і задайте новий.</p>`:""}
  <label>Пароль<input type="password" name="pw" autocomplete="${setup?"new-password":"current-password"}" autofocus></label>
  ${setup?`<label>Повторіть пароль<input type="password" name="pw2" autocomplete="new-password"></label>`:""}
  <div class="msg" id="lmsg" role="status"></div><div class="btns"><button class="btn" type="submit">${setup?"Зберегти пароль":"Увійти"}</button></div></form>`;
  $("lform").onsubmit=async e=>{e.preventDefault();const f=e.target,pw=f.elements.pw.value,m=$("lmsg");
    if(setup){if(pw.length<10){m.textContent=ERR.weak_password;return}if(pw!==f.elements.pw2.value){m.textContent="Паролі не збігаються.";return}}
    try{await post(setup?"setup":"login",{password:pw});showApp()}catch(er){m.textContent=ERR[er.code]||"Не вдалося увійти."}}}
function showApp(){$("login").hidden=true;$("app").hidden=false;$("logout").hidden=demo;route()}
$("logout").onclick=async()=>{try{await post("logout")}catch(e){}location.reload()};

/* ---------- views ---------- */
function route(){tab=(location.hash.slice(1)||"profil");if(!VIEWS[tab])tab="profil";editing=null;q="";filter="all";
  document.querySelectorAll("#tabs a").forEach(a=>a.classList.toggle("on",a.dataset.t===tab));render()}
window.addEventListener("hashchange",()=>{if(!$("app").hidden)route()});
function render(){VIEWS[tab]();window.scrollTo(0,0)}
const P=html=>$("panel").innerHTML=html;
const head=(t,p,btn)=>`<div class="ph"><div><h1>${t}</h1>${p?`<p>${p}</p>`:""}</div>${btn||""}</div>`;
const imgField=(name,val,hint)=>`<label>Зображення <small>${hint||"Найкраще горизонтальне 16:9, напр. 1600×900. Фото іншої форми теж покажеться повністю, без обрізання. JPG, PNG або WebP."}</small><div class="imgfield"><div class="pv${hint?" sq":""}" id="pv_${name}" style="background-image:${imgUrl(val)?`url('${imgUrl(val)}')`:"none"}"></div><input type="file" accept="image/jpeg,image/png,image/webp" data-img="${name}"><input type="hidden" name="${name}" value="${esc(val||"")}">${val?`<button type="button" class="eb" data-clearimg="${name}">Прибрати</button>`:""}</div></label>`;
function rowHtml(col,r,title,sub,togLabel){const th=imgUrl(r.img);return`<div class="row${r.hidden?" hid":""}"><div class="th" style="${th?`background-image:url('${th}')`:""}">${th?"":esc((title||"?").replace(/[«»"]/g,"").slice(0,1))}</div><div><b>${esc(title)}</b><div class="sub">${sub}</div></div><div class="acts"><button class="eb" data-edit="${esc(r.id)}">Редагувати</button><button class="eb" data-tog="${esc(r.id)}">${togLabel||(r.hidden?"Показати":"Приховати")}</button><button class="eb warn" data-del="${esc(r.id)}">Видалити</button></div></div>`}
function listTools(placeholder,filters){return`<div class="tools"><input type="search" id="q" placeholder="${placeholder}" value="${esc(q)}">${filters?filters.map(([k,l])=>`<button class="chip${filter===k?" on":""}" data-filter="${k}">${l}</button>`).join(""):""}</div>`}

const VIEWS={
profil(){const p=D.profile||{};
  P(head("Профіль","Фото, біографія та соцмережі показуються на головній learnlab.digital і в розділі «Контакт» на (НЕ)КОРПОРАТИВ.")+
  `<form class="form hud ed" id="pf" novalidate>${imgField("photo",p.photo,"Портретне фото для головної. JPG, PNG або WebP.")}
  <label>Короткий текст «Про мене» <small>2–3 речення, які видно одразу на головній. Повний текст відкривається кнопкою «Розгорнути». Порожнє поле: показується перший абзац біографії.</small><textarea name="bio_s" maxlength="900" style="min-height:90px">${esc(p.bio_s||"")}</textarea></label>
  <label>Повна біографія <small>Абзаци розділяйте порожнім рядком. Порожнє поле: показується текст за замовчуванням.</small><textarea name="bio" style="min-height:240px">${esc(p.bio||"")}</textarea></label>
  <div class="two"><label>Facebook<input type="url" name="fb" value="${esc(p.fb||"")}" placeholder="https://facebook.com/…"></label><label>Instagram<input type="url" name="ig" value="${esc(p.ig||"")}" placeholder="https://instagram.com/…"></label></div>
  <label>LinkedIn<input type="url" name="li" value="${esc(p.li||"")}" placeholder="https://www.linkedin.com/in/…"></label>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти профіль</button></div></form>`);
  bindImg();
  $("pf").onsubmit=async e=>{e.preventDefault();const f=e.target,m=$("msg"),data={photo:f.elements.photo.value,bio_s:f.elements.bio_s.value.trim(),bio:f.elements.bio.value.trim()};
    for(const k of["fb","ig","li"]){const v=f.elements[k].value.trim();if(v&&!/^https:\/\/\S+$/i.test(v)){m.textContent="Посилання мають починатися з https://";return}data[k]=v}
    m.textContent="Зберігаю…";try{await post("profile",{data});m.textContent="";toast("Профіль збережено")}catch(er){m.textContent=errText(er)}}},

katalog(){
  if(editing!==null)return itemEditor();
  const fl=[["all","Усі"],["main","На головній"],["nk","У (НЕ)КОРПОРАТИВ"],["game","Ігри"],["deck","Колоди"],["solution","Готові рішення"],["hid","Приховані"]];
  const list=sorted("items").filter(r=>(!q||(r.n+" "+r.k+" "+r.d).toLowerCase().includes(q))&&(filter==="all"||(filter==="main"&&r.main)||(filter==="nk"&&(r.f||[]).length)||(filter==="hid"&&r.hidden)||r.type===filter));
  P(head("Каталог","Ігри, колоди, готові рішення та кейси. Усе, крім кейсів і прихованого, показується в Ігротеці GamEduHacking на learnlab.digital/igroteka. Позначка «заповнити деталі» означає, що бракує мети, аудиторії чи компетентностей.",`<button class="btn" data-new>+ Додати</button>`)+
  listTools("Пошук за назвою чи описом",fl)+`<div class="list">${list.map(r=>rowHtml("items",r,r.n,`<span class="badge">${TYPES[r.type]||"Гра"}</span>${r.main?`<span class="badge o">на головній</span>`:""}${(r.f||[]).length?`<span class="badge o">(НЕ)КОРПОРАТИВ: ${(r.f||[]).length}</span>`:""}${r.st==="dev"?`<span class="badge g">у розробці</span>`:""}${r.type!=="case"&&!(r.goal&&(r.aud||[]).length&&(r.comp||[]).length)?`<span class="badge g">заповнити деталі</span>`:""}${r.hidden?`<span class="badge g">приховано</span>`:""}`)).join("")||`<div class="empty">Нічого не знайдено.</div>`}</div>`)},

cyfrobox(){
  if(editing!==null)return cyfroEditor();
  const cats=Object.entries(TAX.TASKS).filter(([k])=>sorted("cyfro").some(r=>TAX.tasks(r).includes(k)));
  const list=sorted("cyfro").filter(r=>(!q||(r.n+" "+r.s+" "+(r.tags||[]).join(" ")).toLowerCase().includes(q))&&(filter==="all"||(filter==="hid"?r.hidden:TAX.tasks(r).includes(filter))));
  P(head("Цифробокс","Цифрові рішення для загального користування на cyfrobox.learnlab.digital: інструменти, шаблони, тренажери. Кожне має свою сторінку з описом і кнопкою «Відкрити».",`<button class="btn" data-new>+ Додати рішення</button>`)+
  listTools("Пошук",[["all","Усі"],...cats,["hid","Приховані"]])+`<div class="list">${list.map(r=>rowHtml("cyfro",r,r.n,`<span class="badge">${esc(TAX.tasks(r).map(k=>TAX.TASKS[k]).join(" · ")||"Без категорії")}</span>${r.st==="soon"?`<span class="badge g">скоро</span>`:`<span class="badge o">доступно</span>`}${r.url?"":`<span class="badge g">без посилання</span>`}${r.hidden?`<span class="badge g">приховано</span>`:""}`)).join("")||`<div class="empty">Тут поки порожньо. Натисніть «+ Додати рішення».</div>`}</div>`)},

posluhy(){
  if(editing!==null)return serviceEditor();
  P(head("Послуги","Картки в розділі «Послуги» на головній. Порядок змінюється полем «Порядок».",`<button class="btn" data-new>+ Додати послугу</button>`)+
  `<div class="list">${sorted("services").map(r=>rowHtml("services",{...r,img:""},r.t,`<span class="badge">${(ICONS.find(i=>i[0]===r.ic)||["",""])[1]}</span>${r.hl?`<span class="badge o">виділена</span>`:""}${r.link?`<span class="badge">з посиланням</span>`:""}${r.hidden?`<span class="badge g">приховано</span>`:""}`)).join("")}</div>`)},

vidhuky(){
  if(editing!==null)return reviewEditor();
  const items=sorted("items"),list=sorted("reviews").filter(r=>(!q||(r.name+" "+r.role+" "+r.text).toLowerCase().includes(q))&&(filter==="all"||(filter==="main"&&r.main)||(filter==="hid"&&r.hidden)));
  P(head("Відгуки","Відгуки учасників і замовників. Позначені «на головній» показуються в розділі «Відгуки» на learnlab.digital (до 6; якщо не позначено жодного, показуються перші 6). Відгук, привʼязаний до гри, зʼявляється ще й на її сторінці в Ігротеці.".replace(/ʼ/g,"’"),`<button class="btn" data-new>+ Додати відгук</button>`)+
  listTools("Пошук за імʼям чи текстом".replace("ʼ","’"),[["all","Усі"],["main","На головній"],["hid","Приховані"]])+
  `<div class="list">${list.map(r=>{const g=items.find(x=>x.id===r.g);return rowHtml("reviews",r,r.name||"Без імені",`${r.role?`<span class="badge">${esc(r.role)}</span>`:""}${g?`<span class="badge">${esc(g.n)}</span>`:""}${r.main?`<span class="badge o">на головній</span>`:""}${r.hidden?`<span class="badge g">приховано</span>`:""}<span class="q">${esc(String(r.text).slice(0,90))}${String(r.text).length>90?"…":""}</span>`)}).join("")||`<div class="empty">Відгуків поки немає. Натисніть «+ Додати відгук».</div>`}</div>`)},

blog(){
  if(editing!==null)return postEditor();
  const list=Object.entries(D.posts).map(([id,r])=>({...r,id})).sort((a,b)=>((!!b.pin)-(!!a.pin))||String(b.date).localeCompare(String(a.date)))
    .filter(r=>(!q||(r.t+" "+r.ex+" "+r.body).toLowerCase().includes(q))&&(filter==="all"||(filter==="hid"&&r.hidden)||(filter==="pub"&&!r.hidden)));
  P(head("Блог","Статті й корисні матеріали на learnlab.digital/blog. Три найсвіжіші також показуються на головній. Чернетки бачите лише ви.",`<button class="btn" data-new>+ Нова стаття</button>`)+
  listTools("Пошук у статтях",[["all","Усі"],["pub","Опубліковані"],["hid","Чернетки"]])+
  `<div class="list">${list.map(r=>rowHtml("posts",r,r.t,`<span class="badge">${esc(r.date||"")}</span>${r.pin?`<span class="badge o">закріплена</span>`:""}${r.hidden?`<span class="badge g">чернетка</span>`:`<span class="badge o">опублікована</span>`}${(r.tags||[]).map(t=>`<span class="badge">${esc(t)}</span>`).join("")}`,r.hidden?"Опублікувати":"У чернетки")).join("")||`<div class="empty">Статей поки немає. Натисніть «+ Нова стаття».</div>`}</div>`)},

halereya(){const items=sorted("items"),opts=g=>`<option value="">Без привʼязки</option>`.replace("ʼ","’")+items.map(x=>`<option value="${esc(x.id)}"${g===x.id?" selected":""}>${esc(x.n)}</option>`).join("");
  const list=Object.entries(D.gallery).map(([id,r])=>({...r,id})).sort((a,b)=>(b.o||0)-(a.o||0));
  P(head("Галерея","Фото з проєктів показуються в розділі «Про мене» на (НЕ)КОРПОРАТИВ. Фото, привʼязане до гри, зʼявиться ще й на сторінці цієї гри.".replace(/ʼ/g,"’"))+
  `<div class="gal"><label class="upl">＋ Додати фото<span class="hint">Можна кілька одразу</span><input type="file" id="gup" accept="image/jpeg,image/png,image/webp" multiple></label>${list.map(p=>`<div class="gi"><div class="im" style="background-image:url('${imgUrl(p.img)}')"></div><div class="c"><input type="text" placeholder="Підпис" value="${esc(p.cap||"")}" data-cap="${esc(p.id)}" maxlength="200"><select data-gg="${esc(p.id)}">${opts(p.g)}</select><button class="eb warn" data-gdel="${esc(p.id)}">Видалити</button></div></div>`).join("")}</div>`);
  $("gup").onchange=async e=>{const fs=[...e.target.files];let n=0;for(const f of fs){n++;toast(`Завантажую ${n} з ${fs.length}…`);try{const path=await upload(f);await post("save",{col:"gallery",id:"",data:{img:path,cap:"",g:"",o:Date.now()}})}catch(er){toast(errText(er));break}}render();toast("Фото додано")}},

kopiya(){
  P(head("Резервна копія","Збережіть копію всіх даних сайту (тексти, каталог, Цифробокс, послуги, галерея). Самі фото лежать у папці api/uploads на хостингу: їх варто зберігати окремо через Файловий менеджер.")+
  `<div class="hud ed"><h2>Експорт</h2><div class="btns"><button class="btn" id="dl">Завантажити файл</button><button class="btn ghost" id="cp">Копіювати JSON</button></div>
  <div class="sep"></div><h2>Відновлення</h2><p class="hint">Вставте JSON з експорту. Усі поточні дані буде замінено.</p>
  <textarea id="rj" style="width:100%;min-height:160px;font:13px/1.4 monospace;padding:10px;border:1px solid var(--line)"></textarea>
  <div class="btns" style="margin-top:10px"><button class="btn" id="rs">Відновити з копії</button></div><div class="msg" id="msg"></div></div>`);
  const json=()=>JSON.stringify(D,null,1);
  $("dl").onclick=()=>{try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([json()],{type:"application/json"}));a.download="learnlab-backup-"+new Date().toLocaleDateString("uk-UA").replace(/\./g,"-")+".json";document.body.append(a);a.click();a.remove()}catch(e){toast("Скористайтеся кнопкою «Копіювати JSON»")}};
  $("cp").onclick=()=>navigator.clipboard.writeText(json()).then(()=>toast("Скопійовано"),()=>toast("Не вдалося скопіювати"));
  let armed=false;$("rs").onclick=async()=>{const m=$("msg");let data;try{data=JSON.parse($("rj").value)}catch(e){m.textContent="Це не схоже на JSON з експорту.";return}
    if(!armed){armed=true;$("rs").textContent="Точно замінити всі дані? Натисніть ще раз";return}
    try{await post("restore",{data});m.textContent="Дані відновлено.";$("rs").textContent="Відновити з копії";armed=false}catch(er){m.textContent=errText(er)}}}
};

/* ---------- editors ---------- */
const TAX=window.LLTax;
const checks=(dict,selected,name)=>Object.entries(dict).map(([k,v])=>`<label class="ck"><input type="checkbox" name="${name}" value="${k}"${selected.includes(k)?" checked":""}> ${esc(v)}</label>`).join("");
const selected=(f,name)=>[...f.querySelectorAll(`[name="${name}"]:checked`)].map(x=>x.value);
const FMT={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид"};
const AUTHORS=["Авторська розробка","Спільна розробка","Розроблено на замовлення","Адаптація моделі","Гра іншого автора"];
const ROLES=["Авторка","Авторка й ведуча","Співавторка","Авторка адаптації","Ведуча","Фасилітаторка","Авторка концепції"];
function itemEditor(){const r=editing?{...D.items[editing]}:{n:"",k:"",type:"game",st:"ready",s:"",d:"",goal:"",comp:[],aud:[],dur:"",ppl:"",fmt:["offline"],author:"",role:"",p:"",w:["R"],f:[],img:"",imgs:[],video:"",link:"",main:false,o:nextO("items")};
  const allTags=k=>[...new Set(Object.values(D.items).flatMap(x=>x[k]||[]))];
  P(head(editing?"Редагування":"Новий елемент",`<a href="#katalog" data-back>← До каталогу</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <h2>Основне</h2>
  <label>Назва<input type="text" name="n" maxlength="120" value="${esc(r.n)}" placeholder="«Назва»"></label>
  <div class="two"><label>Тип<select name="type">${Object.entries(TYPES).map(([k,l])=>`<option value="${k}"${r.type===k?" selected":""}>${l}</option>`).join("")}</select></label>
  <label>Підпис над назвою <small>Напр.: Бізнес-гра, Колода карток, Онлайн-воркшоп</small><input type="text" name="k" maxlength="80" value="${esc(r.k)}"></label></div>
  <label>Статус<select name="st">${Object.entries(STS).map(([k,l])=>`<option value="${k}"${r.st===k?" selected":""}>${l}</option>`).join("")}</select></label>
  <label>Короткий опис <small>1–2 речення для картки в каталозі</small><textarea name="s" maxlength="400" style="min-height:80px">${esc(r.s||"")}</textarea></label>
  <label>Повний опис <small>Абзаци розділяйте порожнім рядком</small><textarea name="d" maxlength="4000">${esc(r.d)}</textarea></label>
  <div class="sep"></div><h2>Для кого і навіщо</h2>
  <fieldset><legend>Тематика для фільтрів</legend><p class="hint">Позначте одну або кілька категорій. Докладні компетентності залишаються нижче.</p><div class="cks">${checks(TAX.TOPICS,editing?TAX.topics({...r,id:editing}):[],"topics")}</div></fieldset>
  <fieldset><legend>Аудиторія для фільтрів</legend><div class="cks">${checks(TAX.AUD,editing?TAX.audience({...r,id:editing}):[],"audGroups")}</div></fieldset>
  <label>Мета <small>Що змінюється для учасників після гри</small><textarea name="goal" maxlength="2000" style="min-height:90px">${esc(r.goal||"")}</textarea></label>
  <label>Компетентності <small>Через кому: комунікація, лідерство, зворотний зв’язок</small><input type="text" name="comp" list="dl_comp" value="${esc((r.comp||[]).join(", "))}"><datalist id="dl_comp">${allTags("comp").map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label>
  <label>Цільова аудиторія <small>Через кому: керівники, команди, громадські організації</small><input type="text" name="aud" list="dl_aud" value="${esc((r.aud||[]).join(", "))}"><datalist id="dl_aud">${allTags("aud").map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label>
  <div class="two"><label>Тривалість <small>Напр.: 3 год, 1 день</small><input type="text" name="dur" maxlength="80" value="${esc(r.dur||"")}"></label><label>Кількість учасників <small>Напр.: 10–30 учасників</small><input type="text" name="ppl" maxlength="80" value="${esc(r.ppl||"")}"></label></div>
  <fieldset><legend>Формат проведення</legend><div class="cks">${Object.entries(FMT).map(([k,l])=>`<label class="ck"><input type="checkbox" name="fmt" value="${k}"${(r.fmt||[]).includes(k)?" checked":""}> ${l}</label>`).join("")}</div></fieldset>
  <div class="two"><label>Авторство <small>Оберіть або впишіть: напр. «Гра Анни Меламед»</small><input type="text" name="author" list="dl_author" maxlength="160" value="${esc(r.author||"")}"><datalist id="dl_author">${AUTHORS.map(t=>`<option value="${t}">`).join("")}</datalist></label>
  <label>Моя роль<input type="text" name="role" list="dl_role" maxlength="120" value="${esc(r.role||"")}"><datalist id="dl_role">${ROLES.map(t=>`<option value="${t}">`).join("")}</datalist></label></div>
  <div class="sep"></div><h2>Фото й відео</h2>
  ${imgField("img",r.img).replace("Зображення <small>","Обкладинка <small>")}
  <div><b style="display:block;margin-bottom:6px">Фото з використання <span class="hint">до 12 фото: як гра виглядає на подіях</span></b><div class="gal" id="imgs">${(r.imgs||[]).map(x=>`<div class="gi" data-path="${esc(x)}"><div class="im" style="background-image:url('${imgUrl(x)}')"></div><div class="c"><button type="button" class="eb warn" data-rmimg>Прибрати</button></div></div>`).join("")}<label class="upl" style="min-height:120px">＋ Додати фото<input type="file" id="imgsup" accept="image/jpeg,image/png,image/webp" multiple></label></div></div>
  <label>Посилання на відео <small>YouTube, Vimeo, Facebook тощо (https://…)</small><input type="url" name="video" value="${esc(r.video||"")}"></label>
  <label>Інше посилання <small>Необов’язково: сторінка продукту, магазин, демо</small><input type="url" name="link" value="${esc(r.link)}"></label>
  <div class="sep"></div><h2>Де показувати</h2>
  <fieldset><legend>Сайт learnlab.digital</legend><label class="ck"><input type="checkbox" name="main"${r.main?" checked":""}> Серед вибраних на головній</label><p class="hint" style="margin:4px 0 0">В Ігротеці GamEduHacking показуються всі ігри, колоди, рішення та воркшопи, крім прихованих і реалізованих кейсів.</p></fieldset>
  <fieldset><legend>Спосіб співпраці (для (НЕ)КОРПОРАТИВ)</legend><div class="cks">${Object.entries(WAYS).map(([k,l])=>`<label class="ck"><input type="checkbox" name="w" value="${k}"${(r.w||[]).includes(k)?" checked":""}> ${l}</label>`).join("")}</div></fieldset>
  <fieldset><legend>Формати (НЕ)КОРПОРАТИВ</legend><p class="hint" style="margin:0 0 6px">Позначте хоча б один формат, щоб гра була в ігротеці (НЕ)КОРПОРАТИВ.</p><div class="cks">${FMTS.map((d,i)=>`<div class="dgrp">${i+1} · ${d.n}</div>`+d.f.map(([id,n])=>`<label class="ck"><input type="checkbox" name="f" value="${id}"${(r.f||[]).includes(id)?" checked":""}> ${n}</label>`).join("")).join("")}</div></fieldset>
  <div class="two"><label>Порядок <small>Менше число стоїть вище</small><input type="number" name="o" value="${esc(r.o)}"></label><label class="ck" style="align-self:end"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Приховати з сайту</label></div>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#katalog" data-back>Скасувати</a></div></form>`);
  bindImg();
  $("imgsup").onchange=async e=>{const box=$("imgs"),up=box.querySelector(".upl");
    for(const f of [...e.target.files]){if(box.querySelectorAll("[data-path]").length>=12){toast("Не більше 12 фото");break}
      toast("Завантажую фото…");try{const path=await upload(f);const d=document.createElement("div");d.className="gi";d.dataset.path=path;d.innerHTML=`<div class="im" style="background-image:url('${imgUrl(path)}')"></div><div class="c"><button type="button" class="eb warn" data-rmimg>Прибрати</button></div>`;box.insertBefore(d,up)}catch(er){toast(errText(er));break}}
    e.target.value="";toast("Фото додано. Не забудьте зберегти.")};
  const tl=v=>v.split(",").map(x=>x.trim()).filter(Boolean);
  $("ef").onsubmit=e=>saveForm(e,"items",f=>{const fmt=[...f.querySelectorAll("[name=fmt]:checked")].map(x=>x.value),dur=f.dur.value.trim(),ppl=f.ppl.value.trim();
    const pp=[dur,ppl,fmt.map(x=>FMT[x].toLowerCase()).join(" / ")].filter(Boolean).join(" · ");
    return{n:f.n.value.trim(),k:f.k.value.trim(),type:f.type.value,st:f.st.value,s:f.s.value.trim(),d:f.d.value.trim(),goal:f.goal.value.trim(),comp:tl(f.comp.value),aud:tl(f.aud.value),topics:selected(f,"topics").length?selected(f,"topics"):["other"],audGroups:selected(f,"audGroups"),dur,ppl,fmt,author:f.author.value.trim(),role:f.role.value.trim(),
      p:pp||r.p||"",img:f.img.value,imgs:[...document.querySelectorAll("#imgs [data-path]")].map(x=>x.dataset.path),video:f.video.value.trim(),link:f.link.value.trim(),main:f.main.checked,
      w:[...f.querySelectorAll("[name=w]:checked")].map(x=>x.value),f:[...f.querySelectorAll("[name=f]:checked")].map(x=>x.value),o:+f.o.value||999,hidden:f.hidden.checked}},
    d=>(d.link&&!/^https:\/\//i.test(d.link))||(d.video&&!/^https:\/\//i.test(d.video))?"Посилання мають починатися з https://":"")}
function cyfroEditor(){const r=editing?{...D.cyfro[editing]}:{n:"",cat:"",s:"",d:"",url:"",btn:"Відкрити",img:"",tags:[],st:"live",o:nextO("cyfro")};
  const cats=[...new Set(Object.values(D.cyfro).map(x=>x.cat).filter(Boolean))];
  P(head(editing?"Редагування рішення":"Нове цифрове рішення",`<a href="#cyfrobox" data-back>← До Цифробоксу</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <label>Назва<input type="text" name="n" maxlength="120" value="${esc(r.n)}"></label>
  <fieldset><legend>Завдання для фільтрів</legend><div class="cks">${checks(TAX.TASKS,editing?TAX.tasks({...r,id:editing}):[],"tasks")}</div></fieldset>
  <div class="two"><label>Тип інструменту<select name="kind">${Object.entries(TAX.KINDS).map(([k,v])=>`<option value="${k}"${TAX.kind({...r,id:editing})===k?" selected":""}>${v}</option>`).join("")}</select></label>
  <label>Статус<select name="st"><option value="live"${r.st==="live"?" selected":""}>Доступно</option><option value="soon"${r.st==="soon"?" selected":""}>Скоро</option></select></label></div>
  <label>Короткий опис <small>Для картки в каталозі, 1–2 речення</small><textarea name="s" maxlength="320" style="min-height:80px">${esc(r.s)}</textarea></label>
  <label>Детальний опис і як користуватися <small>Абзаци розділяйте порожнім рядком</small><textarea name="d" maxlength="6000" style="min-height:180px">${esc(r.d)}</textarea></label>
  <div class="two"><label>Посилання на рішення <small>https://…</small><input type="url" name="url" value="${esc(r.url)}"></label><label>Текст кнопки<input type="text" name="btn" maxlength="40" value="${esc(r.btn||"Відкрити")}"></label></div>
  ${imgField("img",r.img)}
  <label>Теги <small>Через кому</small><input type="text" name="tags" value="${esc((r.tags||[]).join(", "))}"></label>
  <div class="two"><label>Порядок<input type="number" name="o" value="${esc(r.o)}"></label><label class="ck" style="align-self:end"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Приховати з сайту</label></div>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#cyfrobox" data-back>Скасувати</a></div></form>`);
  bindImg();$("ef").onsubmit=e=>saveForm(e,"cyfro",f=>({n:f.n.value.trim(),cat:selected(f,"tasks").map(k=>TAX.TASKS[k])[0]||"Рішення",tasks:selected(f,"tasks").length?selected(f,"tasks"):["other"],kind:f.kind.value,st:f.st.value,s:f.s.value.trim(),d:f.d.value.trim(),url:f.url.value.trim(),btn:f.btn.value.trim()||"Відкрити",img:f.img.value,tags:f.tags.value.split(",").map(x=>x.trim()).filter(Boolean),o:+f.o.value||999,hidden:f.hidden.checked}),d=>d.url&&!/^https:\/\//i.test(d.url)?"Посилання має починатися з https://":"")}
function serviceEditor(){const r=editing?{...D.services[editing]}:{t:"",d:"",ic:"rubik",link:"",hl:false,o:nextO("services")};
  P(head(editing?"Редагування послуги":"Нова послуга",`<a href="#posluhy" data-back>← До послуг</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <label>Назва<input type="text" name="t" maxlength="80" value="${esc(r.t)}"></label>
  <label>Опис<textarea name="d" maxlength="700" style="min-height:110px">${esc(r.d)}</textarea></label>
  <div class="two"><label>Хромований символ<select name="ic">${ICONS.map(([k,l])=>`<option value="${k}"${r.ic===k?" selected":""}>${l}</option>`).join("")}</select></label>
  <label>Посилання <small>Необовʼязково. Без посилання кнопка веде до контактів</small><input type="url" name="link" value="${esc(r.link)}"></label></div>
  <label class="ck"><input type="checkbox" name="hl"${r.hl?" checked":""}> Виділити помаранчевим градієнтом</label>
  <div class="two"><label>Порядок<input type="number" name="o" value="${esc(r.o)}"></label><label class="ck" style="align-self:end"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Приховати з сайту</label></div>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#posluhy" data-back>Скасувати</a></div></form>`.replace(/ʼ/g,"’"));
  $("ef").onsubmit=e=>saveForm(e,"services",f=>({t:f.t.value.trim(),d:f.d.value.trim(),ic:f.ic.value,link:f.link.value.trim(),hl:f.hl.checked,o:+f.o.value||999,hidden:f.hidden.checked}),d=>d.link&&!/^https:\/\//i.test(d.link)?"Посилання має починатися з https://":"")}
function reviewEditor(){const r=editing?{...D.reviews[editing]}:{name:"",role:"",ev:"",text:"",img:"",g:"",date:"",main:true,o:nextO("reviews")};
  const items=sorted("items").filter(x=>x.n);
  P(head(editing?"Редагування відгуку":"Новий відгук",`<a href="#vidhuky" data-back>← До відгуків</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <label>Текст відгуку <small>Абзаци можна розділяти новим рядком</small><textarea name="text" maxlength="2000" style="min-height:170px">${esc(r.text)}</textarea></label>
  <div class="two"><label>Імʼя автора відгуку<input type="text" name="name" maxlength="120" value="${esc(r.name)}" placeholder="Напр.: Олена Петренко"></label>
  <label>Посада, організація <small>Необовʼязково</small><input type="text" name="role" maxlength="160" value="${esc(r.role)}" placeholder="HR-менеджерка, Інститут міста"></label></div>
  <div class="two"><label>Подія <small>Необовʼязково: тренінг, гра, дата</small><input type="text" name="ev" maxlength="160" value="${esc(r.ev)}" placeholder="Стратегічна сесія, листопад 2026"></label>
  <label>Привʼязати до гри чи продукту <small>Відгук зʼявиться на сторінці гри в Ігротеці</small><select name="g"><option value="">Без привʼязки</option>${items.map(x=>`<option value="${esc(x.id)}"${r.g===x.id?" selected":""}>${esc(x.n)}</option>`).join("")}</select></label></div>
  ${imgField("img",r.img,"Необовʼязково: фото або логотип автора, показується в маленькому колі. Без фото буде перша літера імені.")}
  <label class="ck"><input type="checkbox" name="main"${r.main?" checked":""}> Показувати на головній</label>
  <div class="two"><label>Порядок <small>Менше число стоїть вище</small><input type="number" name="o" value="${esc(r.o)}"></label><label class="ck" style="align-self:end"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Приховати з сайту</label></div>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#vidhuky" data-back>Скасувати</a></div></form>`.replace(/ʼ/g,"’"));
  bindImg();$("ef").onsubmit=e=>saveForm(e,"reviews",f=>({text:f.text.value.trim(),name:f.name.value.trim(),role:f.role.value.trim(),ev:f.ev.value.trim(),g:f.g.value,img:f.img.value,main:f.main.checked,o:+f.o.value||999,hidden:f.hidden.checked}),()=>"")}

const TR={а:"a",б:"b",в:"v",г:"h",ґ:"g",д:"d",е:"e",є:"ie",ж:"zh",з:"z",и:"y",і:"i",ї:"i",й:"i",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ь:"",ю:"iu",я:"ia",ы:"y",э:"e",ё:"io",ъ:""};
function newSlug(t){let s=[...String(t).toLowerCase()].map(c=>TR[c]??c).join("").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,36).replace(/-+$/,"")||"stattia";
  let id=s,n=2;while(D.posts[id]||D.items[id])id=s.slice(0,33)+"-"+n++;return id}
function postEditor(){const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const r=editing?{...D.posts[editing]}:{t:"",date:today,img:"",ex:"",body:"",tags:[],pin:false,hidden:true};
  const allTags=[...new Set(Object.values(D.posts).flatMap(x=>x.tags||[]))];
  P(head(editing?"Редагування статті":"Нова стаття",`<a href="#blog" data-back>← До блогу</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <label>Заголовок<input type="text" name="t" maxlength="160" value="${esc(r.t)}"></label>
  <div class="two"><label>Дата публікації<input type="date" name="date" value="${esc(r.date||today)}"></label>
  <label>Теми <small>Через кому: ігри, фасилітація, ШІ</small><input type="text" name="tags" list="dl_tags" value="${esc((r.tags||[]).join(", "))}"><datalist id="dl_tags">${allTags.map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label></div>
  ${imgField("img",r.img).replace("Зображення <small>","Обкладинка <small>")}
  <label>Анонс <small>1–2 речення для картки й під заголовком. Якщо порожньо, візьметься початок тексту.</small><textarea name="ex" maxlength="500" style="min-height:80px">${esc(r.ex||"")}</textarea></label>
  <div><b style="display:block;margin-bottom:6px">Текст статті</b>
  <div class="mdbar" role="toolbar" aria-label="Форматування">
    <button type="button" class="eb" data-md="h2">Заголовок</button><button type="button" class="eb" data-md="h3">Підзаголовок</button>
    <button type="button" class="eb" data-md="b"><b>Ж</b></button><button type="button" class="eb" data-md="i"><i>К</i></button>
    <button type="button" class="eb" data-md="ul">• Список</button><button type="button" class="eb" data-md="ol">1. Список</button><button type="button" class="eb" data-md="q">Цитата</button>
    <button type="button" class="eb" data-md="link">Посилання</button><label class="eb mdfile">Фото<input type="file" id="mdimg" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="eb" data-md="video">Відео</button>
    <button type="button" class="eb" id="pvbtn" style="margin-left:auto">Попередній перегляд</button></div>
  <textarea name="body" id="body" maxlength="30000" style="min-height:420px;width:100%">${esc(r.body||"")}</textarea>
  <div class="prose pvbox" id="pvbox" hidden></div>
  <details class="mdhelp"><summary>Як форматувати текст</summary><p>Порожній рядок розділяє абзаци. <code>## </code> на початку рядка робить заголовок, <code>### </code> підзаголовок, <code>- </code> пункт списку, <code>1. </code> нумерований пункт, <code>&gt; </code> цитату. <code>**слово**</code> стає жирним, <code>*слово*</code> курсивом, <code>[текст](https://…)</code> посиланням. Кнопка «Фото» вставляє фото в місце курсора, «Відео» вставляє рядок для посилання на YouTube чи Vimeo: таке посилання окремим рядком стає вбудованим відео.</p></details></div>
  <fieldset><legend>Публікація</legend>
  <label class="ck"><input type="checkbox" name="pub"${r.hidden?"":" checked"}> Опублікувати на сайті <span class="hint">(без позначки стаття лишається чернеткою)</span></label>
  <label class="ck"><input type="checkbox" name="pin"${r.pin?" checked":""}> Закріпити першою</label></fieldset>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#blog" data-back>Скасувати</a>${editing&&!r.hidden?`<a class="btn ghost" href="../blog/#p-${encodeURIComponent(editing)}" target="_blank" rel="noopener">Відкрити на сайті ↗</a>`:""}</div></form>`);
  bindImg();
  const ta=$("body");
  const ins=(before,after="",ph="")=>{const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e)||ph;ta.setRangeText(before+sel+after,s,e,"end");ta.focus();if(!ta.value.slice(s,e)&&ph){ta.setSelectionRange(s+before.length,s+before.length+ph.length)}};
  const line=pre=>{const s=ta.selectionStart,ls=ta.value.lastIndexOf("\n",s-1)+1;const e=ta.selectionEnd,le=(ta.value.indexOf("\n",e)+1||ta.value.length+1)-1;
    const lines=ta.value.slice(ls,le).split("\n").map((l,i)=>(typeof pre==="function"?pre(i):pre)+l.replace(/^(#{2,3}\s|[-•]\s|\d+[.)]\s|>\s?)/,""));ta.setRangeText(lines.join("\n"),ls,le,"end");ta.focus()};
  document.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{const k=b.dataset.md;
    if(k==="h2")line("## ");if(k==="h3")line("### ");if(k==="ul")line("- ");if(k==="ol")line(i=>`${i+1}. `);if(k==="q")line("> ");
    if(k==="b")ins("**","**","жирний текст");if(k==="i")ins("*","*","курсив");
    if(k==="link"){const u=prompt("Адреса посилання (https://…)","https://");if(u&&/^https:\/\/\S+$/.test(u))ins("[","]("+u+")","текст посилання")}
    if(k==="video"){const u=prompt("Посилання на відео YouTube або Vimeo","https://");if(u&&/^https:\/\/\S+$/.test(u))ins("\n\n"+u+"\n\n","")}});
  $("mdimg").onchange=async e=>{const f=e.target.files[0];if(!f)return;toast("Завантажую фото…");
    try{const path=await upload(f);const cap=prompt("Підпис до фото (можна лишити порожнім)","")||"";ins("\n\n!["+cap.replace(/[\[\]]/g,"")+"]("+path+")\n\n","");toast("Фото вставлено. Не забудьте зберегти.")}catch(er){toast(errText(er))}e.target.value=""};
  $("pvbtn").onclick=()=>{const on=$("pvbox").hidden;$("pvbox").hidden=!on;ta.hidden=on;$("pvbtn").textContent=on?"Повернутися до редагування":"Попередній перегляд";
    if(on)$("pvbox").innerHTML=(window.LLmd?LLmd.render(ta.value.replace(/\]\((blob:[^)]+)\)/g,"](uploads/0000000000000000.jpg)"),IMG_BASE):"")||"<p class='hint'>Текст порожній.</p>"};
  $("ef").onsubmit=e=>saveForm(e,"posts",f=>({t:f.t.value.trim(),date:f.date.value||today,img:f.img.value,ex:f.ex.value.trim(),body:f.body.value,tags:f.tags.value.split(",").map(x=>x.trim()).filter(Boolean),pin:f.pin.checked,hidden:!f.pub.checked}),()=>"")}

async function saveForm(e,col,read,check){e.preventDefault();const form=e.target,m=$("msg");const el=form.elements,f=new Proxy(form,{get:(t,k)=>k==="querySelectorAll"?t.querySelectorAll.bind(t):el[k]}),data=read(f);
  if(col==="reviews"?!data.text:!(data.n||data.t)){m.textContent=col==="reviews"?ERR.required_text:"Вкажіть назву.";return}const bad=check(data);if(bad){m.textContent=bad;return}
  m.textContent="Зберігаю…";try{await post("save",{col,id:editing||(col==="posts"?newSlug(data.t):""),data});toast("Збережено");editing=null;render()}catch(er){m.textContent=errText(er)}}
function bindImg(){document.querySelectorAll("[data-img]").forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const name=inp.dataset.img;toast("Завантажую зображення…");
  try{const path=await upload(f);inp.form.elements[name].value=path;$("pv_"+name).style.backgroundImage=`url('${imgUrl(path)}')`;toast("Зображення завантажено. Не забудьте зберегти.")}catch(er){toast(errText(er))}})}

/* ---------- list actions ---------- */
const COL={katalog:"items",cyfrobox:"cyfro",posluhy:"services",vidhuky:"reviews",blog:"posts"};
let armed=null;
document.addEventListener("click",e=>{const x=e.target.closest("[data-rmimg]");if(x)x.closest(".gi").remove()});
document.addEventListener("click",async e=>{const t=e.target.closest("[data-new],[data-edit],[data-tog],[data-del],[data-filter],[data-back],[data-clearimg],[data-gdel]");if(!t)return;
  if(t.hasAttribute("data-new")){editing="";render();return}
  if(t.hasAttribute("data-back")){e.preventDefault();editing=null;render();return}
  if(t.dataset.clearimg){const n=t.dataset.clearimg;t.form.elements[n].value="";$("pv_"+n).style.backgroundImage="none";t.remove();return}
  if(t.dataset.filter){filter=t.dataset.filter;render();return}
  const col=COL[tab];
  if(t.dataset.edit){editing=t.dataset.edit;render();return}
  if(t.dataset.tog){const r=D[col][t.dataset.tog];try{await post("patch",{col,id:t.dataset.tog,data:{hidden:!r.hidden}});toast(r.hidden?"Знову видно на сайті":"Приховано");render()}catch(er){toast(errText(er))}return}
  const del=t.dataset.del||t.dataset.gdel;
  if(del){if(armed!==t){armed=t;t.textContent="Точно? Ще раз";setTimeout(()=>{if(armed===t){armed=null;t.textContent="Видалити"}},3500);return}
    armed=null;try{await post("delete",{col:t.dataset.gdel?"gallery":col,id:del});toast("Видалено");render()}catch(er){toast(errText(er))}}});
document.addEventListener("input",e=>{if(e.target.id==="q"){q=e.target.value.toLowerCase();const pos=e.target.selectionStart;render();const n=$("q");n.focus();n.setSelectionRange(pos,pos)}});
document.addEventListener("change",async e=>{const x=e.target;
  if(x.dataset.cap!==undefined){try{await post("patch",{col:"gallery",id:x.dataset.cap,data:{cap:x.value.trim()}});toast("Підпис збережено")}catch(er){toast(errText(er))}}
  if(x.dataset.gg!==undefined){try{await post("patch",{col:"gallery",id:x.dataset.gg,data:{g:x.value}});toast("Збережено")}catch(er){toast(errText(er))}}});
start();
}
