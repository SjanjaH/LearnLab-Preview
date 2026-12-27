/* learnlab.digital · головна
   Профіль, послуги та «Ігри й колоди» сторінка бере зі спільного сховища api/api.php,
   яке редагується в адмінці learnlab.digital/admin. Нижче лише запасні дані на випадок, якщо сховище недоступне. */
{
const SUB="https://nekorporatyv.learnlab.digital",API="api/state.json",IMG="https://learnlab.digital/api/";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)};
let ALLG=[],TAXG={};
const favGet=()=>{try{const v=JSON.parse(localStorage.getItem("ll-fav")||"[]");return Array.isArray(v)?v.filter(x=>typeof x==="string"):[]}catch(e){return[]}};
const favSet=a=>{try{localStorage.setItem("ll-fav",JSON.stringify(a.slice(0,40)))}catch(e){}};

const DEF_BIO=`Я дизайнерка вражень, тренерка, фасилітаторка й методологиня з понад 30-річним досвідом. Створюю ігри, симуляції та навчальні події, у яких команди проживають досвід, осмислюють його і переносять у свою роботу.

Працюю під брендами GamEduHacking і learnlab.digital, лабораторія досвіду. Розробляю авторські ігри та колоди карток, адаптую відомі ігрові моделі до українського контексту, супроводжую організації в стратегічних і командних процесах.

Викладаю цифрові інструменти, генеративний ШІ та автоматизацію магістрантам Українського католицького університету, консультую з організаційного розвитку. Живу у Львові, проводжу події по всій Україні та онлайн.`;

const SERVICES=[
 {img:"rubik",t:"Тренінги та воркшопи",d:"Навчальні програми для команд і керівників: від двогодинного воркшопу до багатоденного тренінгу, з матеріалами й інструментами для подальшої роботи."},
 {img:"dice",t:"Освітні ігри та симуляції",d:"Бізнес-ігри, управлінські симуляції, квести й настільні ігри: готові з моєї ігротеки або створені спеціально під ваш запит.",l:["Ігротека",SUB+"/#ihroteka"]},
 {img:"sparkles",t:"(НЕ)КОРПОРАТИВ",d:"Командні події за метою: познайомитися, відновитися, відсвяткувати, осмислити рік чи разом створити рішення. 7 напрямів і 26 форматів.",l:["Обрати формат",SUB],hl:1},
 {img:"rook",t:"Фасилітація",d:"Стратегічні сесії, робота з цінностями, хакатони, ідеатони та командні сесії, після яких у команди є чіткі домовленості."},
 {img:"hand",t:"Цифрові інструменти та ШІ",d:"Навчання команд генеративному ШІ, автоматизації та цифровим інструментам на основі DigComp: практичні сценарії для щоденної роботи."},
 {img:"chain",t:"Організаційний розвиток",d:"Опис і оптимізація бізнес-процесів, організаційна структура, ролі та системи цілей і моніторингу, зокрема OKR."},
 {img:"controller",t:"Гейміфікація процесів",d:"Ігрові механіки в управлінні, мотивації та навчанні: як перетворити показники на поведінку, яку хочеться повторювати."},
 {img:"rings",t:"Методичний супровід",d:"Розробка навчальних програм і посібників, підготовка внутрішніх тренерів і керівників до навчання дорослих."}];
const TOOLS=[
 {n:"OrgZOO. Корпоративна фауна",k:"колода карток",d:"25 карток-тварин для розмови про ролі й поведінку в організації, моя адаптація моделі Артура Шеллі."},
 {n:"Re.Flect",k:"рефлексивні картки",d:"Запитання до досвіду для ретроспектив, підсумків і навчальних сесій."},
 {n:"Ціннісний компас",k:"колода карток",d:"40 карток для розмови про цінності та їхній прояв у щоденних рішеннях."},
 {n:"Мета-Стіл",k:"карткова гра",d:"Три колоди: «Дзеркало», «Верстат», «Телескоп» для рефлексії та планування."},
 {n:"YOUTHVERSE",k:"конструктор стратегій",d:"Картковий інструмент для спільного планування в молодіжних центрах."},
 {n:"«Айсберги комунікації»",k:"бізнес-гра · ведуча",d:"Гра Анни Меламед про командну комунікацію, яку я проводжу для команд."}];
