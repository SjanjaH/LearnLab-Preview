/* Адмінка learnlab.digital
   Працює з ../api/api.php. Якщо API недоступне (наприклад, у попередньому перегляді), вмикається демо-режим без збереження. */
{
const API="../api/__no_server__",IMG_BASE="https://learnlab.digital/api/";
const FMTS=[{"n":"Інтелектуально-розважальні","f":[["quiz","Квіз / вікторина"],["casino","Інтелектуальне казино"],["gameteka","Тематична ігротека"],["show","Ігрове шоу"]]},{"n":"Сюжетно-пригодницькі","f":[["detective","Детективна гра"],["quest","Квест"],["legend","Гра-легенда"],["immersive","Імерсивна пригода"]]},{"n":"Командно-інтеграційні","f":[["coop","Кооперативна гра"],["onb","Ігровий онбординг"],["net","Структурований нетворкінг"]]},{"n":"Симуляційно-навчальні","f":[["biz","Бізнес-гра"],["sim","Управлінська симуляція"],["strategic","Стратегічна гра"],["trainer","Ігровий тренажер-практикум"]]},{"n":"Творчо-експериментальні","f":[["workshop","Творча чи культурна майстерня"],["story","Сторітелінгова гра"],["art","Командний артпроєкт"]]},{"n":"Рефлексивно-святкові","f":[["retro","Ігрова ретроспектива"],["thanks","Подія вдячності"],["chronicle","Командна хроніка"],["capsule","Капсула часу"]]},{"n":"Фасилітаційно-проєктні","f":[["strat","Ігрова стратегічна сесія"],["lab","Лабораторія ідей"],["hack","Хакатон"],["session","Командна сесія"]]}];
const ICONS=[["rubik","Кубик Рубіка"],["dice","Кубики"],["sparkles","Зірочки"],["rook","Шахова тура"],["hand","Рука"],["chain","Ланцюг"],["controller","Геймпад"],["rings","Кільця"],["star-orbit","Зірка на орбіті"],["orbit","Орбіта"],["torus","Тор"],["cube","Куб"]];
const TYPES={game:"Гра",deck:"Колода / картки",solution:"Готове рішення",workshop:"Воркшоп / програма",case:"Реалізований кейс"};
const STS={ready:"Готово до проведення",case:"Реалізований кейс",dev:"У розробці"};
const WAYS={R:"Ready to Play",T:"Tailor Made",D:"Experience Design"};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2800)};
const imgUrl=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(p||"")?IMG_BASE+p:(String(p||"").startsWith("blob:")?p:"");
let TAX={th:{},ag:{},p:{},kind:{},task:{},price:{}};
const pLabel=v=>Array.isArray(v)?v[0]:v;
const ckGroup=(name,map,sel,hint)=>`<div class="cks cats">${Object.entries(map).map(([k,v])=>`<label class="ck"><input type="checkbox" name="${name}" value="${k}"${(sel||[]).includes(k)?" checked":""}> ${esc(pLabel(v))}${hint&&Array.isArray(v)?` <span class="hint">${esc(v[1])}</span>`:""}</label>`).join("")}</div>`;
const fmtName=Object.fromEntries(FMTS.flatMap(d=>d.f));
const ERR={auth:"Сеанс завершився, увійдіть знову.",csrf:"Сеанс завершився, оновіть сторінку.",bad_image:"Такий файл не підходить: потрібні JPG, PNG, WebP або PDF.",too_large:"Файл завеликий (до 10 МБ).",required_n:"Вкажіть назву.",required_t:"Вкажіть назву послуги.",bad_password:"Невірний пароль.",locked:"Забагато спроб. Спробуйте за 15 хвилин.",weak_password:"Пароль має містити щонайменше 10 символів.",already_setup:"Пароль уже задано.",quota:"Забагато записів у розділі.",required_text:"Впишіть текст відгуку.",bad_zip:"Не вдалося розпакувати архів."};
const errText=e=>ERR[e&&e.code]||"Не вдалося зберегти. Спробуйте ще раз.";

let RQ=[],HINTS=[],AI={};
let D={profile:{},items:{},cyfro:{},services:{},gallery:{},reviews:{},posts:{}},csrf="",demo=false,tab="profil",newKind="article",draft=null,editing=null,q="",filter="all";

/* ---------- data layer ---------- */
async function post(a,body){
  if(demo)return demoPost(a,body);
  const r=await fetch(API+"?a="+a,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-CSRF":csrf},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({ok:false,error:"bad_response"}));
  if(!j.ok)throw Object.assign(new Error(j.error),{code:j.error});
  if(j.data){D=norm(j.data);csrf=j.csrf||csrf}if(j.tax)TAX=j.tax;if(Array.isArray(j.requests)){RQ=j.requests;rqBadge()}if(Array.isArray(j.hints))HINTS=j.hints;if(j.ai)AI=j.ai;return j}
async function upload(file){
  const isPdf=file.type==="application/pdf",b=isPdf?file:await shrink(file);
  if(demo)return URL.createObjectURL(b);
  const fd=new FormData();fd.append("file",b,isPdf?"file.pdf":"img."+((b.type||"image/jpeg").split("/")[1]));
  const r=await fetch(API+"?a=upload",{method:"POST",credentials:"same-origin",headers:{"X-CSRF":csrf},body:fd});
  const j=await r.json().catch(()=>({ok:false}));if(!j.ok)throw Object.assign(new Error(j.error),{code:j.error});return j.path}
function demoPost(a,{col,id,data}={}){
  if(a==="save"){id=id||("x"+Date.now().toString(36));D[col][id]={...data};return{ok:true,id}}
  if(a==="patch"){D[col][id]={...D[col][id],...data};return{ok:true}}
  if(a==="delete"){delete D[col][id];return{ok:true}}
  if(a==="profile"){D.profile={...data};return{ok:true}}
  if(a==="restore"){D=norm(data);return{ok:true}}
  if(a==="rq_set"){RQ=RQ.map(r=>r.id===id?{...r,st:arguments[1].st}:r);rqBadge();return{ok:true}}
  if(a==="hints"){HINTS=arguments[1].data;return{ok:true}}
  if(a==="aikey"){const k=arguments[1].key;AI=k?{set:true,tail:k.slice(-4)}:{set:false};return{ok:true}}
  if(a==="aitest")return{ok:true,test:{items:[{id:"x0a085eae5c"}]}};
  if(a==="rq_del"){RQ=RQ.filter(r=>r.id!==id);rqBadge();return{ok:true}}
  return{ok:true}}
const norm=d=>{const o={profile:{},items:{},cyfro:{},services:{},gallery:{},reviews:{},posts:{}};for(const k in o)if(d&&d[k]&&typeof d[k]==="object"&&!Array.isArray(d[k]))o[k]=d[k];return o};
async function shrink(file,max=1800){
  try{const bmp=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bmp.width,bmp.height));if(k===1&&file.size<2.5e6)return file;
    const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(b=>r(b||file),"image/jpeg",.86))}catch(e){return file}}
/* zip з Canva (усі сторінки одним архівом) → список зображень за номером сторінки */
async function unzip(file){const b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer),o=[];
  let e=b.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Object.assign(new Error("zip"),{code:"bad_zip"});
  let p=v.getUint32(e+16,true);
  for(let n=v.getUint16(e+10,true);n--;){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=new TextDecoder().decode(b.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
    const t=(name.match(/\.(png|jpe?g|webp)$/i)||[])[1];if(!t||/(^|\/)(\.|__MACOSX)/.test(name))continue;
    const st=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=b.subarray(st,st+cs);
    const data=m===0?raw:new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    o.push(new File([data],name,{type:"image/"+t.toLowerCase().replace("jpg","jpeg")}))}
  return o}
async function slideFiles(list){const o=[];for(const f of list)/\.zip$/i.test(f.name)?o.push(...await unzip(f)):o.push(f);
  return o.sort((a,b)=>a.name.localeCompare(b.name,"uk",{numeric:true}))}
const sorted=col=>Object.entries(D[col]).map(([id,r])=>({...r,id})).sort((a,b)=>(a.o??999)-(b.o??999));
const nextO=col=>Object.values(D[col]).reduce((m,r)=>Math.max(m,r.o||0),0)+10;

/* ---------- start ---------- */
async function start(){
  try{const r=await fetch(API+"?a=admin",{credentials:"same-origin",cache:"no-store"});const j=await r.json();if(!j.ok)throw 0;
    D=norm(j.data);if(j.tax)TAX=j.tax;RQ=Array.isArray(j.requests)?j.requests:[];HINTS=Array.isArray(j.hints)?j.hints:[];AI=j.ai||{};csrf=j.csrf||"";if(j.auth)return showApp();showLogin(j.needsSetup)}
  catch(e){demo=true;$("demo").hidden=false;
    for(const u of["../api/state-admin.json","defaults.json"]){try{const r=await fetch(u);if(r.ok){const x=await r.json();D=norm(x);if(x.tax)TAX=x.tax;break}}catch(e){}}
    showApp()}}
function showLogin(setup){$("app").hidden=true;$("logout").hidden=true;const L=$("login");L.hidden=false;
  L.innerHTML=`<form class="form hud loginbox" id="lform" novalidate><h1>${setup?"Перше налаштування":"Вхід в адмінку"}</h1>
  ${setup?`<p class="hint">Придумайте пароль (щонайменше 10 символів). Забули пароль: видаліть файл api/data/config.php і задайте новий.</p>`:""}
  <label>Пароль<input type="password" name="pw" autocomplete="${setup?"new-password":"current-password"}" autofocus></label>
  ${setup?`<label>Повторіть пароль<input type="password" name="pw2" autocomplete="new-password"></label>`:""}
  <div class="msg" id="lmsg" role="status"></div><div class="btns"><button class="btn" type="submit">${setup?"Зберегти пароль":"Увійти"}</button></div></form>`;
  $("lform").onsubmit=async e=>{e.preventDefault();const f=e.target,pw=f.elements.pw.value,m=$("lmsg");
    if(setup){if(pw.length<10){m.textContent=ERR.weak_password;return}if(pw!==f.elements.pw2.value){m.textContent="Паролі не збігаються.";return}}
    try{await post(setup?"setup":"login",{password:pw});await start()}catch(er){m.textContent=ERR[er.code]||"Не вдалося увійти."}}}
