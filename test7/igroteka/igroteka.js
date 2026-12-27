/* Ігротека GamEduHacking · каталог продуктів (оновлення 7)
   Дані: спільне сховище ../api/api.php (редагується в адмінці, розділ «Каталог»)
   Попередній перегляд з адмінки: ?preview — бере незбережену картку з localStorage цього браузера */
{
const API="../api/state.json",IMG="https://learnlab.digital/api/",MAIL="ksenia.yemshyna@gmail.com,info@learnlab.digital";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||""));
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const okPdf=p=>/^uploads\/[a-f0-9]{16}\.pdf$/.test(String(p||""));
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const CH=["dice","rubik","sparkles","rings","rook","controller","chain","orbit","torus","cube","star-orbit","hand"],GR=["g-teal","g-mix","g-or"];
const TYPES={game:"Ігри",deck:"Колоди",solution:"Готові рішення",workshop:"Воркшопи"},TYPE1={game:"Гра",deck:"Колода",solution:"Готове рішення",workshop:"Воркшоп"};
const FMT={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид"};
const PPL=[["s","До 12",1,12],["m","12–30",12,30],["l","30–60",30,60],["xl","Понад 60",60,1e6]];
const DUR=[["s","До 1,5 год",0,90],["m","2–3 год",91,180],["l","3–5 год",181,300],["xl","Пів дня і більше",301,1e6]];
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c};
const md=t=>window.LLmd?LLmd.render(String(t||""),IMG):String(t||"").split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join("");
const vt=fn=>document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches?document.startViewTransition(fn):fn();
const ICO={
  dur:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  ppl:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/></svg>',
  fmt:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>'};
let TAX={th:{},ag:{},use:{},flag:{}},REV=[],ALL=[],lbList=[],lbI=0,listY=0,first=true,jumpCat=false,PREVIEW=null;
const F0={q:"",type:"",th:"",fmt:"",ag:"",ppl:"",dur:""};
let F={...F0};
try{const s=JSON.parse(sessionStorage.getItem("igr-f")||"null");if(s&&typeof s==="object")F={...F0,...s}}catch(e){}
const keep=()=>{try{sessionStorage.setItem("igr-f",JSON.stringify(F))}catch(e){}};
const thName=t=>TAX.th[t]||"",agName=t=>TAX.ag[t]||"";

/* ---------- формати чисел ---------- */
const hrs=m=>{const h=m/60;return (Number.isInteger(h)?h:h.toFixed(1).replace(".",","))};
function durText(g){if(g.dur)return g.dur;if(!g.dmin&&!g.dmax)return "";const a=g.dmin||g.dmax,b=g.dmax||g.dmin;
  const f=m=>m<60?`${m} хв`:`${hrs(m)} год`;return a===b?f(a):(a<60&&b>=60?`${f(a)} – ${f(b)}`:(a<60?`${a}–${b} хв`:`${hrs(a)}–${hrs(b)} год`))}
function pplText(g){if(g.ppl)return g.ppl;const a=g.pmin,b=g.pmax;if(!a&&!b)return "";if(a&&b)return a===b?`${a} учасників`:`${a}–${b} учасників`;return a?`від ${a} учасників`:`до ${b} учасників`}
const fmtText=g=>(g.fmt||[]).map(f=>FMT[f]).join(" / ");
const shortOf=g=>g.s||String(g.d||"").replace(/[#*>]/g,"").split(/(?<=[.!?])\s/)[0]||"";
/* діапазон гри перетинається з діапазоном фільтра; невказані дані не вважаються збігом */
const pplOk=(g,b)=>{if(!g.pmin&&!g.pmax)return false;const lo=g.pmin||1,hi=g.pmax||1e6;return lo<=b[3]&&hi>=b[2]};
const durOk=(g,b)=>{if(!g.dmin&&!g.dmax)return false;const lo=g.dmin||g.dmax,hi=g.dmax||g.dmin;return lo<=b[3]&&hi>=b[2]};
function flagsOf(g){const o=[];if(g.st==="dev")o.push(["dev","у розробці"]);(g.flags||[]).forEach(f=>{if(TAX.flag&&TAX.flag[f])o.push([f,TAX.flag[f]])});return o}

function vidEmbed(u){if(!okUrl(u))return "";let m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if(m)return`https://www.youtube-nocookie.com/embed/${m[1]}`;m=u.match(/vimeo\.com\/(\d+)/);if(m)return`https://player.vimeo.com/video/${m[1]}`;return ""}
function cover(g,eager){const h=hsh(g.id);return okImg(g.img)?`<img src="${IMG+g.img}" alt="" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`:`<img class="ch" src="../assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy">`}
function revCard(r){return`<figure class="rev hud"><blockquote>${esc(r.text).replace(/\n+/g,"<br>")}</blockquote><figcaption>${okImg(r.img)?`<img src="${IMG+r.img}" alt="" loading="lazy">`:`<span class="ava">${esc((r.name||"?").trim().slice(0,1))}</span>`}<span><b>${esc(r.name||"Учасник події")}</b>${r.role||r.ev?`<small>${esc([r.role,r.ev].filter(Boolean).join(" · "))}</small>`:""}</span></figcaption></figure>`}

/* ---------- картка каталогу ---------- */
function card(g,i){const h=hsh(g.id),meta=[[ICO.dur,durText(g)],[ICO.ppl,pplText(g)],[ICO.fmt,fmtText(g)]].filter(x=>x[1]);
  return`<a class="gcard hud" style="--i:${i||0}" href="#g-${encodeURIComponent(g.id)}" aria-label="${esc(g.n)}">
  <div class="gpic${okImg(g.img)?"":" grad "+GR[h%3]}">${cover(g)}<span class="flags">${flagsOf(g).map(([k,l])=>`<span class="fl fl-${k}">${esc(l)}</span>`).join("")}</span>${okUrl(g.video)||okUrl(g.vpres)?`<span class="vid">▶ відео</span>`:""}</div>
  <div class="gbd"><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><b>${esc(g.n)}</b><p>${esc(shortOf(g))}</p>
  ${(g.th||[]).filter(thName).length?`<div class="gth">${g.th.filter(thName).slice(0,2).map(t=>`<span>${esc(thName(t))}</span>`).join("")}</div>`:""}
  ${meta.length?`<div class="gmeta">${meta.map(([i,t])=>`<span>${i}${esc(t)}</span>`).join("")}</div>`:""}</div></a>`}

/* ---------- фільтри ---------- */
function match(g,skip){
  if(skip!=="type"&&F.type&&g.type!==F.type)return false;
  if(skip!=="th"&&F.th&&!(g.th||[]).includes(F.th))return false;
  if(skip!=="fmt"&&F.fmt&&!(g.fmt||[]).includes(F.fmt))return false;
  if(skip!=="ag"&&F.ag&&!(g.ag||[]).includes(F.ag))return false;
  if(skip!=="ppl"&&F.ppl){const b=PPL.find(x=>x[0]===F.ppl);if(b&&!pplOk(g,b))return false}
  if(skip!=="dur"&&F.dur){const b=DUR.find(x=>x[0]===F.dur);if(b&&!durOk(g,b))return false}
  if(F.q){const s=[g.n,g.k,g.s,g.d,g.goal,g.feat,...(g.when||[]),...(g.comp||[]),...(g.aud||[]),...(g.lr||[]),...(g.th||[]).map(thName),...(g.ag||[]).map(agName)].join(" ").toLowerCase();
    if(!F.q.toLowerCase().split(/[\s,]+/).filter(w=>w.length>1).every(w=>s.includes(w.length>5?w.slice(0,-2):w.length>4?w.slice(0,-1):w)))return false}
  return true}
const cnt=(skip,fn)=>ALL.filter(g=>match(g,skip)&&fn(g)).length;
function chips(id,key,opts,all){const cur=F[key];
  $(id).innerHTML=(all?`<button type="button" class="chip${cur?"":" on"}" data-f="${key}" data-v="" aria-pressed="${!cur}">${all} <i>${cnt(key,()=>true)}</i></button>`:"")+
    opts.map(([v,l,fn])=>{const n=cnt(key,fn),on=cur===v;return`<button type="button" class="chip${on?" on":""}" data-f="${key}" data-v="${esc(v)}" aria-pressed="${on}"${!n&&!on?" disabled":""}>${esc(l)} <i>${n}</i></button>`}).join("")}
function renderFilters(){
  const types=Object.keys(TYPES).filter(t=>ALL.some(g=>g.type===t));
  $("fType").innerHTML=`<option value="">Усі типи</option>`+types.map(t=>{const n=cnt("type",g=>g.type===t);return`<option value="${t}"${F.type===t?" selected":""}${!n&&F.type!==t?" disabled":""}>${TYPES[t]} (${n})</option>`}).join("");
  chips("fTh","th",Object.keys(TAX.th).filter(t=>ALL.some(g=>(g.th||[]).includes(t))).map(t=>[t,thName(t),g=>(g.th||[]).includes(t)]),"Усі");
  chips("fPpl","ppl",PPL.map(b=>[b[0],b[1],g=>pplOk(g,b)]));
  chips("fDur","dur",DUR.map(b=>[b[0],b[1],g=>durOk(g,b)]));
  chips("fFmt","fmt",Object.keys(FMT).filter(f=>ALL.some(g=>(g.fmt||[]).includes(f))).map(f=>[f,FMT[f],g=>(g.fmt||[]).includes(f)]));
  chips("fAg","ag",Object.keys(TAX.ag).filter(t=>ALL.some(g=>(g.ag||[]).includes(t))).map(t=>[t,agName(t),g=>(g.ag||[]).includes(t)]));
  const extra=["ppl","dur","fmt","ag"].filter(k=>F[k]).length;
  $("moren").textContent=extra?` · ${extra}`:"";
  if(extra&&$("fx").hidden){$("fx").hidden=false;$("more").setAttribute("aria-expanded","true")}
  /* активні фільтри */
  const lab={type:v=>TYPES[v],th:thName,fmt:v=>FMT[v],ag:agName,ppl:v=>"Учасників: "+(PPL.find(b=>b[0]===v)||[])[1],dur:v=>"Тривалість: "+(DUR.find(b=>b[0]===v)||[])[1],q:v=>`«${v}»`};
  const act=Object.keys(lab).filter(k=>F[k]);
  $("active").innerHTML=act.map(k=>`<button type="button" class="pill" data-rm="${k}" aria-label="Прибрати фільтр ${esc(lab[k](F[k]))}">${esc(lab[k](F[k]))}<span aria-hidden="true">×</span></button>`).join("");
  $("active").hidden=!act.length;$("reset").hidden=!act.length}
function renderList(anim){
  renderFilters();
  const list=ALL.filter(g=>match(g));
  const any=Object.keys(F0).some(k=>F[k]);
  $("status").innerHTML=`Знайдено <b>${list.length}</b> ${plural(list.length,"продукт","продукти","продуктів")}${any?` з ${ALL.length}`:""}`;
  let note="";
  if(F.ppl||F.dur){const k=[];if(F.ppl)k.push(g=>!g.pmin&&!g.pmax);if(F.dur)k.push(g=>!g.dmin&&!g.dmax);
    const miss=ALL.filter(g=>k.some(f=>f(g))).length;if(miss)note=`<p class="note">Ще ${miss} ${plural(miss,"продукт","продукти","продуктів")} без указаної ${F.ppl&&F.dur?"кількості учасників чи тривалості":F.ppl?"кількості учасників":"тривалості"}: уточнюйте умови в розмові.</p>`}
  const g=$("grid");g.classList.toggle("anim",!!anim);
  g.innerHTML=list.length?list.map((x,i)=>card(x,Math.min(i,8))).join(""):`<div class="empty">${ALL.length?"Нічого не знайдено. Приберіть один із фільтрів або скиньте всі.":"Ігротека наповнюється."}</div>`;
  $("note").innerHTML=note;keep()}

/* ---------- сторінка гри ---------- */
const sec=(id,title,body,cls)=>body?`<section class="gsec${cls?" "+cls:""}" id="s-${id}" aria-labelledby="h-${id}"><h2 id="h-${id}">${title}</h2>${body}</section>`:"";
const li=a=>(a||[]).filter(Boolean).length?`<ul class="ticks">${a.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
const sub=(t,b)=>b?`<div class="subb"><h3>${t}</h3>${b}</div>`:"";
function gallery(list,label,start){return list.length?`<div class="gal7"><h3>${label} <span>${list.length}</span></h3><div class="masonry">${list.map((p,i)=>`<button type="button" data-ph="${start+i}" aria-label="${esc(label)}: відкрити фото ${i+1}"><img src="${IMG+p}" alt="" loading="lazy" decoding="async"></button>`).join("")}</div></div>`:""}
function renderGame(id){const g=PREVIEW&&PREVIEW.id===id?PREVIEW:ALL.find(x=>x.id===id);
  if(!g){$("game").innerHTML=`<div class="band"><div class="wrap"><div class="empty">Такого продукту немає. <a href="#katalog">До каталогу</a></div></div></div>`;return}
  const h=hsh(g.id),flags=flagsOf(g),ths=(g.th||[]).filter(thName);
  const facts=[["Тривалість",durText(g),g.nchk&&g.nchk.includes("dur")],["Учасників",pplText(g),g.nchk&&g.nchk.includes("ppl")],["Формат",fmtText(g)]].filter(x=>x[1]);
  const real=(g.imgs||[]).filter(okImg),props=(g.props||[]).filter(okImg),promo=(g.promo||[]).filter(okImg);
  lbList=[...real.map(p=>[p,"Фото з проведення"]),...props.map(p=>[p,"Реквізит"]),...promo.map(p=>[p,"Промоілюстрація"])];
  const revs=REV.filter(r=>r.g===g.id),emb=vidEmbed(g.video),vemb=vidEmbed(g.vpres);
  const subject=encodeURIComponent("Запит: "+g.n),body=encodeURIComponent(`Вітаю! Хочу обговорити проведення «${g.n}».\n\nОрієнтовна кількість учасників:\nБажаний формат:\nОрієнтовна дата:\nМета заходу:\n`);
  const mail=`mailto:${MAIL}?subject=${subject}&body=${body}`;
  const world=[["Сюжет",g.wplot],["Легенда",g.wleg],["Сетинг",g.wset],["Ролі учасників",g.wrole],["Атмосфера",g.watmo]].filter(x=>String(x[1]||"").trim());
  const uses=(g.uses||[]).filter(u=>TAX.use&&TAX.use[u.u]);
  const auds=(g.aud||[]).length?g.aud:(g.ag||[]).map(agName).filter(Boolean);
  const presItems=[okPdf(g.pdf)?`<a class="pres" href="${IMG+g.pdf}" target="_blank" rel="noopener" download><b>PDF-презентація</b><span>Завантажити</span></a>`:"",
    okUrl(g.pres)?`<a class="pres" href="${esc(g.pres)}" target="_blank" rel="noopener"><b>Презентація</b><span>Відкрити ↗</span></a>`:"",
    vemb?`<div class="video wide"><iframe src="${vemb}" title="Відеопрезентація: ${esc(g.n)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:(okUrl(g.vpres)?`<a class="pres" href="${esc(g.vpres)}" target="_blank" rel="noopener"><b>Відеопрезентація</b><span>Дивитися ↗</span></a>`:"")].join("");
  const S=[
    sec("when","Коли варто обрати цю гру",(g.when||[]).filter(Boolean).length?`<ul class="whens">${g.when.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""),
    sec("about","Про гру",[g.d?(String(g.d).length>900?`<div class="txt clamp" id="dtxt">${md(g.d)}</div><button type="button" class="linkbtn more7" data-more="dtxt" aria-expanded="false">Читати повністю</button>`:`<div class="txt">${md(g.d)}</div>`):"",g.goal?`<div class="goalbox"><b>Мета</b>${md(g.goal)}</div>`:"",sub("Особливості",g.feat?`<div class="txt">${md(g.feat)}</div>`:"")].join("")),
    sec("world","Ігровий світ",world.length?`<div class="world">${world.map(([t,x])=>`<div><h3>${t}</h3><div class="txt">${md(x)}</div></div>`).join("")}</div>`:"","dark"),
    sec("out","Що отримають учасники",[sub("Компетентності, які розвиває",(g.comp||[]).length?`<div class="tagl">${g.comp.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""),sub("Навчальні результати",li(g.lr)),sub("Практичні результати",li(g.pr))].join("")),
    sec("how","Як відбувається гра",[sub("Основні етапи",g.stages?`<div class="txt">${md(g.stages)}</div>`:""),sub("Принципи взаємодії",g.inter?`<div class="txt">${md(g.inter)}</div>`:""),sub("Ключові механіки",g.mech?`<div class="txt">${md(g.mech)}</div>`:""),sub("Рефлексія та дебрифінг",g.debrief?`<div class="txt">${md(g.debrief)}</div>`:"")].join("")),
    sec("use","Варіанти використання",(uses.length?`<div class="uses">${uses.map(u=>`<div class="use"><b>${esc(TAX.use[u.u])}</b>${u.c?`<p>${esc(u.c)}</p>`:""}</div>`).join("")}</div>`:"")+(g.adapt?sub("Адаптація",`<div class="txt">${md(g.adapt)}</div>`):"")),
    sec("who","Для кого",auds.length?`<div class="tagl big">${auds.map(a=>`<span>${esc(a)}</span>`).join("")}</div>`:""),
    sec("live","Гра наживо",[emb?`<div class="video"><iframe src="${emb}" title="Відео: ${esc(g.n)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:(okUrl(g.video)?`<p><a class="btn ghost" href="${esc(g.video)}" target="_blank" rel="noopener">▶ Дивитися відео</a></p>`:""),
      gallery(real,"Фото з проведення",0),gallery(props,"Реквізит",real.length),gallery(promo,"Промоілюстрації",real.length+props.length),
      revs.length?`<div class="subb"><h3>Відгуки</h3><div class="revs">${revs.map(revCard).join("")}</div></div>`:""].join("")),
    sec("pres","Презентація гри",presItems?`<div class="presg">${presItems}</div>`:""),
  ];
  const org=[["Тривалість",durText(g)],["Кількість учасників",pplText(g)],["Формат",fmtText(g)],["Масштабування",g.scale?"Можна провести для великої групи":""],["Кастомізація",g.custom?"Можна адаптувати під запит":""],
    ["Умови проведення",g.cond],["Авторство",g.author],["Моя роль",g.role],["Права й доступність",g.rights]].filter(x=>String(x[1]||"").trim());
  const toc=[["when","Коли обрати"],["about","Про гру"],["world","Ігровий світ"],["out","Результати"],["how","Як відбувається"],["use","Використання"],["who","Для кого"],["live","Наживо"],["pres","Презентація"],["org","Умови"]].filter(([k],i)=>k==="org"?org.length:S[i]);
  const rel=ALL.filter(x=>x.id!==g.id&&(x.th||[]).some(c=>(g.th||[]).includes(c))).concat(ALL.filter(x=>x.id!==g.id)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
  $("game").innerHTML=`${g.demo?`<div class="prevbar">${esc(g.demo)}</div>`:""}${PREVIEW&&PREVIEW.id===id?`<div class="prevbar">Попередній перегляд: зміни ще не збережені. Закрийте вкладку, щоб повернутися до адмінки.</div>`:""}
  <header class="ghead grad ${GR[h%3]}"><svg class="circuit t"><use href="#circ"/></svg><div class="wrap">
    <div><div class="crumbs"><a href="#katalog">Ігротека</a><span>/</span><span>${esc(TYPES[g.type]||"Продукти")}</span></div>
      <div class="lab">${esc(g.k||TYPE1[g.type]||"")}${flags.length?` · ${flags.map(f=>esc(f[1])).join(" · ")}`:""}</div>
      <h1 class="neon">${esc(g.n)}</h1>${shortOf(g)?`<p class="lead2">${esc(shortOf(g))}</p>`:""}
      ${facts.length?`<dl class="hfacts">${facts.map(([t,v,c])=>`<div><dt>${t}</dt><dd>${esc(v)}${c?` <small>уточнюється</small>`:""}</dd></div>`).join("")}</dl>`:""}
      ${ths.length?`<div class="chips hth">${ths.map(t=>`<a class="chip" href="#katalog" data-goth="${t}">${esc(thName(t))}</a>`).join("")}</div>`:""}
      <div class="btns"><a class="btn" href="${mail}">Обговорити проведення</a>${okUrl(g.link)?`<a class="btn ghost" href="${esc(g.link)}" target="_blank" rel="noopener">Детальніше ↗</a>`:""}</div></div>
    <div class="gimg${okImg(g.img)?"":" noimg"}">${cover(g,true)}</div></div></header>
  ${toc.length>2?`<nav class="gtoc" aria-label="Розділи сторінки"><div class="wrap">${toc.map(([k,t])=>`<a href="#s-${k}" data-toc="${k}">${t}</a>`).join("")}</div></nav>`:""}
  <div class="band gband"><div class="wrap"><div class="gbody7">
    <div class="gmain">${S.join("")||`<p class="empty">Детальний опис з’явиться згодом. Напишіть, щоб дізнатися більше.</p>`}</div>
    <aside class="gside">${org.length?`<section class="facts2 hud" id="s-org" aria-labelledby="h-org"><h2 id="h-org">Організаційні умови</h2><dl>${org.map(([t,v])=>`<div><dt>${t}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`:"<section class=\"facts2 hud\">"}
      <a class="btn" href="${mail}">Обговорити проведення</a>${(g.f||[]).length?`<a class="btn ghost" href="https://nekorporatyv.learnlab.digital/#g-${encodeURIComponent(g.id)}">Як командна подія ↗</a>`:""}</section></aside>
  </div>
  ${rel.length?`<div class="related"><div class="lab">Схожі продукти</div><div class="ggrid" style="margin-top:14px">${rel.map(x=>card(x)).join("")}</div></div>`:""}
  <p style="margin-top:30px"><a class="btn ghost" href="#katalog">← До каталогу</a></p></div></div>`}

/* ---------- маршрут ---------- */
function route(){const h=decodeURIComponent(location.hash.slice(1)),isG=h.startsWith("g-");
  const wasG=document.querySelector('[data-view="game"]').classList.contains("on");
  if(isG&&!wasG)listY=scrollY;
  const go=()=>{document.querySelector('[data-view="list"]').classList.toggle("on",!isG);document.querySelector('[data-view="game"]').classList.toggle("on",isG);
    if(isG){renderGame(h.slice(2));window.scrollTo(0,0);const g=ALL.find(x=>x.id===h.slice(2))||PREVIEW;document.title=(g&&g.id===h.slice(2)?g.n:"Ігротека")+" · Ігротека GamEduHacking"}
    else{renderList();document.title="Ігротека GamEduHacking · learnlab.digital";
      if(wasG&&h==="katalog"&&listY&&!jumpCat)window.scrollTo(0,listY);else if(h==="katalog")$("katalog").scrollIntoView();jumpCat=false}};
  first?go():vt(go);first=false}
window.addEventListener("hashchange",route);

const refilter=()=>renderList(true);
document.addEventListener("click",e=>{const mo=e.target.closest("[data-more]");if(mo){const x=$(mo.dataset.more),open=x.classList.toggle("open");mo.setAttribute("aria-expanded",open);mo.textContent=open?"Згорнути":"Читати повністю";if(!open)x.scrollIntoView({block:"nearest"});return}
  const t=e.target.closest("[data-f],[data-rm],[data-goth],[data-ph],[data-lb],[data-lbx],#reset,#more");if(!t)return;
  if(t.id==="reset"){F={...F0};$("q").value="";refilter();return}
  if(t.id==="more"){const o=$("fx").hidden;$("fx").hidden=!o;t.setAttribute("aria-expanded",o);return}
  if(t.dataset.f){const k=t.dataset.f,v=t.dataset.v;F[k]=F[k]===v?"":v;refilter();return}
  if(t.dataset.rm){F[t.dataset.rm]="";if(t.dataset.rm==="q")$("q").value="";refilter();return}
  if(t.dataset.goth!==undefined){F={...F0,th:t.dataset.goth};$("q").value="";jumpCat=true;keep();return}
  if(t.dataset.ph!==undefined){lbI=+t.dataset.ph;showLb();$("lb").showModal();return}
  if(t.dataset.lb){lbI=(lbI+ +t.dataset.lb+lbList.length)%lbList.length;showLb();return}
  if(t.hasAttribute("data-lbx"))$("lb").close()});
function showLb(){const [p,cap]=lbList[lbI];$("lbimg").src=IMG+p;$("lbn").textContent=`${cap} · ${lbI+1} з ${lbList.length}`;document.querySelectorAll("[data-lb]").forEach(b=>b.hidden=lbList.length<2)}
$("lb").addEventListener("click",e=>{if(e.target.id==="lb")$("lb").close()});
$("lb").addEventListener("keydown",e=>{if(lbList.length<2)return;if(e.key==="ArrowRight"){lbI=(lbI+1)%lbList.length;showLb()}if(e.key==="ArrowLeft"){lbI=(lbI-1+lbList.length)%lbList.length;showLb()}});
let qT;$("q").addEventListener("input",e=>{clearTimeout(qT);qT=setTimeout(()=>{F.q=e.target.value.trim();refilter()},180)});
$("fType").addEventListener("change",e=>{F.type=e.target.value;refilter()});

(async()=>{
  $("q").value=F.q;
  for(const [u,pick] of [[API,j=>{if(j&&j.ok&&j.state){if(j.state.tax)TAX=j.state.tax;REV=Object.values(j.state.reviews||{}).filter(r=>r.text&&!r.hidden).sort((a,b)=>(a.o??999)-(b.o??999))}return j&&j.ok&&j.state&&j.state.items}],
    ["../api/defaults.json",j=>{if(j&&j.tax)TAX=j.tax;return j&&j.items}]]){
    try{const r=await fetch(u,{cache:"no-store"});if(!r.ok)continue;const it=pick(await r.json());
      if(it){ALL=Object.entries(it).map(([id,g])=>({...g,id})).filter(g=>g.n&&g.type!=="case"&&!g.hidden).sort((a,b)=>(a.o??999)-(b.o??999));break}}catch(e){}}
  if(/[?&]preview\b/.test(location.search)){try{const p=JSON.parse(localStorage.getItem("ll-preview-item")||"null");if(p&&p.id){PREVIEW=p;if(!location.hash.startsWith("#g-"))history.replaceState(null,"","#g-"+encodeURIComponent(p.id))}}catch(e){}}
  route();
})();
}