const WHOM=["Бізнес-команди","Керівники та HR","Громадські організації та фонди","Органи місцевого самоврядування і комунальні установи","Освіта та молодіжна робота","Міжнародні програми й проєкти"];
const SOC=[["fb","Facebook",'<path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.5H7.8v3h2.6V21z"/>'],["ig","Instagram",'<path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 3.6c-2.3 0-2.6 0-3.5.1-3 .1-4.6 1.7-4.7 4.7-.1.9-.1 1.2-.1 3.6s0 2.7.1 3.6c.1 3 1.7 4.6 4.7 4.7.9.1 1.2.1 3.5.1s2.7 0 3.6-.1c3-.1 4.6-1.7 4.7-4.7.1-.9.1-1.2.1-3.6s0-2.7-.1-3.6c-.1-3-1.7-4.6-4.7-4.7-.9-.1-1.2-.1-3.6-.1zm0 1.6c2.3 0 2.5 0 3.5.1 2.2.1 3.2 1.1 3.3 3.3.1.9.1 1.2.1 3.4s0 2.5-.1 3.4c-.1 2.2-1.1 3.2-3.3 3.3-.9.1-1.2.1-3.5.1s-2.5 0-3.4-.1c-2.2-.1-3.2-1.1-3.3-3.3-.1-.9-.1-1.2-.1-3.4s0-2.5.1-3.4c.1-2.2 1.1-3.2 3.3-3.3.9-.1 1.2-.1 3.4-.1z"/>'],["li","LinkedIn",'<path d="M6.9 8.6H3.8V20h3.1zM5.3 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13.5c0-3-1.6-5.1-4.6-5.1-1.5 0-2.5.8-2.9 1.6V8.6H9.8V20h3v-6c0-1.6.6-2.8 2.1-2.8s1.9 1.3 1.9 2.9V20h3.1z"/>']];