function showApp(){$("login").hidden=true;$("app").hidden=false;$("logout").hidden=demo;rqBadge();route()}
function rqBadge(){const n=RQ.filter(r=>r.st!=="done").length,b=$("rqn");if(b){b.textContent=n;b.hidden=!n}}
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
kategorii(){taxView()},
shi(){const ERR={nokey:"Ключ не збережено.",badkey:"Сервіс ШІ не прийняв ключ. Перевірте, чи скопійовано його повністю.",nocredit:"На рахунку ШІ закінчилися кошти. Поповніть баланс на platform.claude.com.",busy:"Сервіс ШІ зараз перевантажений. Спробуйте за хвилину.",net:"Хостинг не зміг з’єднатися із сервісом ШІ. Напишіть у підтримку HOSTiQ, що потрібен вихідний доступ до api.anthropic.com.",api:"Сервіс ШІ повернув помилку.",format:"ШІ відповів у неочікуваному форматі. Спробуйте ще раз."};
  P(head("ШІ-підбір ігор","У «Підібрати гру» в Ігротеці відвідувач описує запит своїми словами, а ШІ обирає до 3 ігор з вашого каталогу й пояснює чому. Без ключа там працює звичайний підбір за словами.")+
  `<div class="card hud aibox"><h3>Ключ доступу</h3>
   <p>${AI.set?`Ключ збережено: <b>…${esc(AI.tail)}</b>`:"Ключ ще не додано."}</p>
   <label>Новий ключ <input type="password" id="aik" autocomplete="off" placeholder="sk-ant-..."></label>
   <div class="btns"><button class="btn" id="aisave">Зберегти ключ</button>${AI.set?`<button class="btn ghost" id="aitest">Перевірити зв’язок</button><button class="eb del" id="aidel">Видалити ключ</button>`:""}</div>
   <p class="hint" id="aimsg"></p></div>
  <div class="card hud aibox"><h3>Як отримати ключ</h3><ol>
   <li>Зареєструйтеся на <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a>.</li>
   <li>У розділі Billing поповніть баланс (достатньо $5) і поставте місячну межу витрат.</li>
   <li>У розділі API Keys створіть ключ і вставте його вище. Ключ зберігається лише на хостингу, у браузер відвідувачів він не потрапляє.</li></ol>
   <p class="hint">Один підбір коштує приблизно 0,1 цента. Сайт обмежує 6 запитів на годину з однієї адреси й 300 на добу загалом.</p></div>`);
  const msg=t=>$("aimsg").textContent=t;
  $("aisave").onclick=async()=>{const k=$("aik").value.trim();if(!/^sk-ant-/.test(k)){msg("Ключ має починатися з sk-ant-");return}try{await post("aikey",{key:k});toast("Ключ збережено");VIEWS.shi()}catch(e){msg(errText(e))}};
  const t=$("aitest");if(t)t.onclick=async()=>{msg("Перевіряю…");try{const j=await post("aitest",{});msg(!j.test.err?`Працює. Тестовий запит «корпоратив для 20 людей» → ${(j.test.items||[]).map(x=>(D.items[x.id]||{}).n).filter(Boolean).join(", ")||"нічого не обрано"}.`:(ERR[j.test.err]||"Помилка.")+(j.test.detail?` (${j.test.detail})`:""))}catch(e){msg(errText(e))}};
  const dl=$("aidel");if(dl)dl.onclick=async()=>{if(dl.dataset.arm!=="1"){dl.dataset.arm="1";dl.textContent="Точно видалити?";return}try{await post("aikey",{key:""});toast("Ключ видалено");VIEWS.shi()}catch(e){msg(errText(e))}}},
pidkazky(){let H=HINTS.map(h=>({t:h.t,g:[...(h.g||[])]}));
  const games=Object.entries(D.items).filter(([,r])=>r.n&&r.type!=="case").sort((a,b)=>(a[1].o??999)-(b[1].o??999));
  const draw=()=>{P(head("Підказки на головній","Фрази «З чим до мене приходять» у блоці запиту на головній сторінці. До кожної фрази позначте ігри, які вона пропонує: саме вони з’являться першими, коли людина обере підказку або напише щось схоже. Перші 8 підказок видно одразу, решта ховається під «Ще підказки».",`<button class="btn" id="hsave">Зберегти</button>`)+
    `<div class="hlist">${H.map((h,i)=>`<div class="hrow hud"><div class="hhead"><span class="hnum">${i+1}</span><input type="text" maxlength="90" value="${esc(h.t)}" data-ht="${i}" aria-label="Текст підказки ${i+1}">
      <button class="eb" data-hup="${i}" ${i?"":"disabled"} aria-label="Вище">↑</button><button class="eb" data-hdn="${i}" ${i<H.length-1?"":"disabled"} aria-label="Нижче">↓</button><button class="eb del" data-hdel="${i}">Видалити</button></div>
      <details${h.g.length?"":" open"}><summary>Ігри: ${h.g.map(id=>D.items[id]&&D.items[id].n).filter(Boolean).map(esc).join(", ")||"<i>не вибрано</i>"}</summary><div class="hgames">${games.map(([id,r])=>`<label class="${r.hidden?"hid":""}"><input type="checkbox" data-hg="${i}" value="${esc(id)}"${h.g.includes(id)?" checked":""}${!h.g.includes(id)&&h.g.length>=6?" disabled":""}> ${esc(r.n)}${r.hidden?" <small>(прихована)</small>":""}</label>`).join("")}</div></details></div>`).join("")}</div>
    ${H.length<16?`<button class="btn ghost" id="hadd">+ Додати підказку</button>`:""}<p class="hint">До 16 підказок, у кожній до 6 ігор. Якщо видалити всі, на сайті з’являться стандартні.</p>`);
    document.querySelectorAll("[data-ht]").forEach(x=>x.oninput=()=>{H[+x.dataset.ht].t=x.value});
    document.querySelectorAll("[data-hg]").forEach(x=>x.onchange=()=>{const h=H[+x.dataset.hg];x.checked?h.g.push(x.value):h.g=h.g.filter(v=>v!==x.value);draw();const d=document.querySelectorAll(".hrow details")[+x.dataset.hg];if(d)d.open=true});
    document.querySelectorAll("[data-hup]").forEach(x=>x.onclick=()=>{const i=+x.dataset.hup;[H[i-1],H[i]]=[H[i],H[i-1]];draw()});
    document.querySelectorAll("[data-hdn]").forEach(x=>x.onclick=()=>{const i=+x.dataset.hdn;[H[i+1],H[i]]=[H[i],H[i+1]];draw()});
    document.querySelectorAll("[data-hdel]").forEach(x=>x.onclick=()=>{if(x.dataset.arm!=="1"){x.dataset.arm="1";x.textContent="Точно?";return}H.splice(+x.dataset.hdel,1);draw()});
    const add=$("hadd");if(add)add.onclick=()=>{H.push({t:"",g:[]});draw();const ins=document.querySelectorAll("[data-ht]");ins[ins.length-1].focus()};
    $("hsave").onclick=async()=>{try{await post("hints",{data:H.filter(h=>h.t.trim())});H=HINTS.map(h=>({t:h.t,g:[...(h.g||[])]}));draw();toast("Підказки збережено")}catch(e){toast(errText(e))}}};
  draw()},
zapyty(){const FM={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид",any:"Будь-який"},n=RQ.filter(r=>r.st!=="done").length;
  const dt=ts=>new Date(ts*1000).toLocaleString("uk-UA",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"});
  const link=c=>/@/.test(c)?`<a href="mailto:${esc(c)}">${esc(c)}</a>`:`<a href="tel:${esc(c.replace(/[^\d+]/g,""))}">${esc(c)}</a>`;
  const list=RQ.filter(r=>filter==="all"||(filter==="new"?r.st!=="done":r.st==="done"));
  P(head("Запити","Заявки з форми «Обговорити проведення» в Ігротеці. Кожна заявка також приходить листом на ksenia.yemshyna@gmail.com та info@learnlab.digital. Перший лист перевірте в папці «Спам» і позначте «Не спам».")+
  `<div class="tools">${[["all","Усі"],["new","Нові"],["done","Опрацьовані"]].map(([k,l])=>`<button class="chip${filter===k?" on":""}" data-filter="${k}">${l}</button>`).join("")}</div>
  ${list.length?list.map(r=>`<div class="rqi hud${r.st==="done"?" done":""}"><div class="rqt"><b>${esc(r.name)}</b>${r.org?` · ${esc(r.org)}`:""}<span>${dt(r.ts)}</span></div>
    <div class="rqc">${[r.contact,r.email,r.phone].filter((c,i,a)=>c&&a.indexOf(c)===i).map(link).join(" · ")}${r.st!=="done"?` <span class="badge o">новий</span>`:""}${r.nomail?` <span class="badge o">лист не відправився, лише тут</span>`:""}</div>
    <dl>${[["Послуга",r.svc],["Ігри",Object.values(r.games||{}).join(", ")],["Учасників",r.ppl],["Формат",FM[r.fmt]||""],["Дата",r.date],["Запит / мета",r.goal],["Коментар",r.note]].filter(x=>x[1]).map(([t,v])=>`<div><dt>${t}</dt><dd>${esc(v).replace(/\n/g,"<br>")}</dd></div>`).join("")}</dl>
    <div class="btns"><button class="eb" data-rqst="${esc(r.id)}" data-v="${r.st==="done"?"new":"done"}">${r.st==="done"?"Повернути в нові":"Позначити опрацьованим"}</button><button class="eb del" data-rqdel="${esc(r.id)}">Видалити</button></div></div>`).join("")
    :`<div class="empty">${RQ.length?"У цьому фільтрі запитів немає.":"Запитів поки немає. Щойно хтось заповнить форму в Ігротеці, заявка з’явиться тут."}</div>`}`);
  document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;VIEWS.zapyty()});
  document.querySelectorAll("[data-rqst]").forEach(b=>b.onclick=async()=>{try{await post("rq_set",{id:b.dataset.rqst,st:b.dataset.v});VIEWS.zapyty()}catch(e){toast(errText(e))}});
  document.querySelectorAll("[data-rqdel]").forEach(b=>b.onclick=async()=>{if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="Точно видалити?";return}
    try{await post("rq_del",{id:b.dataset.rqdel});VIEWS.zapyty();toast("Запит видалено")}catch(e){toast(errText(e))}})},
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
  const fl=[["all","Усі"],["main","На головній"],["nk","У (НЕ)КОРПОРАТИВ"],["game","Ігри"],["deck","Колоди"],["solution","Готові рішення"],["chk","Уточнити числа"],["todo","Є нотатки"],["hid","Приховані"]];
  const list=sorted("items").filter(r=>(!q||(r.n+" "+r.k+" "+r.d).toLowerCase().includes(q))&&(filter==="all"||(filter==="main"&&r.main)||(filter==="nk"&&(r.f||[]).length)||(filter==="hid"&&r.hidden)||(filter==="chk"&&(r.nchk||[]).length)||(filter==="todo"&&r.todo)||r.type===filter));
  P(head("Каталог","Ігри, колоди, готові рішення та кейси. Усе, крім кейсів і прихованого, показується в Ігротеці GamEduHacking на learnlab.digital/igroteka. Тематики й аудиторії обираються з готового переліку: саме за ними працюють фільтри Ігротеки. Позначка «заповнити деталі» означає, що бракує мети чи аудиторії.",`<button class="btn" data-new>+ Додати</button>`)+
  listTools("Пошук за назвою чи описом",fl)+`<div class="list">${list.map(r=>rowHtml("items",r,r.n,`<span class="badge">${TYPES[r.type]||"Гра"}</span>${r.todo?`<span class="badge o">перевірити</span>`:""}${(r.nchk||[]).length?`<span class="badge g">уточнити ${r.nchk.includes("dur")&&r.nchk.includes("ppl")?"тривалість і учасників":r.nchk.includes("dur")?"тривалість":"учасників"}</span>`:""}${r.main?`<span class="badge o">на головній</span>`:""}${(r.f||[]).length?`<span class="badge o">(НЕ)КОРПОРАТИВ: ${(r.f||[]).length}</span>`:""}${r.st==="dev"?`<span class="badge g">у розробці</span>`:""}${(r.th||[]).map(t=>`<span class="badge">${esc(TAX.th[t]||t)}</span>`).join("")}${r.type!=="case"&&!(r.th||[]).length?`<span class="badge g">обрати тематику</span>`:""}${r.type!=="case"&&!(r.goal&&(r.ag||[]).length)?`<span class="badge g">заповнити деталі</span>`:""}${r.hidden?`<span class="badge g">приховано</span>`:""}`)).join("")||`<div class="empty">Нічого не знайдено.</div>`}</div>`)},

cyfrobox(){
  if(editing!==null)return cyfroEditor();
  const list=sorted("cyfro").filter(r=>(!q||(r.n+" "+r.s+" "+(r.tags||[]).join(" ")).toLowerCase().includes(q))&&(filter==="all"||(filter==="hid"?r.hidden:(r.p||[]).includes(filter))));
  P(head("Цифробокс","Цифрові рішення для загального користування на cyfrobox.learnlab.digital: інструменти, шаблони, тренажери. Кожне має свою сторінку з описом і кнопкою «Відкрити».",`<button class="btn" data-new>+ Додати рішення</button>`)+
  listTools("Пошук",[["all","Усі"],...Object.entries(TAX.p).map(([k,v])=>[k,pLabel(v)]),["hid","Приховані"]])+`<div class="list">${list.map(r=>rowHtml("cyfro",r,r.n,`${(r.p||[]).map(x=>`<span class="badge">${esc(pLabel(TAX.p[x]||x))}</span>`).join("")||`<span class="badge g">обрати призначення</span>`}<span class="badge">${esc(TAX.kind[r.kind]||"")}</span>${r.st==="soon"?`<span class="badge g">скоро</span>`:`<span class="badge o">доступно</span>`}${r.url?"":`<span class="badge g">без посилання</span>`}${r.hidden?`<span class="badge g">приховано</span>`:""}`)).join("")||`<div class="empty">Тут поки порожньо. Натисніть «+ Додати рішення».</div>`}</div>`)},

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
    .filter(r=>(!q||(r.t+" "+r.ex+" "+r.body).toLowerCase().includes(q))&&(filter==="all"||(filter==="hid"&&r.hidden)||(filter==="pub"&&!r.hidden)||(filter==="tip"&&r.kind==="tip")||(filter==="article"&&r.kind!=="tip")));
  P(head("Блог","Стаття: вільний текст із фото, відео й каруселями. Підказка: інструмент, завдання й кроки за готовою формою. Три найсвіжіші матеріали також показуються на головній. Чернетки бачите лише ви.",`<div class="btns"><button class="btn" data-new="article">+ Стаття</button><button class="btn" data-new="tip">+ Підказка</button></div>`)+
  listTools("Пошук у блозі",[["all","Усі"],["article","Статті"],["tip","Підказки"],["pub","Опубліковані"],["hid","Чернетки"]])+
  `<div class="list">${list.map(r=>rowHtml("posts",r,r.t,`<span class="badge">${r.kind==="tip"?"Підказка"+(r.tool?" · "+esc(r.tool):""):"Стаття"}</span><span class="badge">${esc(r.date||"")}</span>${r.pin?`<span class="badge o">закріплена</span>`:""}${r.hidden?`<span class="badge g">чернетка</span>`:`<span class="badge o">опублікована</span>`}${(r.tags||[]).map(t=>`<span class="badge">${esc(t)}</span>`).join("")}`,r.hidden?"Опублікувати":"У чернетки")).join("")||`<div class="empty">Тут поки порожньо. Натисніть «+ Стаття» або «+ Підказка».</div>`}</div>`)},

halereya(){const items=sorted("items"),opts=g=>`<option value="">Без привʼязки</option>`.replace("ʼ","’")+items.map(x=>`<option value="${esc(x.id)}"${g===x.id?" selected":""}>${esc(x.n)}</option>`).join("");
  const list=Object.entries(D.gallery).map(([id,r])=>({...r,id})).sort((a,b)=>(b.o||0)-(a.o||0));
  P(head("Галерея","Фото з проєктів показуються в розділі «Про мене» на (НЕ)КОРПОРАТИВ. Фото, привʼязане до гри, зʼявиться ще й на сторінці цієї гри.".replace(/ʼ/g,"’"))+
  `<div class="gal"><label class="upl">＋ Додати фото<span class="hint">Можна кілька одразу</span><input type="file" id="gup" accept="image/jpeg,image/png,image/webp" multiple></label>${list.map(p=>`<div class="gi"><div class="im" style="background-image:url('${imgUrl(p.img)}')"></div><div class="c"><input type="text" placeholder="Підпис" value="${esc(p.cap||"")}" data-cap="${esc(p.id)}" maxlength="200"><select data-gg="${esc(p.id)}">${opts(p.g)}</select><button class="eb warn" data-gdel="${esc(p.id)}">Видалити</button></div></div>`).join("")}</div>`);
  $("gup").onchange=async e=>{const fs=[...e.target.files];let n=0;for(const f of fs){n++;toast(`Завантажую ${n} з ${fs.length}…`);try{const path=await upload(f);await post("save",{col:"gallery",id:"",data:{img:path,cap:"",g:"",o:Date.now()}})}catch(er){toast(errText(er));break}}render();toast("Фото додано")}},

kopiya(){
  P(head("Резервна копія","Збережіть копію всіх даних сайту (тексти, каталог, Цифробокс, послуги, галерея). Самі фото лежать у папці api/uploads на хостингу: їх варто зберігати окремо через Файловий менеджер.")+
  `<div class="hud ed"><h2>Експорт</h2><div class="btns"><button class="btn" id="dl">Завантажити файл</button><button class="btn ghost" id="cp">Копіювати JSON</button></div>
  <div class="sep"></div><h2>Відновлення</h2><p class="hint">Виберіть файл копії або вставте JSON. Усі поточні дані буде замінено.</p><label class="btn ghost mdfile" style="margin-bottom:10px">Вибрати файл копії<input type="file" id="rf" accept="application/json,.json"></label>
  <textarea id="rj" style="width:100%;min-height:160px;font:13px/1.4 monospace;padding:10px;border:1px solid var(--line)"></textarea>
  <div class="btns" style="margin-top:10px"><button class="btn" id="rs">Відновити з копії</button></div><div class="msg" id="msg"></div></div>`);
  const json=()=>JSON.stringify({...D,tax:TAX,hints:HINTS},null,1);
  $("rf").onchange=async e=>{const f=e.target.files[0];if(!f)return;$("rj").value=await f.text();$("msg").textContent=`Файл «${f.name}» вставлено. Натисніть «Відновити з копії».`};
  $("dl").onclick=()=>{try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([json()],{type:"application/json"}));a.download="learnlab-backup-"+new Date().toLocaleDateString("uk-UA").replace(/\./g,"-")+".json";document.body.append(a);a.click();a.remove()}catch(e){toast("Скористайтеся кнопкою «Копіювати JSON»")}};
  $("cp").onclick=()=>navigator.clipboard.writeText(json()).then(()=>toast("Скопійовано"),()=>toast("Не вдалося скопіювати"));
  let armed=false;$("rs").onclick=async()=>{const m=$("msg");let data;try{data=JSON.parse($("rj").value)}catch(e){m.textContent="Це не схоже на JSON з експорту.";return}
    if(!armed){armed=true;$("rs").textContent="Точно замінити всі дані? Натисніть ще раз";return}
    try{await post("restore",{data});m.textContent="Дані відновлено.";$("rs").textContent="Відновити з копії";armed=false}catch(er){m.textContent=errText(er)}}}
};