const ICONS=["rubik","dice","sparkles","rook","hand","chain","controller","rings","star-orbit","orbit","torus","cube"];
const okUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||""));
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const sorted=o=>Object.values(o||{}).sort((a,b)=>(a.o??999)-(b.o??999));
function renderServices(list){$("services").innerHTML=list.map(s=>{const ic=ICONS.includes(s.ic||s.img)?(s.ic||s.img):"rubik";let link=s.link||(s.l&&s.l[1]);if(/освітні ігри/i.test(s.t||"")||/#ihroteka/.test(link||""))link="igroteka/";const lab=link==="igroteka/"?"Детальніше":s.l&&s.l[0]&&s.l[0]!=="Ігротека"?s.l[0]:(link&&/cyfrobox/.test(link)?"Відкрити Цифробокс":"Детальніше");
  return`<article class="svc hud${s.hl?" hl":""}"><div class="ic"><img src="assets/img/${ic}.webp" alt="" loading="lazy"></div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p>${link==="igroteka/"?`<a href="igroteka/">${esc(lab)} →</a>`:link&&okUrl(link)?`<a href="${esc(link)}">${esc(lab)} ↗</a>`:`<button type="button" class="svcgo" data-svc="${esc(s.t)}">Обговорити →</button>`}</article>`}).join("")}
const CH=["dice","rubik","sparkles","rings","rook","controller","chain","orbit","torus","cube","star-orbit","hand"],GR=["g-teal","g-mix","g-or"];
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const TYPEN={game:"Гра",deck:"Колода",solution:"Готове рішення",workshop:"Воркшоп",case:"Кейс"};
const FR=src=>`<span class="fr"><img class="fb" src="${src}" alt="" aria-hidden="true" loading="lazy"><img class="fm" src="${src}" alt="" loading="lazy"></span>`;
const MON=["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const fdate=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${+m[3]} ${MON[+m[2]-1]} ${m[1]}`:""};
function renderReviews(list,items){if(!list.length)return;$("vidhuky").hidden=false;
  $("revs").innerHTML=list.map(r=>{const g=r.g&&items.find(x=>x.id===r.g),long=String(r.text).length>420;
    return`<figure class="rev hud"><blockquote${long?' class="cut"':""}>${esc(r.text).replace(/\n+/g,"<br>")}</blockquote>${long?`<button class="rmore" type="button">Читати повністю</button>`:""}
    <figcaption>${okImg(r.img)?`<img src="${IMG+r.img}" alt="" loading="lazy">`:`<span class="ava">${esc((r.name||"?").trim().slice(0,1))}</span>`}<span><b>${esc(r.name||"Учасник події")}</b>${r.role||r.ev?`<small>${esc([r.role,r.ev].filter(Boolean).join(" · "))}</small>`:""}${g?`<a class="rg" href="igroteka/#g-${encodeURIComponent(g.id)}">${esc(g.n)} →</a>`:""}</span></figcaption></figure>`}).join("")}
function renderPosts(list){if(!list.length)return;$("blog").hidden=false;
  $("posts").innerHTML=list.slice(0,3).map(p=>{const h=hsh(p.id),ex=p.ex||(()=>{const t=String(p.body||"").replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[#*>]/g,"").replace(/\s+/g," ").trim();return t.length>160?t.slice(0,160).replace(/\s\S*$/,"")+"…":t})();
    return`<a class="fcard hud" href="blog/#p-${encodeURIComponent(p.id)}">${okImg(p.img)?`<div class="fpic">${FR(IMG+p.img)}</div>`:`<div class="fpic grad ${GR[h%3]}"><img class="ch" src="assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy"></div>`}<div class="fbd"><span class="fdate">${fdate(p.date)}</span><b>${esc(p.t)}</b><p>${esc(ex)}</p><span class="fgo">Читати →</span></div></a>`}).join("")}
/* ті самі опис і умови, що й у каталозі Ігротеки */
const shortOf=t=>t.s||String(t.d||"").replace(/[#*>]/g,"").split(/(?<=[.!?])\s/)[0]||"";
const hrs=m=>{const h=m/60;return Number.isInteger(h)?h:h.toFixed(1).replace(".",",")};
function durText(g){if(g.dur)return g.dur;if(!g.dmin&&!g.dmax)return "";const a=g.dmin||g.dmax,b=g.dmax||g.dmin,f=m=>m<60?`${m} хв`:`${hrs(m)} год`;
  return a===b?f(a):(a<60&&b>=60?`${f(a)} – ${f(b)}`:(a<60?`${a}–${b} хв`:`${hrs(a)}–${hrs(b)} год`))}
function pplText(g){if(g.ppl)return g.ppl;const a=g.pmin,b=g.pmax;if(!a&&!b)return "";if(a&&b)return a===b?`${a} учасників`:`${a}–${b} учасників`;return a?`від ${a} учасників`:`до ${b} учасників`}
const FMTN={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид"},fmtText=g=>(g.fmt||[]).map(f=>FMTN[f]).filter(Boolean).join(" / ");
const ICOG={dur:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  ppl:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/></svg>',
  fmt:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>'};
const HEARTG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.7-7.6-10.4A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.6 2.5c0 5.7-7.6 10.4-7.6 10.4z"/></svg>';
/* картки ігор такі самі, як у каталозі Ігротеки: позначки, тематики, піктограми умов, сердечко */
function renderTools(list){const fav=favGet(),thN=t=>(TAXG.th||{})[t]||"",flN=f=>(TAXG.flag||{})[f]||"";
  $("tools").innerHTML=list.slice(0,6).map(t=>{const id=t.id||"",h=hsh(id||t.n),href="igroteka/"+(id?"#g-"+encodeURIComponent(id):"");
  const fl=[...(t.st==="dev"?[["dev","у розробці"]]:[]),...(t.flags||[]).map(f=>[f,flN(f)]).filter(x=>x[1])];
  const meta=[[ICOG.dur,durText(t)],[ICOG.ppl,pplText(t)],[ICOG.fmt,fmtText(t)]].filter(x=>x[1]),ths=(t.th||[]).map(thN).filter(Boolean).slice(0,2);
  const pic=okImg(t.img)?`<img src="${IMG+t.img}" alt="" loading="lazy" decoding="async">`:`<img class="ch" src="assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy">`;
  return`<div class="gcw"><a class="gcard hud" href="${href}" aria-label="${esc(t.n)}"><div class="gpic${okImg(t.img)?"":" grad "+GR[h%3]}">${pic}${fl.length?`<span class="flags">${fl.map(([k,l])=>`<span class="fl fl-${k}">${esc(l)}</span>`).join("")}</span>`:""}</div>
    <div class="gbd"><span class="gtype">${esc(t.k||TYPEN[t.type]||"")}</span><b>${esc(t.n)}</b><p>${esc(shortOf(t))}</p>
    ${ths.length?`<div class="gth">${ths.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:""}
    ${meta.length?`<div class="gmeta">${meta.map(([i,x])=>`<span>${i}${esc(x)}</span>`).join("")}</div>`:""}</div></a>
    ${id?`<button type="button" class="favb" data-hfav="${esc(id)}" data-n="${esc(t.n)}" aria-pressed="${fav.includes(id)}" aria-label="${fav.includes(id)?"Прибрати з добірки":"Додати в добірку"}: ${esc(t.n)}">${HEARTG}</button>`:""}</div>`}).join("")}
renderServices(SERVICES.map(s=>({...s,ic:s.img})));renderTools(TOOLS.map(t=>({...t,s:t.d})));
$("whom").innerHTML=WHOM.map(w=>`<span>${w}</span>`).join("");

function apply(p){
  p=p&&typeof p==="object"?p:{};
  const paras=String(p.bio||DEF_BIO).split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
  const short=String(p.bio_s||"").trim();
  const head=short?short.split(/\n\s*\n/):[paras[0]||""],rest=short?paras:paras.slice(1);
  $("bio").innerHTML=head.map(x=>`<p>${esc(x.trim())}</p>`).join("");
  $("bioMore").innerHTML=rest.map(x=>`<p>${esc(x)}</p>`).join("");
  $("bioBtn").hidden=!rest.length;if(!rest.length)$("bioMore").hidden=true;
  $("socs").innerHTML=SOC.map(([k,l,svg])=>{const u=String(p[k]||"");return /^https:\/\/[^\s"'<>]+$/i.test(u)?`<a class="soc" href="${esc(u)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>${l}</a>`:""}).join("");
}
apply({});
fetch(API+"?a=state",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(!j||!j.ok||!j.state)return;const st=j.state;
  apply(st.profile);
  const sv=sorted(st.services);if(sv.length)renderServices(sv);
  const all=Object.entries(st.items||{}).map(([id,x])=>({...x,id})).filter(x=>x.n&&!x.hidden&&x.type!=="case").sort((a,b)=>(a.o??999)-(b.o??999));
  TAXG=st.tax||{};
  const it=all.filter(x=>x.main);if(it.length)renderTools(it);
  if(all.length)$("allGames").textContent=`Уся ігротека (${all.length})`;
  ALLG=all;TAXG=st.tax||{};askReady(st.hints);
  const revs=Object.values(st.reviews||{}).filter(r=>r.text&&!r.hidden).sort((a,b)=>(a.o??999)-(b.o??999)),fav=revs.filter(r=>r.main);
  renderReviews((fav.length?fav:revs).slice(0,6),all);
  renderPosts(Object.entries(st.posts||{}).map(([id,p])=>({...p,id})).filter(p=>p.t&&!p.hidden).sort((a,b)=>((!!b.pin)-(!!a.pin))||String(b.date).localeCompare(String(a.date))));
}).catch(()=>{});

/* ---------- «Як обрати гру?»: опис запиту, голос, підказки, анкета (оновлення 9) ---------- */
const RQ_API="api/__no_server__";
let HINTS=[ /* запасні; справжні приходять з адмінки, вкладка «Підказки» */
  ["У команді напруга і непорозуміння",["aisberhy","x0a085eae5c","zamok"]],["Хочемо навчитися давати зворотний зв’язок",["zamok","orgzoo"]],
  ["Після змін просіла довіра",["x0a085eae5c","xe26278dd5e"]],["Відділи тягнуть кожен у свій бік",["xe26278dd5e","aisberhy"]],
  ["Керівникам потрібні нові лідерські інструменти",["x9c2c181758","xdfc3c13219","orgzoo"]],["Люди втомилися, бракує енергії",["energyme"]],
  ["Шукаємо ідеї для продукту чи послуги",["x2d8f685c2d","x594d7ef9e7"]],["Хочемо, щоб клієнти поверталися",["x594d7ef9e7","x927488e8af"]],
  ["Треба домовитися про спільні цінності",["cinnosti","kodeks"]],["Робимо навчання, яке захоплює",["xddd705670e"]],
  ["Команді час освоїти цифрові інструменти й ШІ",["itlit"]],["Готуємо стратегію молодіжного центру",["youthverse"]],
  ["Людина шукає свій кар’єрний шлях",["xc0cb110cf9"]],["Готуємо інформаційну кампанію",["vsiasil"]],["Організація стоїть перед змінами",["horyzont","xe26278dd5e"]]];
const NB="(^|[^а-щьюяґєії])";
const INTENTS=[ /* слова з опису → ігри, створені саме для цього */
  [/напруг|непорозум|конфлікт|сварк|не чують|не розуміють/,["aisberhy","x0a085eae5c","zamok"]],[/зворотн|фідбек|feedback|критик/,["zamok","orgzoo"]],
  [/довір/,["x0a085eae5c","xe26278dd5e"]],[/відділ|департамент|спільн\S* ціл|свій бік|кожен сам/,["xe26278dd5e","aisberhy"]],
  [/лідер|керівник|керівниц|менеджер|управлін|делегув|мотивув/,["x9c2c181758","xdfc3c13219","orgzoo"]],
  [/енерг|вигор|втом|стрес|ресурс|відновлен|добробут|виснаж/,["energyme"]],[/ідеї|ідей|продукт|послуг|бренд|wow|інновац|креатив/,["x2d8f685c2d","x594d7ef9e7"]],
  [/клієнт|сервіс|продаж|перемов|покупц|лояльн/,["x927488e8af","x594d7ef9e7"]],[/цінност|етик|кодекс|поведін|культур/,["cinnosti","kodeks"]],
  [/навчан|тренер|викладач|освітн|урок|курс|методист|вчител|педагог/,["xddd705670e"]],
  [new RegExp(NB+"ші([^а-щьюяґєії]|$)|штучн|цифров|chatgpt|\\bai\\b|автоматиз"),["itlit"]],[/молодіж|молод|юнац|підліт/,["youthverse","vsiasil"]],
  [/кар.?єр|професійн\S* шлях|профорієнт|резюме|покликан/,["xc0cb110cf9"]],[/кампані|інформаційн|просуван|соцмереж|адвокац/,["vsiasil"]],
  [/змін|трансформ|розвит\S* організац|стратег/,["horyzont","xe26278dd5e","cinnosti"]],[/корпоратив|тімбілд|тимбілд|згурт|розважальн/,["x0a085eae5c","zamok","xe26278dd5e"]]];
const SYN=[ /* слова з опису → теми каталогу (лише як додаткова ознака) */
  [/перемов|продаж|клієнт|сервіс|покуп/,"cx"],[/комунік|зворотн|фідбек|конфлікт|спілкув|домовл/,"comm"],
  [/команд|згурт|довір|корпорат|тімбілд|колектив/,"team"],[/лідер|керівн|менедж|управлін|директор/,"lead"],
  [/стратег|змін|рішен|процес|цінност|бачен/,"strat"],[/вигор|стрес|енерг|ресурс|баланс|втом/,"self"],
  [/ідеї|ідей|креатив|інновац|творч|продукт/,"creat"],[/навчан|тренер|викладач|освіт|урок|курс|методи/,"ldes"],
  [new RegExp(NB+"ші([^а-щьюяґєії]|$)|штучн|\\bai\\b|цифров|chatgpt|автоматиз"),"dig"],[new RegExp("громад|молод|волонт|ветеран|ліце|школ|"+NB+"учн"),"civic"]];
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const tok=t=>String(t||"").toLowerCase().replace(/[’'ʼ`]/g,"").split(/[^a-zа-щьюяґєії0-9]+/i).filter(Boolean);
const STOP=new Set("для нас наш наша наші хочемо хочу треба потрібно потрібна потрібен щоб який яка які якщо або також дуже може можна буде було цей ця ці той так ще вже про при під над без після перед людей людина учасників".split(" "));
const stems=t=>[...new Set(tok(t).filter(w=>w.length>=4&&!STOP.has(w)).map(w=>w.length>6?w.slice(0,w.length-2):w.slice(0,Math.max(4,w.length-1))))];
const hrsG=m=>{const h=m/60;return Number.isInteger(h)?h:h.toFixed(1).replace(".",",")};
function parseAsk(t){const s=t.toLowerCase(),r={};
  let m=s.match(/(\d{1,4})\s*(?:[-–]\s*\d{1,4}\s*)?(?:люд|учасн|ос[іо]б|співроб|керівн|працівн|чол|студ|молод|менедж|гравц|педагог|вчител|учит|освітян|волонт|підліт|дит)/);
  if(!m)m=s.match(/(?:команд\S*|груп\S*|для)\s+(?:з\s+|із\s+)?(\d{1,4})\b(?!\s*(?:год|хв|хвилин|дн|рок|%|грн|тис))/);
  if(m){const n=+m[1];if(n>=2&&n<=3000)r.ppl=n}
  m=s.match(/(\d+(?:[.,]\d+)?)\s*(год|хв)/);if(m){const v=parseFloat(m[1].replace(",","."));r.dur=m[2]==="хв"?v:v*60}
  else if(/пів\s*дня|півдня/.test(s))r.dur=240;else if(/цілий день|на день|один день|1 день/.test(s))r.dur=480;
  if(/онлайн|zoom|зум|дистанц|teams|meet/.test(s))r.fmt="online";else if(/офлайн|наживо|вживу|в залі|в офісі|на виїзд/.test(s))r.fmt="offline";
  r.th=new Set();SYN.forEach(([re,th])=>{if(re.test(s))r.th.add(th)});r.use=new Set();
  if(/корпоратив|тімбілд|тимбілд|згурт/.test(s))r.use.add("teambuild");if(/стратсес|стратегічн\S* сесі/.test(s))r.use.add("strat");
  r.st=stems(t);return r}
function scoreGame(g,q,txt){const thN=id=>(TAXG.th||{})[id]||"";let sc=0;const why=[],low=txt.toLowerCase();
  const hs=HINTS.filter(([h,ids])=>ids.includes(g.id)&&low.includes(h.toLowerCase()));
  if(hs.length){sc+=12*hs.length;why.push(["ok","Створена саме для запиту «"+hs[0][0]+"»"])}
  const ints=INTENTS.filter(([re,ids])=>ids.includes(g.id)&&re.test(low));if(ints.length)sc+=6*ints.length;
  const F=[[2,tok(g.n)],[1.5,tok([g.s,(g.when||[]).join(" "),(g.comp||[]).join(" ")].join(" "))]];
  let words=0;q.st.filter(x=>x.length>=5).forEach(st=>{let best=0;F.forEach(([w,ws])=>{if(w>best&&ws.some(x=>x.startsWith(st)))best=w});if(best){sc+=best;words++}});
  const thHit=(g.th||[]).filter(t=>q.th.has(t));if(thHit.length)sc+=1;
  if(!hs.length&&(ints.length||words)&&thHit.length)why.push(["ok","Тема: "+thHit.map(thN).filter(Boolean).join(", ")]);
  if(!hs.length&&!ints.length&&words<2)return null;   /* лише збіг теми без змісту не рахуємо */
  if(q.ppl&&(g.pmin||g.pmax)){const lo=g.pmin||1,hi=g.pmax||Infinity;
    if(q.ppl>hi){sc-=1;why.push(["unk",`Розрахована до ${hi} учасників, тож для ${q.ppl} можна провести в кількох групах`])}
    else if(q.ppl<lo){sc-=4;why.push(["bad",`Розрахована на групу від ${lo} учасників`])}
    else why.push(["ok",`Ваші ${q.ppl} учасників вміщаються`])}
  if(q.fmt&&(g.fmt||[]).length){if(g.fmt.includes(q.fmt))why.push(["ok",q.fmt==="online"?"Можна онлайн":"Можна офлайн"]);else{sc-=5;why.push(["bad",q.fmt==="online"?"Проводиться лише офлайн":"Проводиться лише онлайн"])}}
  if(q.dur&&(g.dmin||g.dmax)){const lo=g.dmin||g.dmax;if(lo>q.dur){sc-=2;why.push(["unk",`Потрібно щонайменше ${lo<60?lo+" хв":hrsG(lo)+" год"}`])}}
  return{g,sc,why}}
const WIc={ok:"✓",unk:"?",bad:"✕"};
function askRow(r){const g=r.g,h=hsh(g.id),fav=favGet().includes(g.id),meta=[durText(g),pplText(g),fmtText(g)].filter(Boolean).map(esc).join(" · ");
  const pic=okImg(g.img)?`<span class="apic">${FR(IMG+g.img)}</span>`:`<span class="apic grad ${GR[h%3]}"><img class="ch" src="assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy"></span>`;
  return`<article class="arow"><a href="igroteka/#g-${encodeURIComponent(g.id)}" tabindex="-1" aria-hidden="true">${pic}</a><div class="abd"><b><a href="igroteka/#g-${encodeURIComponent(g.id)}">${esc(g.n)}</a></b><p>${esc(shortOf(g))}</p>
    ${r.why.length?`<ul class="awhy">${r.why.map(([k,t])=>`<li class="w-${k}"><span aria-hidden="true">${WIc[k]}</span>${esc(t)}</li>`).join("")}</ul>`:""}${meta?`<span class="fmeta">${meta}</span>`:""}</div>
    <div class="aact"><a class="btn" href="igroteka/#g-${encodeURIComponent(g.id)}">Детальніше</a><button type="button" class="btn ghost" data-afav="${esc(g.id)}" aria-pressed="${fav}">${fav?"✓ В анкеті":"+ До анкети"}</button></div></article>`}
function runAsk(){const t=$("askt").value.trim(),res=$("askres");
  if(t.length<3){$("asknote").textContent="Опишіть подію хоча б кількома словами.";$("askt").focus();return}
  if(!ALLG.length){res.innerHTML=`<p class="alead">Каталог ще завантажується. Спробуйте за кілька секунд або заповніть анкету нижче.</p>`;return}
  const q=parseAsk(t),all=ALLG.map(g=>scoreGame(g,q,t)).filter(r=>r&&r.sc>0).sort((a,b)=>b.sc-a.sc||(a.g.o??999)-(b.g.o??999));
  const top=all.length?all[0].sc:0,good=all.filter(r=>r.sc>=Math.max(4,top*.45)),main=good.slice(0,3),more=good.slice(3,6);
  const tags=[q.ppl?`${q.ppl} учасників`:"",q.fmt==="online"?"онлайн":q.fmt==="offline"?"офлайн":"",q.dur?(q.dur<60?q.dur+" хв":hrsG(q.dur)+" год"):""].filter(Boolean);
  res.innerHTML=main.length?`<p class="alead">${main.length===1?"Під цей запит найкраще підходить":"Під цей запит найкраще підходять"}:</p>${tags.length?`<div class="atags"><span class="atl">Враховано:</span>${tags.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:""}
      <div class="alist">${main.map(askRow).join("")}</div>
      ${more.length?`<button type="button" class="linkbtn amore" id="amore">Ще ${more.length} ${more.length===1?"варіант":"варіанти"}</button><div class="alist" id="amorel" hidden>${more.map(askRow).join("")}</div>`:""}
      <p class="afoot">Додайте ігри до анкети нижче або надішліть запит без вибору, і я запропоную формат сама.</p>`
    :`<p class="alead">Точного збігу в каталозі не знайшлося. Спробуйте описати інакше, оберіть підказку або надішліть анкету нижче: я запропоную формат під ваш запит.</p>`;
  $("asknote").textContent="";const mb=$("amore");if(mb)mb.onclick=()=>{$("amorel").hidden=false;mb.remove()};
  res.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})}
function afGames(){const ids=favGet().filter(id=>ALLG.some(g=>g.id===id)),box=$("afgames");
  box.innerHTML=ids.length?`<div class="afchips">${ids.map(id=>{const g=ALLG.find(x=>x.id===id);return`<span class="afchip">${esc(g.n)}<button type="button" data-afrm="${esc(id)}" aria-label="Прибрати ${esc(g.n)}">×</button></span>`}).join("")}</div>`
    :`<p class="afnone">Поки нічого. Можна залишити запит і без вибору гри.</p>`}
function askReady(hs){if(Array.isArray(hs)&&hs.length)HINTS=hs.filter(h=>h&&h.t).map(h=>[h.t,h.g||[]]);drawHints();afGames()}
/* голос */
/* голос: диктування через браузер (Chrome, Edge, Safari) */
function setupMic(btn,ta,note,idle){if(!SR||!btn)return()=>{};btn.hidden=false;if(note)note.textContent=idle;let rec=null,on=false;
  btn.addEventListener("click",()=>{if(on){rec&&rec.stop();return}
    rec=new SR();rec.lang="uk-UA";rec.interimResults=true;rec.continuous=true;const base=ta.value.trim();let fin="";
    rec.onresult=e=>{let tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];x.isFinal?fin+=x[0].transcript+" ":tmp+=x[0].transcript}ta.value=(base?base+" ":"")+fin+tmp};
    rec.onstart=()=>{on=true;btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","Зупинити диктування");if(note)note.textContent="Слухаю… Говоріть, а потім натисніть мікрофон ще раз."};
    rec.onend=()=>{on=false;btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Надиктувати голосом");if(note)note.textContent=ta.value.trim()?"Перевірте текст і, якщо треба, поправте.":idle};
    rec.onerror=e=>{if(note)note.textContent=e.error==="not-allowed"||e.error==="service-not-allowed"?"Браузер не дав доступу до мікрофона. Дозвольте його в налаштуваннях сайту або напишіть текстом.":"Не вдалося розпізнати голос. Спробуйте ще раз або напишіть текстом."};
    try{rec.start()}catch(e){}});
  return()=>{if(on&&rec)rec.stop()}}
function drawHints(){const ok=HINTS.filter(([h,ids])=>h&&(!ALLG.length||ids.some(id=>ALLG.some(g=>g.id===id))));
  $("askhints").innerHTML=ok.map(([h],i)=>`<button type="button" class="ahint${i>=8?" xh":""}" data-hint="${esc(h)}"${i>=8?" hidden":""}>${esc(h)}</button>`).join("")+(ok.length>8?`<button type="button" class="ahint amorehints" id="morehints">Ще підказки</button>`:"");
  const m=$("morehints");if(m)m.onclick=()=>{document.querySelectorAll(".ahint.xh").forEach(b=>b.hidden=false);m.remove()}}
drawHints();
setupMic($("mic"),$("askt"),$("asknote"),"Мікрофон вмикає диктування голосом.");
$("askbtn").addEventListener("click",runAsk);
$("askt").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.metaKey||e.ctrlKey))runAsk()});
/* анкета */
const isMailG=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),isTelG=v=>/^\+?[\d\s()\-]{9,20}$/.test(v);
let AF_T=Date.now();
$("askf").addEventListener("focusin",()=>{if(!AF_T)AF_T=Date.now()},{once:true});
$("askf").addEventListener("input",e=>{if(e.target.hasAttribute("aria-invalid")){e.target.removeAttribute("aria-invalid");$("afmsg").textContent=""}});
async function sendLead(f,msg,done,extra){const E=f.elements,btn=f.querySelector("[type=submit]");
  const v=k=>(E[k].value||"").trim(),bad=[];
  if(v("name").length<2)bad.push("name");
  const em=v("email"),ph=v("phone");
  if(em&&!isMailG(em))bad.push("email");if(ph&&!isTelG(ph))bad.push("phone");if(!em&&!ph)bad.push("email");
  if(!E.consent.checked)bad.push("consent");
  f.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));bad.forEach(k=>E[k].setAttribute("aria-invalid","true"));
  if(bad.length){msg.textContent=({name:"Вкажіть, будь ласка, ім’я.",email:em?"Перевірте email.":"Вкажіть email або телефон, щоб я могла відповісти.",phone:"Перевірте номер телефону.",consent:"Позначте згоду на обробку даних."})[bad[0]];E[bad[0]].focus();return}
  const x=extra();if(x.err){msg.textContent=x.err;x.el&&(x.el.setAttribute("aria-invalid","true"),x.el.focus());return}
  if(RQ_API.includes("__no_server__")){done("Це тестова версія сайту, тому лист не надіслано. На learnlab.digital запит прийде на пошту й в адмінку.");return}
  btn.disabled=true;msg.textContent="Надсилаю…";
  try{const r=await fetch(RQ_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:v("name"),org:v("org"),email:em,phone:ph,contact:em||ph,ppl:v("ppl"),date:v("date"),note:E.note?v("note"):"",website:E.website.value,consent:true,...x.data})});
    const j=await r.json().catch(()=>({}));
    if(j.ok){f.reset();done("Я відповім на вказаний контакт і запропоную формат.");return}
    if(j.error==="fields"&&j.fields){j.fields.forEach(k=>E[k]&&E[k].setAttribute("aria-invalid","true"));msg.textContent="Перевірте позначені поля."}
    else msg.textContent=({rate:"Забагато запитів поспіль. Спробуйте пізніше або напишіть на пошту.",too_fast:"Зачекайте кілька секунд і надішліть ще раз."})[j.error]||"Не вдалося надіслати. Спробуйте ще раз або напишіть на пошту."}
  catch(er){msg.textContent="Немає з’єднання. Спробуйте ще раз або напишіть на пошту."}
  finally{btn.disabled=false}}
$("askf").addEventListener("submit",e=>{e.preventDefault();const f=e.target;
  sendLead(f,$("afmsg"),t=>{f.hidden=true;$("afok").hidden=false;$("afokp").textContent=t;$("afok").setAttribute("tabindex","-1");$("afok").focus()},()=>{
    const games=favGet().filter(id=>ALLG.some(g=>g.id===id)),ask=$("askt").value.trim();
    if(!games.length&&!ask&&!f.elements.note.value.trim())return{err:"Опишіть запит у полі вище або в коментарі.",el:f.elements.note};
    return{data:{goal:ask,games,t:Date.now()-AF_T}}})});
/* «Обговорити» в послугах: коротка анкета у вікні */
let SD_T=0,SD_SVC="";
const stopSdMic=setupMic($("sdmic"),$("sdt"),$("sdnote"),"Натисніть мікрофон і розкажіть голосом або напишіть текстом.");
function openSd(svc){SD_SVC=svc||"";const d=$("sd"),f=$("sdf");$("sdh").textContent=SD_SVC||"Ваш запит";f.hidden=false;$("sdok").hidden=true;$("sdmsg").textContent="";
  f.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));SD_T=Date.now();d.showModal();setTimeout(()=>$("sdt").focus(),30)}
$("sdf").addEventListener("input",e=>{if(e.target.hasAttribute("aria-invalid")){e.target.removeAttribute("aria-invalid");$("sdmsg").textContent=""}});
$("sdf").addEventListener("submit",e=>{e.preventDefault();stopSdMic();const f=e.target;
  sendLead(f,$("sdmsg"),t=>{f.hidden=true;$("sdok").hidden=false;$("sdokp").textContent=t},()=>{const g=$("sdt").value.trim();
    if(g.length<3)return{err:"Опишіть запит текстом або голосом.",el:$("sdt")};return{data:{goal:g,svc:SD_SVC,games:[],t:Date.now()-SD_T}}})});
$("sd").addEventListener("close",stopSdMic);
$("sd").addEventListener("click",e=>{if(e.target.id==="sd"||e.target.closest("[data-sdx]"))$("sd").close()});
$("afagain").addEventListener("click",()=>{$("afok").hidden=true;$("askf").hidden=false;AF_T=Date.now();afGames()});
document.addEventListener("click",e=>{
  const sv=e.target.closest("[data-svc]");if(sv){openSd(sv.dataset.svc);return}
  const hf=e.target.closest("[data-hfav]");if(hf){e.preventDefault();const id=hf.dataset.hfav,f=favGet(),i=f.indexOf(id);i>=0?f.splice(i,1):f.push(id);favSet(f);const on=i<0;
    document.querySelectorAll(`[data-hfav="${CSS.escape(id)}"],[data-afav="${CSS.escape(id)}"]`).forEach(b=>{b.setAttribute("aria-pressed",on);if(b.dataset.afav)b.textContent=on?"✓ В анкеті":"+ До анкети";else b.setAttribute("aria-label",(on?"Прибрати з добірки: ":"Додати в добірку: ")+b.dataset.n)});afGames();toast(on?"Додано в добірку":"Прибрано з добірки");return}
  const h=e.target.closest("[data-hint]");if(h){const ta=$("askt"),t=h.dataset.hint;const cur=ta.value.trim(),isHint=!cur||HINTS.some(([x])=>x===cur);if(isHint){ta.value=t;document.querySelectorAll(".ahint.on").forEach(b=>b.classList.remove("on"))}else if(!cur.toLowerCase().includes(t.toLowerCase()))ta.value=cur.replace(/[.,;]?$/,". ")+t;h.classList.add("on");runAsk();return}
  const a=e.target.closest("[data-afav]");if(a){const id=a.dataset.afav,f=favGet(),i=f.indexOf(id);i>=0?f.splice(i,1):f.push(id);favSet(f);const on=i<0;
    document.querySelectorAll(`[data-afav="${CSS.escape(id)}"]`).forEach(b=>{b.setAttribute("aria-pressed",on);b.textContent=on?"✓ В анкеті":"+ До анкети"});afGames();toast(on?"Додано до анкети й обраного":"Прибрано з анкети");return}
  const rm=e.target.closest("[data-afrm]");if(rm){const id=rm.dataset.afrm;favSet(favGet().filter(x=>x!==id));afGames();document.querySelectorAll(`[data-afav="${CSS.escape(id)}"]`).forEach(b=>{b.setAttribute("aria-pressed","false");b.textContent="+ До анкети"});return}
});
window.addEventListener("storage",e=>{if(e.key==="ll-fav")afGames()});

$("bioBtn").addEventListener("click",()=>{const m=$("bioMore"),open=m.hidden;m.hidden=!open;$("bioBtn").textContent=open?"Згорнути":"Розгорнути";$("bioBtn").setAttribute("aria-expanded",String(open))});
document.addEventListener("click",e=>{const m=e.target.closest(".rmore");if(m){const q=m.previousElementSibling,open=q.classList.toggle("cut");m.textContent=open?"Читати повністю":"Згорнути";return}
  const b=e.target.closest(".copy");if(!b)return;navigator.clipboard.writeText(b.dataset.c).then(()=>toast("Скопійовано"),()=>toast("Не вдалося скопіювати"))});
}