/* ---------- editors ---------- */
const FMT={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид"};
const AUTHORS=["Авторська розробка","Спільна розробка","Розроблено на замовлення","Адаптація моделі","Гра іншого автора"];
const ROLES=["Авторка","Авторка й ведуча","Співавторка","Авторка адаптації","Ведуча","Фасилітаторка","Авторка концепції"];
/* ---------- редактор гри (оновлення 7): розділи, обкладинка з кадруванням, медіа, перегляд ---------- */
const FLAGS={new:"Новинка",own:"Авторська гра",big:"Для великих груп"};
const ISECS=[["main","Основне"],["about","Про гру"],["when","Запити"],["value","Навчальна цінність"],["aud","Аудиторія"],["org","Організація"],["use","Застосування"],["media","Медіа"],["auth","Авторство"],["pub","Публікація"]];
const linesOf=v=>String(v||"").split("\n").map(x=>x.trim()).filter(Boolean);
const galItem=p=>`<div class="gi" data-path="${esc(p)}"><div class="im" style="background-image:url('${imgUrl(p)}')"></div><div class="c gmv"><button type="button" class="eb" data-mv="-1" aria-label="Перемістити ліворуч">←</button><button type="button" class="eb" data-mv="1" aria-label="Перемістити праворуч">→</button><button type="button" class="eb warn" data-rmimg>Прибрати</button></div></div>`;
const galBox=(id,list,title,hint)=>`<div class="galw"><b>${title} <span class="hint">${hint}</span></b><div class="gal" id="${id}">${(list||[]).map(galItem).join("")}<label class="upl" style="min-height:120px">＋ Додати фото<span class="hint">можна кілька</span><input type="file" data-galup="${id}" accept="image/jpeg,image/png,image/webp" multiple></label></div></div>`;
const minHint=m=>m?`= ${m>=60?(Math.round(m/6)/10+"").replace(".",",")+" год":m+" хв"}`:"";
function itemEditor(){const blank={n:"",k:"",type:"game",st:"ready",flags:[],s:"",d:"",goal:"",feat:"",comp:[],aud:[],th:[],ag:[],dur:"",ppl:"",dmin:0,dmax:0,pmin:0,pmax:0,nchk:[],fmt:["offline"],scale:false,custom:false,cond:"",
    author:"",role:"",rights:"",p:"",w:["R"],f:[],img:"",img_o:"",imgs:[],props:[],promo:[],video:"",vpres:"",pres:"",pdf:"",link:"",when:[],lr:[],pr:[],wplot:"",wleg:"",wset:"",wrole:"",watmo:"",stages:"",inter:"",mech:"",debrief:"",uses:[],adapt:"",main:false,hidden:true,o:nextO("items")};
  const r={...blank,...(editing?D.items[editing]:{})};
  const allTags=k=>[...new Set(Object.values(D.items).flatMap(x=>x[k]||[]))];
  const ta=(name,label,hint,val,h)=>`<label>${label}${hint?` <small>${hint}</small>`:""}<textarea name="${name}" style="min-height:${h||110}px">${esc(val||"")}</textarea></label>`;
  const useMap=Object.fromEntries((r.uses||[]).map(u=>[u.u,u.c]));
  const chk=r.nchk||[];
  P(head(editing?"Редагування":"Новий продукт",`<a href="#katalog" data-back>← До каталогу</a>`)+
  `<form class="form hud ed iform" id="ef" novalidate>
  <div class="itabs" role="tablist" aria-label="Розділи картки">${ISECS.map(([k,l],i)=>`<button type="button" role="tab" data-sec="${k}" aria-selected="${i===0}">${l}</button>`).join("")}</div>

  <div class="isec" data-pane="main">
    <label class="todo7">Нотатки для себе <small>Видно лише в адмінці, на сайт не потрапляють. Коли все перевірено, очистіть поле.</small><textarea name="todo" maxlength="1500" style="min-height:${r.todo?110:56}px">${esc(r.todo||"")}</textarea></label>
    <label>Назва<input type="text" name="n" maxlength="120" value="${esc(r.n)}" placeholder="«Назва»"></label>
    <div class="two"><label>Тип<select name="type">${Object.entries(TYPES).map(([k,l])=>`<option value="${k}"${r.type===k?" selected":""}>${l}</option>`).join("")}</select></label>
    <label>Підпис над назвою <small>Напр.: Бізнес-гра, Колода карток</small><input type="text" name="k" maxlength="80" value="${esc(r.k)}"></label></div>
    <label>Короткий опис цінності <small>1–2 речення для картки й першого екрана</small><textarea name="s" maxlength="400" style="min-height:80px">${esc(r.s||"")}</textarea></label>
    <div class="two"><label>Стан<select name="st">${Object.entries(STS).map(([k,l])=>`<option value="${k}"${r.st===k?" selected":""}>${l}</option>`).join("")}</select></label>
    <fieldset><legend>Позначки на картці</legend><div class="cks">${Object.entries(FLAGS).map(([k,l])=>`<label class="ck"><input type="checkbox" name="flags" value="${k}"${(r.flags||[]).includes(k)?" checked":""}> ${l}</label>`).join("")}</div><p class="hint" style="margin:6px 0 0">«У розробці» ставиться через «Стан».</p></fieldset></div>
    <div class="coverw"><b>Обкладинка <span class="hint">16:9, оптимально 1600×900. Після вибору фото відкриється кадрування.</span></b>
      <div class="coverbox"><div class="cpv" id="cpv" style="background-image:${imgUrl(r.img)?`url('${imgUrl(r.img)}')`:"none"}">${imgUrl(r.img)?"":"<span>Обкладинки ще немає</span>"}</div>
      <div class="btns"><label class="btn ghost mdfile">${r.img?"Замінити фото":"Вибрати фото"}<input type="file" id="coverup" accept="image/jpeg,image/png,image/webp"></label><button type="button" class="btn ghost" id="recrop"${r.img?"":" hidden"}>Змінити кадр</button><button type="button" class="eb" id="coverclr"${r.img?"":" hidden"}>Прибрати</button></div></div>
      <input type="hidden" name="img" value="${esc(r.img||"")}"><input type="hidden" name="img_o" value="${esc(r.img_o||"")}"></div>
  </div>

  <div class="isec" data-pane="about" hidden>
    ${ta("d","Опис","Абзаци через порожній рядок. ## підзаголовок, - пункт списку, **жирний**",r.d,200)}
    ${ta("goal","Мета","Що змінюється для учасників після гри",r.goal,90)}
    ${ta("feat","Специфіка й особливості гри","Чим цей досвід відрізняється",r.feat,110)}
    <div class="sep"></div><h2>Ігровий світ <span class="hint">необов’язково, показується окремим темним блоком</span></h2>
    ${ta("wleg","Легенда","Історія, у яку потрапляють учасники",r.wleg,110)}${ta("wset","Сетинг","Світ і метафора гри",r.wset,100)}
  </div>

  <div class="isec" data-pane="when" hidden>
    ${ta("when","Коли варто обрати цю гру","Кожна ситуація з нового рядка: «потрібно інтегрувати нових учасників команди»…",(r.when||[]).join("\n"),170)}
  </div>

  <div class="isec" data-pane="value" hidden>
    <label>Компетентності, які розвиває <small>Через кому</small><input type="text" name="comp" list="dl_comp" value="${esc((r.comp||[]).join(", "))}"><datalist id="dl_comp">${allTags("comp").map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label>
    ${ta("lr","Навчальні результати","Кожен з нового рядка: що учасники зрозуміють, усвідомлять, навчаться робити",(r.lr||[]).join("\n"),130)}
    ${ta("pr","Практичні результати","Кожен з нового рядка: з якими рішеннями чи домовленостями завершать гру",(r.pr||[]).join("\n"),130)}
  </div>

  <div class="isec" data-pane="aud" hidden>
    <fieldset><legend>Тематика <span class="hint">(для фільтра; краще 1–3, на картці видно перші дві)</span></legend>${ckGroup("th",TAX.th,r.th)}</fieldset>
    <fieldset><legend>Для кого <span class="hint">(для фільтра «Для кого»)</span></legend>${ckGroup("ag",TAX.ag,r.ag)}</fieldset>
    <label>Аудиторія детально <small>Через кому: новопризначені керівники, проєктні команди… Показується на сторінці гри</small><input type="text" name="aud" list="dl_aud" value="${esc((r.aud||[]).join(", "))}"><datalist id="dl_aud">${allTags("aud").map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label>
    <p class="hint">Перелік тематик і аудиторій редагується в розділі «Категорії».</p>
  </div>

  <div class="isec" data-pane="org" hidden>
    <div class="two"><label>Тривалість текстом <small>Як показувати: «3–3,5 год», «1 день»</small><input type="text" name="dur" maxlength="80" value="${esc(r.dur||"")}"></label>
    <label>Учасників текстом <small>Як показувати: «12–24 учасники»</small><input type="text" name="ppl" maxlength="80" value="${esc(r.ppl||"")}"></label></div>
    ${chk.length?`<p class="warnbox">Числа ${chk.includes("dur")&&chk.includes("ppl")?"тривалості й кількості учасників":chk.includes("dur")?"тривалості":"кількості учасників"} не вдалося визначити з тексту автоматично. Впишіть їх нижче, щоб гра знаходилася фільтрами.</p>`:""}
    <div class="nums"><fieldset><legend>Тривалість для фільтрів, хв <span class="hint">90 = 1,5 год</span></legend><div class="two"><label>від<input type="number" name="dmin" min="0" max="9999" step="5" value="${r.dmin||""}" data-mh><small class="mh">${minHint(r.dmin)}</small></label><label>до<input type="number" name="dmax" min="0" max="9999" step="5" value="${r.dmax||""}" data-mh><small class="mh">${minHint(r.dmax)}</small></label></div></fieldset>
    <fieldset><legend>Учасників для фільтрів <span class="hint">порожньо = без обмеження</span></legend><div class="two"><label>від<input type="number" name="pmin" min="0" max="9999" value="${r.pmin||""}"></label><label>до<input type="number" name="pmax" min="0" max="9999" value="${r.pmax||""}"></label></div></fieldset></div>
    <fieldset><legend>Формат проведення</legend><div class="cks">${Object.entries(FMT).map(([k,l])=>`<label class="ck"><input type="checkbox" name="fmt" value="${k}"${(r.fmt||[]).includes(k)?" checked":""}> ${l}</label>`).join("")}</div></fieldset>
    <div class="cks"><label class="ck"><input type="checkbox" name="scale"${r.scale?" checked":""}> Можна масштабувати на велику групу</label><label class="ck"><input type="checkbox" name="custom"${r.custom?" checked":""}> Можлива кастомізація під запит</label></div>
    ${ta("cond","Додаткові організаційні умови","Простір, техніка, кількість ведучих…",r.cond,90)}
  </div>

  <div class="isec" data-pane="use" hidden>
    <fieldset><legend>Сценарії використання <span class="hint">позначте й за потреби додайте короткий коментар</span></legend>
    <div class="uses-ed">${Object.entries(TAX.use||{}).map(([k,l])=>`<div class="ue"><label class="ck"><input type="checkbox" name="use" value="${k}"${k in useMap?" checked":""}> ${esc(l)}</label><input type="text" data-usec="${k}" maxlength="240" placeholder="Коментар (необов’язково)" value="${esc(useMap[k]||"")}"></div>`).join("")}</div></fieldset>
    ${ta("adapt","Можливості адаптації","",r.adapt,90)}
  </div>

  <div class="isec" data-pane="media" hidden>
    ${galBox("imgs",r.imgs,"Фото з проведення","справжні фото процесу, до 12")}
    ${galBox("props",r.props,"Фото реквізиту","картки, поле, набори, до 12")}
    ${galBox("promo",r.promo,"Промоілюстрації","згенеровані чи намальовані зображення, до 12")}
    <div class="two"><label>Відео з проведення <small>YouTube, Vimeo, Facebook (https://…)</small><input type="url" name="video" value="${esc(r.video||"")}"></label>
    <label>Відеопрезентація <small>https://…</small><input type="url" name="vpres" value="${esc(r.vpres||"")}"></label></div>
    <div class="two"><label>Презентація за посиланням <small>Canva, Google Slides тощо</small><input type="url" name="pres" value="${esc(r.pres||"")}"></label>
    <div><b style="display:block;margin-bottom:6px">PDF-презентація</b><div class="pdfrow"><span id="pdfname">${r.pdf?"Файл завантажено":"Немає файлу"}</span><label class="eb mdfile">${r.pdf?"Замінити":"Завантажити PDF"}<input type="file" id="pdfup" accept="application/pdf"></label><button type="button" class="eb" id="pdfclr"${r.pdf?"":" hidden"}>Прибрати</button></div><input type="hidden" name="pdf" value="${esc(r.pdf||"")}"></div></div>
    <label>Інше посилання <small>Сторінка продукту, магазин, демо</small><input type="url" name="link" value="${esc(r.link||"")}"></label>
  </div>

  <div class="isec" data-pane="auth" hidden>
    <div class="two"><label>Авторство <small>Напр.: «Авторська розробка», «Гра Анни Меламед»</small><input type="text" name="author" list="dl_author" maxlength="160" value="${esc(r.author||"")}"><datalist id="dl_author">${AUTHORS.map(t=>`<option value="${t}">`).join("")}</datalist></label>
    <label>Моя роль<input type="text" name="role" list="dl_role" maxlength="120" value="${esc(r.role||"")}"><datalist id="dl_role">${ROLES.map(t=>`<option value="${t}">`).join("")}</datalist></label></div>
    <label>Права й умови доступності <small>Для ігор інших авторів: напр. «Проводжу як сертифікована ведуча»</small><input type="text" name="rights" maxlength="400" value="${esc(r.rights||"")}"></label>
  </div>

  <div class="isec" data-pane="pub" hidden>
    <fieldset><legend>Видимість</legend><label class="ck"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Чернетка: не показувати на сайті</label>
    <label class="ck"><input type="checkbox" name="main"${r.main?" checked":""}> Серед вибраних на головній</label></fieldset>
    <label>Порядок <small>Менше число стоїть вище</small><input type="number" name="o" value="${esc(r.o)}"></label>
    <fieldset><legend>Спосіб співпраці (для (НЕ)КОРПОРАТИВ)</legend><div class="cks">${Object.entries(WAYS).map(([k,l])=>`<label class="ck"><input type="checkbox" name="w" value="${k}"${(r.w||[]).includes(k)?" checked":""}> ${l}</label>`).join("")}</div></fieldset>
    <fieldset><legend>Формати (НЕ)КОРПОРАТИВ</legend><p class="hint" style="margin:0 0 6px">Позначте хоча б один формат, щоб гра була в ігротеці (НЕ)КОРПОРАТИВ.</p><div class="cks">${FMTS.map((d,i)=>`<div class="dgrp">${i+1} · ${d.n}</div>`+d.f.map(([id,n])=>`<label class="ck"><input type="checkbox" name="f" value="${id}"${(r.f||[]).includes(id)?" checked":""}> ${n}</label>`).join("")).join("")}</div></fieldset>
  </div>

  <div class="msg" id="msg"></div>
  <div class="btns sticky"><button class="btn" type="submit">Зберегти</button><button type="button" class="btn ghost" id="pview">Попередній перегляд</button><a class="btn ghost" href="#katalog" data-back>Скасувати</a></div></form>`);

  const form=$("ef");
  form.querySelectorAll("[data-sec]").forEach(b=>b.onclick=()=>{form.querySelectorAll("[data-sec]").forEach(x=>x.setAttribute("aria-selected",x===b));form.querySelectorAll("[data-pane]").forEach(p=>p.hidden=p.dataset.pane!==b.dataset.sec)});
  form.querySelectorAll("[data-mh]").forEach(i=>i.oninput=()=>{i.nextElementSibling.textContent=minHint(+i.value)});
  /* галереї: завантаження й порядок */
  form.querySelectorAll("[data-galup]").forEach(inp=>inp.onchange=async e=>{const box=$(inp.dataset.galup),up=box.querySelector(".upl");
    for(const f of [...e.target.files]){if(box.querySelectorAll("[data-path]").length>=12){toast("Не більше 12 фото в одній групі");break}
      toast("Завантажую фото…");try{const path=await upload(f);const t=document.createElement("div");t.innerHTML=galItem(path);box.insertBefore(t.firstChild,up)}catch(er){toast(errText(er));break}}
    e.target.value="";toast("Фото додано. Не забудьте зберегти.")});
  /* обкладинка */
  const setCover=(img,orig)=>{form.elements.img.value=img;if(orig!==undefined)form.elements.img_o.value=orig;const pv=$("cpv");pv.style.backgroundImage=img?`url('${imgUrl(img)}')`:"none";pv.innerHTML=img?"":"<span>Обкладинки ще немає</span>";$("recrop").hidden=!img;$("coverclr").hidden=!img};
  $("coverup").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;toast("Завантажую оригінал…");
    try{const orig=await upload(f);const out=await cropDialog(imgUrl(orig));if(!out){setCover(orig,orig);toast("Кадрування скасовано: обкладинкою стане оригінал по центру.");return}
      toast("Зберігаю кадр…");setCover(await upload(out),orig);toast("Обкладинку оновлено. Не забудьте зберегти.")}catch(er){toast(errText(er))}};
  $("recrop").onclick=async()=>{const src=form.elements.img_o.value||form.elements.img.value;if(!src)return;try{const out=await cropDialog(imgUrl(src));if(!out)return;toast("Зберігаю кадр…");
    setCover(await upload(out),form.elements.img_o.value||src);toast("Кадр змінено. Не забудьте зберегти.")}catch(er){toast(errText(er))}};
  $("coverclr").onclick=()=>setCover("","");
  /* PDF */
  $("pdfup").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;if(f.type!=="application/pdf"){toast("Потрібен файл PDF");return}toast("Завантажую PDF…");
    try{form.elements.pdf.value=await upload(f);$("pdfname").textContent=f.name;$("pdfclr").hidden=false;toast("PDF завантажено. Не забудьте зберегти.")}catch(er){toast(errText(er))}};
  $("pdfclr").onclick=()=>{form.elements.pdf.value="";$("pdfname").textContent="Немає файлу";$("pdfclr").hidden=true};

  const tl=v=>v.split(",").map(x=>x.trim()).filter(Boolean),gal=id=>[...document.querySelectorAll(`#${id} [data-path]`)].map(x=>x.dataset.path);
  const read=f=>{const fmt=[...f.querySelectorAll("[name=fmt]:checked")].map(x=>x.value),dur=f.dur.value.trim(),ppl=f.ppl.value.trim();
    const pp=[dur,ppl,fmt.map(x=>FMT[x].toLowerCase()).join(" / ")].filter(Boolean).join(" · ");
    const n=k=>Math.max(0,parseInt(f[k].value,10)||0),dmin=n("dmin"),dmax=n("dmax"),pmin=n("pmin"),pmax=n("pmax");
    const nchk=(r.nchk||[]).filter(k=>k==="dur"?!(dmin||dmax):!(pmin||pmax));
    return{n:f.n.value.trim(),k:f.k.value.trim(),type:f.type.value,st:f.st.value,flags:[...f.querySelectorAll("[name=flags]:checked")].map(x=>x.value),s:f.s.value.trim(),
      d:f.d.value.trim(),goal:f.goal.value.trim(),feat:f.feat.value.trim(),wplot:r.wplot||"",wleg:f.wleg.value.trim(),wset:f.wset.value.trim(),wrole:r.wrole||"",watmo:r.watmo||"",
      when:linesOf(f.when.value),comp:tl(f.comp.value),lr:linesOf(f.lr.value),pr:linesOf(f.pr.value),
      stages:r.stages||"",inter:r.inter||"",mech:r.mech||"",debrief:r.debrief||"",
      th:[...f.querySelectorAll("[name=th]:checked")].map(x=>x.value),ag:[...f.querySelectorAll("[name=ag]:checked")].map(x=>x.value),aud:tl(f.aud.value),
      dur,ppl,dmin,dmax:Math.max(dmax,dmax?dmin:0),pmin,pmax,nchk,fmt,scale:f.scale.checked,custom:f.custom.checked,cond:f.cond.value.trim(),
      uses:[...f.querySelectorAll("[name=use]:checked")].map(x=>({u:x.value,c:(f.querySelector(`[data-usec="${x.value}"]`)||{}).value||""})),adapt:f.adapt.value.trim(),
      img:f.img.value,img_o:f.img_o.value,imgs:gal("imgs"),props:gal("props"),promo:gal("promo"),video:f.video.value.trim(),vpres:f.vpres.value.trim(),pres:f.pres.value.trim(),pdf:f.pdf.value,link:f.link.value.trim(),
      author:f.author.value.trim(),role:f.role.value.trim(),rights:f.rights.value.trim(),todo:f.todo.value.trim(),
      p:pp||r.p||"",main:f.main.checked,w:[...f.querySelectorAll("[name=w]:checked")].map(x=>x.value),f:[...f.querySelectorAll("[name=f]:checked")].map(x=>x.value),o:+f.o.value||999,hidden:f.hidden.checked}};
  const check=d=>["link","video","vpres","pres"].some(k=>d[k]&&!/^https:\/\//i.test(d[k]))?"Посилання мають починатися з https://":(d.dmin&&d.dmax&&d.dmin>d.dmax)||(d.pmin&&d.pmax&&d.pmin>d.pmax)?"«Від» не може бути більше за «до».":"";
  $("pview").onclick=()=>{const el=form.elements,f=new Proxy(form,{get:(t,k)=>k==="querySelectorAll"||k==="querySelector"?t[k].bind(t):el[k]});
    const d={...read(f),id:editing||"preview-new"};if(!d.n){$("msg").textContent="Для перегляду вкажіть назву.";return}
    try{localStorage.setItem("ll-preview-item",JSON.stringify(d))}catch(e){toast("Браузер не дозволив зберегти перегляд");return}
    window.open("../igroteka/?preview#g-"+encodeURIComponent(d.id),"_blank","noopener")};
  form.onsubmit=e=>saveForm(e,"items",read,check)}

/* кадрування обкладинки 16:9: перетягування, масштаб, готовий файл 1600×900 */
function cropDialog(src){return new Promise(resolve=>{const dl=document.createElement("dialog");dl.className="cropdlg";dl.setAttribute("aria-label","Кадрування обкладинки");
  dl.innerHTML=`<div class="crophd"><b>Кадр обкладинки 16:9</b><span class="hint">Перетягніть фото, щоб вибрати видиму частину. Повзунок або коліщатко миші змінюють масштаб.</span></div>
  <div class="cropstage"><canvas width="1600" height="900"></canvas></div>
  <div class="cropctl"><label>Масштаб <input type="range" min="1" max="4" step="0.01" value="1"></label><button type="button" class="eb" data-c="fit">Вписати повністю</button><button type="button" class="eb" data-c="reset">Заповнити кадр</button></div>
  <div class="btns"><button type="button" class="btn" data-c="ok">Зберегти кадр</button><button type="button" class="btn ghost" data-c="no">Скасувати</button></div>`;
  document.body.appendChild(dl);const cv=dl.querySelector("canvas"),cx=cv.getContext("2d"),rg=dl.querySelector("input[type=range]"),W=1600,H=900;
  const im=new Image();im.crossOrigin="anonymous";let base=1,z=1,ox=0,oy=0,drag=null,fitMode=false;
  const draw=()=>{const s=base*z,w=im.width*s,h=im.height*s;
    if(!fitMode){ox=Math.min(0,Math.max(W-w,ox));oy=Math.min(0,Math.max(H-h,oy))}
    cx.fillStyle="#ECE4D8";cx.fillRect(0,0,W,H);cx.drawImage(im,ox,oy,w,h);
    cx.strokeStyle="rgba(255,255,255,.35)";cx.lineWidth=2;for(const k of [1,2]){cx.beginPath();cx.moveTo(W*k/3,0);cx.lineTo(W*k/3,H);cx.moveTo(0,H*k/3);cx.lineTo(W,H*k/3);cx.stroke()}};
  const center=()=>{const s=base*z;ox=(W-im.width*s)/2;oy=(H-im.height*s)/2};
  im.onload=()=>{base=Math.max(W/im.width,H/im.height);z=1;center();draw()};
  im.onerror=()=>{dl.close();dl.remove();toast("Не вдалося відкрити фото для кадрування");resolve(null)};
  im.src=src;
  const pt=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
  cv.onpointerdown=e=>{drag=pt(e).concat([ox,oy]);cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;const [x,y]=pt(e);ox=drag[2]+x-drag[0];oy=drag[3]+y-drag[1];draw()};
  cv.onpointerup=cv.onpointercancel=()=>drag=null;
  const zoom=nz=>{const s0=base*z;z=Math.max(fitMode?0.2:1,Math.min(4,nz));const s1=base*z;ox=W/2-(W/2-ox)*s1/s0;oy=H/2-(H/2-oy)*s1/s0;rg.value=z;draw()};
  rg.oninput=()=>zoom(+rg.value);
  cv.onwheel=e=>{e.preventDefault();zoom(z*(e.deltaY<0?1.06:1/1.06))};
  cv.tabIndex=0;cv.onkeydown=e=>{const st=e.shiftKey?40:12;if(e.key==="ArrowLeft")ox+=st;else if(e.key==="ArrowRight")ox-=st;else if(e.key==="ArrowUp")oy+=st;else if(e.key==="ArrowDown")oy-=st;else if(e.key==="+"||e.key==="=")return zoom(z*1.06);else if(e.key==="-")return zoom(z/1.06);else return;e.preventDefault();draw()};
  const done=v=>{dl.close();dl.remove();resolve(v)};
  dl.addEventListener("cancel",e=>{e.preventDefault();done(null)});
  dl.onclick=e=>{const c=e.target.dataset&&e.target.dataset.c;if(!c)return;
    if(c==="no")done(null);
    if(c==="fit"){fitMode=true;const s=Math.min(W/im.width,H/im.height);z=s/base;rg.min=String(Math.min(1,z));rg.value=z;center();draw()}
    if(c==="reset"){fitMode=false;rg.min="1";z=1;rg.value=1;center();draw()}
    if(c==="ok"){cx.save();const s=base*z;cx.fillStyle="#ECE4D8";cx.fillRect(0,0,W,H);cx.drawImage(im,ox,oy,im.width*s,im.height*s);
      cv.toBlob(b=>done(b?new File([b],"cover.jpg",{type:"image/jpeg"}):null),"image/jpeg",.88)}};
  dl.showModal();cv.focus()})}

/* ---------- категорії: тематики, аудиторії, сценарії використання ---------- */
const TAXED=[["th","Тематики","фільтр «Тематика» в Ігротеці й позначки на картках"],["ag","Аудиторії","фільтр «Для кого»"],["use","Сценарії використання","блок «Варіанти використання» на сторінці гри"]];
function slugId(t,taken){let s=[...String(t).toLowerCase()].map(c=>TR[c]??c).join("").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,20)||"kat";let id=s,n=2;while(taken.has(id))id=s.slice(0,18)+"-"+n++;return id}
function taxView(){const used=k=>id=>Object.values(D.items).filter(r=>k==="use"?(r.uses||[]).some(u=>u.u===id):(r[k]||[]).includes(id)).length;
  P(head("Категорії","Переліки, за якими працюють фільтри Ігротеки й блоки сторінки гри. Перейменування одразу видно на сайті. Якщо видалити категорію, вона зникне з усіх карток.")+
  `<form class="form hud ed" id="taxf" novalidate>${TAXED.map(([k,t,h])=>`<fieldset class="taxg"><legend>${t} <span class="hint">${h}</span></legend><div class="taxl" data-tax="${k}">${Object.entries(TAX[k]||{}).map(([id,l])=>taxRow(id,l,used(k)(id))).join("")}</div>
    <button type="button" class="eb" data-taxadd="${k}">＋ Додати</button></fieldset>`).join("")}
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти категорії</button></div></form>`);
  $("taxf").onsubmit=async e=>{e.preventDefault();const out={};
    for(const [k] of TAXED){const taken=new Set();out[k]=[...document.querySelectorAll(`[data-tax="${k}"] .taxr`)].map(row=>{const l=row.querySelector("input").value.trim();if(!l)return null;
      let id=row.dataset.id||slugId(l,taken);while(taken.has(id))id=slugId(l+"-x",taken);taken.add(id);return[id,l]}).filter(Boolean)}
    if(!out.th.length||!out.ag.length){$("msg").textContent="Потрібна хоча б одна тематика й одна аудиторія.";return}
    $("msg").textContent="Зберігаю…";try{await post("tax",{data:out});toast("Категорії збережено");render()}catch(er){$("msg").textContent=errText(er)}}}
const taxRow=(id,l,n)=>`<div class="taxr" data-id="${esc(id)}"><input type="text" maxlength="60" value="${esc(l)}" aria-label="Назва категорії"><span class="hint">${n?`у ${n} ${n%10===1&&n%100!==11?"картці":"картках"}`:"не використовується"}</span><button type="button" class="eb" data-tmv="-1" aria-label="Вище">↑</button><button type="button" class="eb" data-tmv="1" aria-label="Нижче">↓</button><button type="button" class="eb warn" data-trm aria-label="Видалити">✕</button></div>`;
document.addEventListener("click",e=>{const t=e.target.closest("[data-mv],[data-tmv],[data-trm],[data-taxadd]");if(!t)return;
  if(t.dataset.mv){const it=t.closest(".gi"),box=it.parentNode;if(t.dataset.mv==="-1"&&it.previousElementSibling)box.insertBefore(it,it.previousElementSibling);
    else if(t.dataset.mv==="1"&&it.nextElementSibling&&it.nextElementSibling.dataset.path)box.insertBefore(it.nextElementSibling,it);return}
  if(t.dataset.tmv){const row=t.closest(".taxr");if(t.dataset.tmv==="-1"&&row.previousElementSibling)row.parentNode.insertBefore(row,row.previousElementSibling);else if(t.dataset.tmv==="1"&&row.nextElementSibling)row.parentNode.insertBefore(row.nextElementSibling,row);return}
  if(t.hasAttribute("data-trm")){const row=t.closest(".taxr");if(row.dataset.armed){row.remove();return}row.dataset.armed="1";t.textContent="Точно?";setTimeout(()=>{if(row.isConnected){delete row.dataset.armed;t.textContent="✕"}},3000);return}
  if(t.dataset.taxadd){const box=document.querySelector(`[data-tax="${t.dataset.taxadd}"]`),d=document.createElement("div");d.innerHTML=taxRow("","",0);const row=d.firstChild;row.dataset.id="";box.appendChild(row);row.querySelector("input").focus()}});

function cyfroEditor(){const r=editing?{...D.cyfro[editing]}:{n:"",cat:"",s:"",d:"",url:"",btn:"Відкрити",img:"",tags:[],p:[],kind:"tool",st:"live",o:nextO("cyfro")};
  const cats=[...new Set(Object.values(D.cyfro).map(x=>x.cat).filter(Boolean))];
  P(head(editing?"Редагування рішення":"Нове цифрове рішення",`<a href="#cyfrobox" data-back>← До Цифробоксу</a>`)+
  `<form class="form hud ed" id="ef" novalidate>
  <label>Назва<input type="text" name="n" maxlength="120" value="${esc(r.n)}"></label>
  <fieldset><legend>Призначення <span class="hint">(для фільтра в Цифробоксі; можна кілька)</span></legend>${ckGroup("p",TAX.p,r.p,true)}</fieldset>
  <div class="two"><label>Тип<select name="kind">${Object.entries(TAX.kind).map(([k,l])=>`<option value="${k}"${(r.kind||"tool")===k?" selected":""}>${esc(l)}</option>`).join("")}</select></label>
  <label>Для кого <small>Необов’язково: короткий підпис на картці, напр. «Тренерам і фасилітаторам»</small><input type="text" name="cat" list="cats" maxlength="60" value="${esc(r.cat)}"><datalist id="cats">${cats.map(c=>`<option value="${esc(c)}">`).join("")}</datalist></label></div>
  <div class="two">
  <label>Статус<select name="st"><option value="live"${r.st==="live"?" selected":""}>Доступно</option><option value="soon"${r.st==="soon"?" selected":""}>Скоро</option></select></label></div>
  <label>Короткий опис <small>Для картки в каталозі, 1–2 речення</small><textarea name="s" maxlength="320" style="min-height:80px">${esc(r.s)}</textarea></label>
  <label>Детальний опис і як користуватися <small>Абзаци розділяйте порожнім рядком</small><textarea name="d" maxlength="6000" style="min-height:180px">${esc(r.d)}</textarea></label>
  <div class="two"><label>Посилання на рішення <small>https://…</small><input type="url" name="url" value="${esc(r.url)}"></label><label>Текст кнопки<input type="text" name="btn" maxlength="40" value="${esc(r.btn||"Відкрити")}"></label></div>
  ${imgField("img",r.img)}
  <label>Теги <small>Через кому</small><input type="text" name="tags" value="${esc((r.tags||[]).join(", "))}"></label>
  <div class="two"><label>Порядок<input type="number" name="o" value="${esc(r.o)}"></label><label class="ck" style="align-self:end"><input type="checkbox" name="hidden"${r.hidden?" checked":""}> Приховати з сайту</label></div>
  <div class="msg" id="msg"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#cyfrobox" data-back>Скасувати</a></div></form>`);
  bindImg();$("ef").onsubmit=e=>saveForm(e,"cyfro",f=>({n:f.n.value.trim(),cat:f.cat.value.trim(),p:[...f.querySelectorAll("[name=p]:checked")].map(x=>x.value),kind:f.kind.value,st:f.st.value,s:f.s.value.trim(),d:f.d.value.trim(),url:f.url.value.trim(),btn:f.btn.value.trim()||"Відкрити",img:f.img.value,tags:f.tags.value.split(",").map(x=>x.trim()).filter(Boolean),o:+f.o.value||999,hidden:f.hidden.checked}),d=>d.url&&!/^https:\/\//i.test(d.url)?"Посилання має починатися з https://":"")}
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
const SKEL="Почніть із ситуації або запитання, у якому читач впізнає себе.\n\n## Про що йдеться\n\nОдна головна думка простими словами.\n\n## Що з цим робити\n\n1. Перший крок\n2. Другий крок\n3. Третій крок\n\n> Думка, яку варто забрати із собою.\n\n## Запитання до вас\n\nЗапитання, з якого почнеться розмова.";
const DK=id=>"ll-chernetka-"+(id||"new-"+newKind);
const getD=id=>{try{return JSON.parse(localStorage.getItem(DK(id))||"null")}catch(e){return null}};
const setD=(id,v)=>{try{v?localStorage.setItem(DK(id),JSON.stringify(v)):localStorage.removeItem(DK(id))}catch(e){}};
const stepHtml=(s={})=>`<div class="stp" data-step><div class="rw"><b></b><button type="button" class="eb" data-sup aria-label="Вище">↑</button><button type="button" class="eb" data-sdn aria-label="Нижче">↓</button><button type="button" class="eb warn" data-srm>Прибрати</button></div>
  <input type="text" data-k="t" maxlength="160" placeholder="Назва кроку: Відкрийте Breakout rooms" aria-label="Назва кроку" value="${esc(s.t||"")}"><textarea data-k="x" maxlength="3000" placeholder="Що натиснути і що побачить людина. **Назви кнопок** зручно робити жирними." aria-label="Опис кроку">${esc(s.x||"")}</textarea>
  <div class="imgfield"><div class="pv" style="background-image:${imgUrl(s.img)?`url('${imgUrl(s.img)}')`:"none"}"></div><label class="eb mdfile">${s.img?"Замінити скрін":"+ Скрін або схема"}<input type="file" data-simg accept="image/jpeg,image/png,image/webp"></label><button type="button" class="eb" data-sclr${s.img?"":" hidden"}>Без зображення</button><input type="hidden" data-k="img" value="${esc(s.img||"")}"></div></div>`;
const readSteps=()=>[...document.querySelectorAll("[data-step]")].map(x=>Object.fromEntries([...x.querySelectorAll("[data-k]")].map(i=>[i.dataset.k,i.value.trim()]))).filter(x=>x.t||x.x||x.img);
function postEditor(){const today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  const base=editing?{...D.posts[editing]}:{t:"",kind:newKind,date:today,img:"",ex:"",body:"",tags:[],pin:false,hidden:true,tool:"",task:[],min:"",price:"check",need:"",steps:[{},{},{}],warn:[],pdf:"",src:"",srct:""};
  const r=draft?{...base,...draft}:base;const local=draft?null:getD(editing);draft=null;
  const isT=r.kind==="tip",all=Object.entries(D.posts).map(([id,p])=>({...p,id}));
  const allTags=[...new Set(all.flatMap(x=>x.tags||[]))],tools=[...new Set([...all.map(x=>x.tool).filter(Boolean),"Padlet","Miro","Canva","Genially","Mentimeter","Google Forms","Google Sheets","Google Docs","PowerPoint"])].sort();
  const refs=all.filter(x=>x.id!==editing).sort((a,b)=>String(a.t).localeCompare(String(b.t),"uk"));
  const bodyBox=`<div><b style="display:block;margin-bottom:6px">${isT?`Вступ перед кроками <span class="hint">необов’язково: коли це знадобиться, приклад із практики</span>`:"Текст статті"}</b>
  <div class="mdbar" role="toolbar" aria-label="Форматування">
    <button type="button" class="eb" data-md="h2">Заголовок</button><button type="button" class="eb" data-md="h3">Підзаголовок</button>
    <button type="button" class="eb" data-md="b"><b>Ж</b></button><button type="button" class="eb" data-md="i"><i>К</i></button>
    <button type="button" class="eb" data-md="ul">• Список</button><button type="button" class="eb" data-md="ol">1. Список</button><button type="button" class="eb" data-md="q">Цитата</button>
    <button type="button" class="eb" data-md="link">Посилання</button><label class="eb mdfile">Фото<input type="file" id="mdimg" accept="image/jpeg,image/png,image/webp"></label><label class="eb mdfile">Карусель<input type="file" id="mdsl" accept="image/jpeg,image/png,image/webp,.zip,application/zip" multiple></label><button type="button" class="eb" data-md="video">Відео</button>
    ${refs.length?`<select class="eb" id="mdref" aria-label="Вставити картку матеріалу"><option value="">Картка матеріалу…</option>${refs.map(x=>`<option value="${esc(x.id)}">${x.kind==="tip"?"Підказка":"Стаття"}: ${esc(x.t)}</option>`).join("")}</select>`:""}
    <button type="button" class="eb" id="pvbtn" style="margin-left:auto">Попередній перегляд</button></div>
  <textarea name="body" id="body" maxlength="30000" style="min-height:${isT?130:420}px;width:100%">${esc(r.body||"")}</textarea>
  <div class="prose pvbox" id="pvbox" hidden></div>
  ${isT?"":`<button type="button" class="eb" id="skel" style="margin-top:8px"${r.body?" hidden":""}>Вставити каркас статті</button>`}
  <details class="mdhelp"><summary>Як форматувати текст</summary><p>Порожній рядок розділяє абзаци. <code>## </code> на початку рядка робить заголовок, <code>### </code> підзаголовок, <code>- </code> пункт списку, <code>1. </code> нумерований пункт, <code>&gt; </code> цитату. <code>**слово**</code> стає жирним, <code>*слово*</code> курсивом, <code>[текст](https://…)</code> посиланням.</p><p><b>Карусель:</b> у Canva натисніть «Поділитися» → «Завантажити» → PNG або JPG. Виберіть тут одразу весь архів .zip або кілька зображень: слайди стануть за номерами сторінок. <b>Картка матеріалу</b> вставляє в текст картку іншої статті чи підказки. Чернетки в картках на сайті не показуються.</p></details></div>`;
  P(head(editing?(isT?"Редагування підказки":"Редагування статті"):(isT?"Нова підказка":"Нова стаття"),`<a href="#blog" data-back>← До блогу</a>`)+
  (local?`<div class="restore" id="rst"><span>Є незбережений текст${local.at?" від "+esc(local.at):""}.</span><button type="button" class="eb" id="rsy">Відновити</button><button type="button" class="eb" id="rsn">Відкинути</button></div>`:"")+
  `<form class="form hud ed" id="ef" novalidate><input type="hidden" name="kind" value="${isT?"tip":"article"}">
  <label>${isT?`Назва <small>Краще те, що отримає група, а не назва функції: «Мозковий штурм без ефекту першої відповіді»</small>`:"Заголовок"}<input type="text" name="t" maxlength="160" value="${esc(r.t)}"></label>
  <label>Анонс <small>1–2 речення для картки й під заголовком.${isT?"":" Якщо порожньо, візьметься початок тексту."}</small><textarea name="ex" maxlength="500" style="min-height:80px">${esc(r.ex||"")}</textarea></label>
  ${isT?`<div class="two"><label>Інструмент<input type="text" name="tool" list="dl_tool" maxlength="60" value="${esc(r.tool||"")}"><datalist id="dl_tool">${tools.map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label>
  <label>Підготовка, хвилин<input type="number" name="min" min="0" max="999" inputmode="numeric" value="${esc(r.min||"")}"></label></div>
  <label>Вартість<select name="price">${Object.entries(TAX.price||{}).map(([k,l])=>`<option value="${k}"${r.price===k?" selected":""}>${esc(l)}</option>`).join("")}</select></label>
  <fieldset><legend>Для якого завдання <span class="hint">(плитки вгорі блогу; можна кілька)</span></legend>${ckGroup("task",TAX.task||{},r.task)}</fieldset>
  <label>Що потрібно <small>Акаунт, тариф, права, матеріали</small><input type="text" name="need" maxlength="500" value="${esc(r.need||"")}"></label>`:""}
  ${imgField("img",r.img).replace("Зображення <small>","Обкладинка <small>Необов’язково: без неї буде хромований символ на градієнті. ")}
  ${isT?bodyBox+`<fieldset><legend>Кроки</legend><div id="steps">${((r.steps||[]).length?r.steps:[{}]).map(stepHtml).join("")}</div><button type="button" class="btn ghost" id="sadd">+ Додати крок</button></fieldset>
  <label>На що зважити <small>Кожна порада з нового рядка</small><textarea name="warn" style="min-height:110px">${esc((r.warn||[]).join("\n"))}</textarea></label>
  <div><b style="display:block;margin-bottom:6px">Інструкція PDF <span class="hint">необов’язково, до 10 МБ</span></b><div class="imgfield"><span id="pdfn">${r.pdf?"Файл додано":"Файлу немає"}</span><label class="eb mdfile">Вибрати PDF<input type="file" id="pdfup" accept="application/pdf"></label><button type="button" class="eb" id="pdfx"${r.pdf?"":" hidden"}>Прибрати</button><input type="hidden" name="pdf" value="${esc(r.pdf||"")}"></div></div>
  <div class="two"><label>Посилання на довідку <small>https://…</small><input type="url" name="src" value="${esc(r.src||"")}"></label><label>Назва довідки <small>Напр.: Miro: Private mode</small><input type="text" name="srct" maxlength="160" value="${esc(r.srct||"")}"></label></div>`:bodyBox}
  <div class="two"><label>Дата публікації<input type="date" name="date" value="${esc(r.date||today)}"></label>
  <label>Теми <small>Через кому: гейміфікація, молодіжна робота</small><input type="text" name="tags" list="dl_tags" value="${esc((r.tags||[]).join(", "))}"><datalist id="dl_tags">${allTags.map(t=>`<option value="${esc(t)}">`).join("")}</datalist></label></div>
  ${isT?"":`<label>Автор <small>Порожньо: Ксенія Ємшина-Гоцко. Для гостьової статті впишіть ім’я автора.</small><input type="text" name="au" maxlength="80" value="${esc(r.au||"")}"></label>`}
  <fieldset><legend>Публікація</legend>
  <label class="ck"><input type="checkbox" name="pub"${r.hidden?"":" checked"}> Опублікувати на сайті <span class="hint">(без позначки це чернетка)</span></label>
  <label class="ck"><input type="checkbox" name="pin"${r.pin?" checked":""}> Закріпити першою</label></fieldset>
  <div class="msg" id="msg" role="status"></div><div class="btns"><button class="btn" type="submit">Зберегти</button><a class="btn ghost" href="#blog" data-back>Скасувати</a>${editing&&!r.hidden?`<a class="btn ghost" href="../blog/#p-${encodeURIComponent(editing)}" target="_blank" rel="noopener">Відкрити на сайті ↗</a>`:""}</div></form>`);
  bindImg();
  const ta=$("body"),form=$("ef"),id=editing;
  const read=f=>{const o={kind:f.kind.value,t:f.t.value.trim(),date:f.date.value||today,img:f.img.value,ex:f.ex.value.trim(),body:f.body.value,tags:f.tags.value.split(",").map(x=>x.trim()).filter(Boolean),pin:f.pin.checked,hidden:!f.pub.checked,au:f.au?f.au.value.trim():(r.au||"")};
    return isT?{...o,tool:f.tool.value.trim(),min:+f.min.value||0,price:f.price.value,need:f.need.value.trim(),task:[...form.querySelectorAll("[name=task]:checked")].map(x=>x.value),steps:readSteps(),warn:f.warn.value.split("\n").map(x=>x.trim()).filter(Boolean),pdf:f.pdf.value,src:f.src.value.trim(),srct:f.srct.value.trim()}:o};
  /* незбережене тримаємо в цьому браузері, щоб довгий текст не зник */
  let tm;const later=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(form.isConnected&&!demo)setD(id,{...read(form.elements),at:new Date().toLocaleString("uk-UA",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})})},700)};
  form.addEventListener("input",later);
  if(local){$("rsy").onclick=()=>{draft=local;render()};$("rsn").onclick=()=>{setD(id,null);$("rst").remove()}}
  const ins=(before,after="",ph="")=>{const s=ta.selectionStart,e=ta.selectionEnd,sel=ta.value.slice(s,e)||ph;ta.setRangeText(before+sel+after,s,e,"end");ta.focus();if(!ta.value.slice(s,e)&&ph){ta.setSelectionRange(s+before.length,s+before.length+ph.length)}later()};
  const line=pre=>{const s=ta.selectionStart,ls=ta.value.lastIndexOf("\n",s-1)+1;const e=ta.selectionEnd,le=(ta.value.indexOf("\n",e)+1||ta.value.length+1)-1;
    const lines=ta.value.slice(ls,le).split("\n").map((l,i)=>(typeof pre==="function"?pre(i):pre)+l.replace(/^(#{2,3}\s|[-•]\s|\d+[.)]\s|>\s?)/,""));ta.setRangeText(lines.join("\n"),ls,le,"end");ta.focus();later()};
  document.querySelectorAll("[data-md]").forEach(b=>b.onclick=()=>{const k=b.dataset.md;
    if(k==="h2")line("## ");if(k==="h3")line("### ");if(k==="ul")line("- ");if(k==="ol")line(i=>`${i+1}. `);if(k==="q")line("> ");
    if(k==="b")ins("**","**","жирний текст");if(k==="i")ins("*","*","курсив");
    if(k==="link"){const u=prompt("Адреса посилання (https://…)","https://");if(u&&/^https:\/\/\S+$/.test(u))ins("[","]("+u+")","текст посилання")}
    if(k==="video"){const u=prompt("Посилання на відео YouTube або Vimeo","https://");if(u&&/^https:\/\/\S+$/.test(u))ins("\n\n"+u+"\n\n","")}});
  $("mdimg").onchange=async e=>{const f=e.target.files[0];if(!f)return;toast("Завантажую фото…");
    try{const path=await upload(f);const alt=(prompt("Опис фото: що на ньому зображено. Його читають програми для незрячих і пошуковики.","")||"").replace(/[\[\]]/g,""),cap=(prompt("Підпис під фото (можна лишити порожнім)","")||"").replace(/"/g,"«");ins("\n\n!["+alt+"]("+path+" \""+cap+"\")\n\n","");toast("Фото вставлено. Не забудьте зберегти.")}catch(er){toast(errText(er))}e.target.value=""};
  $("mdsl").onchange=async e=>{const o=[];try{const fs=await slideFiles([...e.target.files]);if(fs.length<2)throw Object.assign(new Error(),{code:"few"});
      for(const f of fs){toast(`Завантажую слайд ${o.length+1} з ${fs.length}…`);o.push("![]("+await upload(f)+")")}toast("Карусель вставлено. Не забудьте зберегти.")}catch(er){toast(er.code==="few"?"Для каруселі виберіть щонайменше два зображення або архів .zip":errText(er))}
    if(o.length)ins("\n\n"+o.join("\n")+"\n\n","");e.target.value=""};
  if($("mdref"))$("mdref").onchange=e=>{if(e.target.value)ins("\n\n[["+e.target.value+"]]\n\n","");e.target.value=""};
  if($("skel")){$("skel").onclick=()=>{if(!ta.value.trim()){ta.value=SKEL;ta.focus();ta.setSelectionRange(0,0);later()}$("skel").hidden=true}}
  const emb=x=>{const p=D.posts[x];return p?`<p class="embp">Картка: <b>${esc(p.t)}</b>${p.hidden?" (чернетка, на сайті не з’явиться)":""}</p>`:`<p class="embp">Матеріал «${esc(x)}» не знайдено</p>`};
  $("pvbtn").onclick=()=>{const on=$("pvbox").hidden;$("pvbox").hidden=!on;ta.hidden=on;$("pvbtn").textContent=on?"Повернутися до редагування":"Попередній перегляд";
    if(on)$("pvbox").innerHTML=(window.LLmd?LLmd.render(ta.value.replace(/\]\((blob:[^)]+)\)/g,"](uploads/0000000000000000.jpg)"),IMG_BASE,emb):"")||"<p class='hint'>Текст порожній.</p>"};
  if(isT){const box=$("steps");$("sadd").onclick=()=>{box.insertAdjacentHTML("beforeend",stepHtml());box.lastElementChild.querySelector("input").focus()};
    box.addEventListener("click",e=>{const b=e.target.closest("button"),s=e.target.closest("[data-step]");if(!b||!s)return;
      if("sup" in b.dataset&&s.previousElementSibling)box.insertBefore(s,s.previousElementSibling);
      if("sdn" in b.dataset&&s.nextElementSibling)box.insertBefore(s.nextElementSibling,s);
      if("srm" in b.dataset){if(s.querySelector("[data-k=t]").value+s.querySelector("[data-k=x]").value&&b.textContent!=="Точно?"){b.textContent="Точно?";setTimeout(()=>b.textContent="Прибрати",3000);return}s.remove()}
      if("sclr" in b.dataset){s.querySelector("[data-k=img]").value="";s.querySelector(".pv").style.backgroundImage="none";b.hidden=true}later()});
    box.addEventListener("change",async e=>{const i=e.target;if(!("simg" in i.dataset)||!i.files[0])return;const s=i.closest("[data-step]");toast("Завантажую зображення…");
      try{const path=await upload(i.files[0]);s.querySelector("[data-k=img]").value=path;s.querySelector(".pv").style.backgroundImage=`url('${imgUrl(path)}')`;s.querySelector("[data-sclr]").hidden=false;toast("Зображення додано. Не забудьте зберегти.");later()}catch(er){toast(errText(er))}i.value=""});
    $("pdfup").onchange=async e=>{const f=e.target.files[0];if(!f)return;toast("Завантажую PDF…");try{const path=await upload(f);if(!demo)form.elements.pdf.value=path;$("pdfn").textContent="Файл додано: "+f.name;$("pdfx").hidden=false;toast("PDF додано. Не забудьте зберегти.");later()}catch(er){toast(errText(er))}e.target.value=""};
    $("pdfx").onclick=()=>{form.elements.pdf.value="";$("pdfn").textContent="Файлу немає";$("pdfx").hidden=true;later()}}
  form.onsubmit=async e=>{const n=editing;await saveForm(e,"posts",read,d=>d.src&&!/^https:\/\/\S+$/i.test(d.src)?"Посилання на довідку має починатися з https://":!d.hidden&&d.kind==="tip"&&!d.steps.length?"Щоб опублікувати підказку, додайте хоча б один крок.":"");if(editing===null){clearTimeout(tm);setD(n,null)}}}

async function saveForm(e,col,read,check){e.preventDefault();const form=e.target,m=$("msg");const el=form.elements,f=new Proxy(form,{get:(t,k)=>k==="querySelectorAll"||k==="querySelector"?t[k].bind(t):el[k]}),data=read(f);
  if(col==="reviews"?!data.text:!(data.n||data.t)){m.textContent=col==="reviews"?ERR.required_text:"Вкажіть назву.";return}const bad=check(data);if(bad){m.textContent=bad;return}
  m.textContent="Зберігаю…";try{await post("save",{col,id:editing||(col==="posts"?newSlug(data.t):""),data});toast("Збережено");editing=null;render()}catch(er){m.textContent=errText(er)}}
function bindImg(){document.querySelectorAll("[data-img]").forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const name=inp.dataset.img;toast("Завантажую зображення…");
  try{const path=await upload(f);inp.form.elements[name].value=path;$("pv_"+name).style.backgroundImage=`url('${imgUrl(path)}')`;toast("Зображення завантажено. Не забудьте зберегти.")}catch(er){toast(errText(er))}})}

/* ---------- list actions ---------- */
const COL={katalog:"items",cyfrobox:"cyfro",posluhy:"services",vidhuky:"reviews",blog:"posts"};
let armed=null;
document.addEventListener("click",e=>{const x=e.target.closest("[data-rmimg]");if(x)x.closest(".gi").remove()});
document.addEventListener("click",async e=>{const t=e.target.closest("[data-new],[data-edit],[data-tog],[data-del],[data-filter],[data-back],[data-clearimg],[data-gdel]");if(!t)return;
  if(t.hasAttribute("data-new")){editing="";newKind=t.dataset.new||"article";render();return}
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
