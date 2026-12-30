/* Ігротека GamEduHacking · каталог продуктів (оновлення 8: обране, порівняння, підбір, форма запиту)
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
  return`<div class="gcw" style="--i:${i||0}"><a class="gcard hud" href="#g-${encodeURIComponent(g.id)}" aria-label="${esc(g.n)}">
  <div class="gpic${okImg(g.img)?"":" grad "+GR[h%3]}">${cover(g)}<span class="flags">${flagsOf(g).map(([k,l])=>`<span class="fl fl-${k}">${esc(l)}</span>`).join("")}</span>${okUrl(g.video)||okUrl(g.vpres)?`<span class="vid">▶ відео</span>`:""}</div>
  <div class="gbd"><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><b>${esc(g.n)}</b><p>${esc(shortOf(g))}</p>
  ${(g.th||[]).filter(thName).length?`<div class="gth">${g.th.filter(thName).slice(0,2).map(t=>`<span>${esc(thName(t))}</span>`).join("")}</div>`:""}
  ${meta.length?`<div class="gmeta">${meta.map(([i,t])=>`<span>${i}${esc(t)}</span>`).join("")}</div>`:""}</div></a>${favBtn(g)}</div>`}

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
  const world=[["Легенда",g.wleg],["Сетинг",g.wset]].filter(x=>String(x[1]||"").trim());
  const uses=(g.uses||[]).filter(u=>TAX.use&&TAX.use[u.u]);
  const auds=(g.aud||[]).length?g.aud:(g.ag||[]).map(agName).filter(Boolean);
  const presItems=[okPdf(g.pdf)?`<a class="pres" href="${IMG+g.pdf}" target="_blank" rel="noopener" download><b>PDF-презентація</b><span>Завантажити</span></a>`:"",
    okUrl(g.pres)?`<a class="pres" href="${esc(g.pres)}" target="_blank" rel="noopener"><b>Презентація</b><span>Відкрити ↗</span></a>`:"",
    vemb?`<div class="video wide"><iframe src="${vemb}" title="Відеопрезентація: ${esc(g.n)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:(okUrl(g.vpres)?`<a class="pres" href="${esc(g.vpres)}" target="_blank" rel="noopener"><b>Відеопрезентація</b><span>Дивитися ↗</span></a>`:"")].join("");
  const S=[
    sec("when","Коли варто обрати цю гру",(g.when||[]).filter(Boolean).length?`<ul class="whens7">${g.when.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""),
    sec("about","Про гру",[g.d?(String(g.d).length>900?`<div class="txt clamp" id="dtxt">${md(g.d)}</div><button type="button" class="linkbtn more7" data-more="dtxt" aria-expanded="false">Читати повністю</button>`:`<div class="txt">${md(g.d)}</div>`):"",g.goal?`<div class="goalbox"><b>Мета</b>${md(g.goal)}</div>`:"",sub("Особливості",g.feat?`<div class="txt">${md(g.feat)}</div>`:"")].join("")),
    sec("world","Ігровий світ",world.length?`<div class="world">${world.map(([t,x])=>`<div><h3>${t}</h3><div class="txt">${md(x)}</div></div>`).join("")}</div>`:"","dark"),
    sec("out","Що отримають учасники",[sub("Компетентності, які розвиває",(g.comp||[]).length?`<div class="tagl">${g.comp.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""),sub("Навчальні результати",li(g.lr)),sub("Практичні результати",li(g.pr))].join("")),
    sec("use","Варіанти використання",(uses.length?`<div class="uses">${uses.map(u=>`<div class="use"><b>${esc(TAX.use[u.u])}</b>${u.c?`<p>${esc(u.c)}</p>`:""}</div>`).join("")}</div>`:"")+(g.adapt?sub("Адаптація",`<div class="txt">${md(g.adapt)}</div>`):"")),
    sec("who","Для кого",auds.length?`<div class="tagl big">${auds.map(a=>`<span>${esc(a)}</span>`).join("")}</div>`:""),
    sec("live","Гра наживо",[emb?`<div class="video"><iframe src="${emb}" title="Відео: ${esc(g.n)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:(okUrl(g.video)?`<p><a class="btn ghost" href="${esc(g.video)}" target="_blank" rel="noopener">▶ Дивитися відео</a></p>`:""),
      gallery(real,"Фото з проведення",0),gallery(props,"Реквізит",real.length),gallery(promo,"Промоілюстрації",real.length+props.length),
      revs.length?`<div class="subb"><h3>Відгуки</h3><div class="revs">${revs.map(revCard).join("")}</div></div>`:""].join("")),
    sec("pres","Презентація гри",presItems?`<div class="presg">${presItems}</div>`:""),
  ];
  const org=[["Тривалість",durText(g)],["Кількість учасників",pplText(g)],["Формат",fmtText(g)],["__th",""],["Масштабування",g.scale?"Можна провести для великої групи":""],["Кастомізація",g.custom?"Можна адаптувати під запит":""],
    ["Умови проведення",g.cond],["Авторство",g.author],["Моя роль",g.role],["Права й доступність",g.rights]].filter(x=>x[0]==="__th"?ths.length:String(x[1]||"").trim());
  const toc=[["when","Коли обрати"],["about","Про гру"],["world","Ігровий світ"],["out","Результати"],["use","Використання"],["who","Для кого"],["live","Наживо"],["pres","Презентація"],["org","Умови"]].filter(([k],i)=>k==="org"?org.length:S[i]);
  const rel=ALL.filter(x=>x.id!==g.id&&(x.th||[]).some(c=>(g.th||[]).includes(c))).concat(ALL.filter(x=>x.id!==g.id)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
  $("game").innerHTML=`${g.demo?`<div class="prevbar">${esc(g.demo)}</div>`:""}${PREVIEW&&PREVIEW.id===id?`<div class="prevbar">Попередній перегляд: зміни ще не збережені. Закрийте вкладку, щоб повернутися до адмінки.</div>`:""}
  <header class="ghead grad ${GR[h%3]}"><svg class="circuit t"><use href="#circ"/></svg><div class="wrap">
    <div><div class="crumbs"><a href="#katalog">Ігротека</a><span>/</span><span>${esc(TYPES[g.type]||"Продукти")}</span></div>
      <div class="lab">${esc(g.k||TYPE1[g.type]||"")}${flags.length?` · ${flags.map(f=>esc(f[1])).join(" · ")}`:""}</div>
      <h1 class="neon">${esc(g.n)}</h1>${shortOf(g)?`<p class="lead2">${esc(shortOf(g))}</p>`:""}
      <div class="btns"><button type="button" class="btn" data-rq="${esc(g.id)}">Обговорити проведення</button>${favBtn(g,true)}${okUrl(g.link)?`<a class="btn ghost" href="${esc(g.link)}" target="_blank" rel="noopener">Детальніше ↗</a>`:""}</div></div>
    <div class="gimg${okImg(g.img)?"":" noimg"}">${cover(g,true)}</div></div></header>
  ${toc.length>2?`<nav class="gtoc" aria-label="Розділи сторінки"><div class="wrap">${toc.map(([k,t])=>`<a href="#s-${k}" data-toc="${k}">${t}</a>`).join("")}</div></nav>`:""}
  <div class="band gband"><div class="wrap"><div class="gbody7">
    <div class="gmain">${S.join("")||`<p class="empty">Детальний опис з’явиться згодом. Напишіть, щоб дізнатися більше.</p>`}</div>
    <aside class="gside">${org.length?`<section class="facts2 hud" id="s-org" aria-labelledby="h-org"><h2 id="h-org">Організаційні умови</h2><dl>${org.map(([t,v])=>t==="__th"?`<div><dt>Тематика</dt><dd class="thdd">${ths.map(x=>`<a class="chip" href="#katalog" data-goth="${x}">${esc(thName(x))}</a>`).join("")}</dd></div>`:`<div><dt>${t}</dt><dd>${esc(v)}${(t==="Тривалість"&&(g.nchk||[]).includes("dur"))||(t==="Кількість учасників"&&(g.nchk||[]).includes("ppl"))?` <small class="chk">уточнюється</small>`:""}</dd></div>`).join("")}</dl>`:"<section class=\"facts2 hud\">"}
      <button type="button" class="btn" data-rq="${esc(g.id)}">Обговорити проведення</button>${(g.f||[]).length?`<a class="btn ghost" href="https://nekorporatyv.learnlab.digital/#g-${encodeURIComponent(g.id)}">Як командна подія ↗</a>`:""}</section></aside>
  </div>
  ${rel.length?`<div class="related"><div class="lab">Схожі продукти</div><div class="ggrid" style="margin-top:14px">${rel.map(x=>card(x)).join("")}</div></div>`:""}
  <p style="margin-top:30px"><a class="btn ghost" href="#katalog">← До каталогу</a></p></div></div>`}

/* ---------- маршрут ---------- */
const viewOf=h=>h.startsWith("g-")?"game":h==="obrane"||h.startsWith("dobirka=")?"fav":h.startsWith("porivnyaty=")?"cmp":h==="pidbir"?"pick":"list";
let VIEW="list";
function route(){const h=decodeURIComponent(location.hash.slice(1)),v=viewOf(h),was=VIEW;
  if(v!=="list"&&was==="list")listY=scrollY;
  const go=()=>{document.querySelectorAll("main>[data-view]").forEach(x=>x.classList.toggle("on",x.dataset.view===v));VIEW=v;
    if(v==="game"){renderGame(h.slice(2));window.scrollTo(0,0);const g=ALL.find(x=>x.id===h.slice(2))||PREVIEW;document.title=(g&&g.id===h.slice(2)?g.n:"Ігротека")+" · Ігротека GamEduHacking"}
    else if(v==="fav"){renderFav(h);window.scrollTo(0,0);document.title=(h==="obrane"?"Моя добірка":"Добірка ігор")+" · Ігротека GamEduHacking"}
    else if(v==="cmp"){renderCmp(h.slice(11));window.scrollTo(0,0);document.title="Порівняння ігор · Ігротека GamEduHacking"}
    else if(v==="pick"){renderPick();window.scrollTo(0,0);document.title="Підібрати гру · Ігротека GamEduHacking"}
    else{renderList();document.title="Ігротека GamEduHacking · learnlab.digital";
      if(was!=="list"&&h==="katalog"&&listY&&!jumpCat)window.scrollTo(0,listY);else if(h==="katalog")$("katalog").scrollIntoView();jumpCat=false}
    favBar()};
  first?go():vt(go);first=false}
window.addEventListener("hashchange",route);

const refilter=()=>renderList(true);
document.addEventListener("click",e=>{const tc=e.target.closest("[data-toc]");if(tc){e.preventDefault();const el=$("s-"+tc.dataset.toc);if(el){const y=el.getBoundingClientRect().top+scrollY-(document.querySelector(".gtoc")?.offsetHeight||0)-(document.getElementById("nav")?.offsetHeight||0)-12;window.scrollTo({top:y,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}return}
  const mo=e.target.closest("[data-more]");if(mo){const x=$(mo.dataset.more),open=x.classList.toggle("open");mo.setAttribute("aria-expanded",open);mo.textContent=open?"Згорнути":"Читати повністю";if(!open)x.scrollIntoView({block:"nearest"});return}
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

/* ---------- оновлення 8: обране, порівняння, підбір, запит ---------- */
const RQ_API="../api/__no_server__";
const toast8=m=>{const t=$("toast8");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)};
const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* обране: зберігається в цьому браузері, лише ідентифікатори публічних ігор */
let FAV=[];try{const v=JSON.parse(localStorage.getItem("ll-fav")||"[]");if(Array.isArray(v))FAV=v.filter(x=>typeof x==="string").slice(0,40)}catch(e){}
const favSave=()=>{try{localStorage.setItem("ll-fav",JSON.stringify(FAV))}catch(e){}};
const isFav=id=>FAV.includes(id);
const favList=()=>FAV.map(id=>ALL.find(g=>g.id===id)).filter(Boolean);
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.7-7.6-10.4A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.6 2.5c0 5.7-7.6 10.4-7.6 10.4z"/></svg>';
const favLabel=(on,n)=>`${on?"Прибрати з добірки":"Додати в добірку"}: ${n}`;
function favBtn(g,big){const on=isFav(g.id);
  return big?`<button type="button" class="btn ghost favbig" data-fav="${esc(g.id)}" aria-pressed="${on}" aria-label="${esc(favLabel(on,g.n))}">${HEART}<span>${on?"У добірці":"В обране"}</span></button>`
    :`<button type="button" class="favb" data-fav="${esc(g.id)}" aria-pressed="${on}" aria-label="${esc(favLabel(on,g.n))}" title="${on?"У добірці":"Додати в добірку"}">${HEART}</button>`}
function favBar(){const n=favList().length;document.querySelectorAll(".favn").forEach(x=>{x.textContent=n||"";x.hidden=!n});
  const p=$("favpill");if(p)p.hidden=!n||VIEW==="fav"||VIEW==="cmp"}
function toggleFav(id){const g=ALL.find(x=>x.id===id);if(!g)return;const i=FAV.indexOf(id);i>=0?FAV.splice(i,1):FAV.push(id);favSave();const on=isFav(id);
  document.querySelectorAll("[data-fav]").forEach(b=>{if(b.dataset.fav!==id)return;b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",favLabel(on,g.n));
    if(b.title)b.title=on?"У добірці":"Додати в добірку";const sp=b.querySelector("span");if(sp)sp.textContent=on?"У добірці":"В обране";
    b.classList.remove("pop");if(on&&!reduce()){void b.offsetWidth;b.classList.add("pop")}});
  favBar();toast8(on?"Додано в добірку":"Прибрано з добірки");
  if(VIEW==="fav"&&location.hash==="#obrane")renderFav("obrane")}

/* ---------- сторінка добірки ---------- */
let CMP=[];
const miniHead=(crumb,title,sub)=>`<header class="ihero grad g-teal mini8"><svg class="circuit t"><use href="#circ"/></svg><div class="wrap"><div>
  <div class="crumbs"><a href="#katalog">Ігротека</a><span>/</span><span>${crumb}</span></div><h1 class="neon">${title}</h1>${sub?`<p class="sub">${sub}</p>`:""}</div></div></header>`;
function renderFav(h){const shared=h.startsWith("dobirka=");
  const ids=shared?h.slice(8).split(",").map(x=>x.trim()).filter(Boolean).slice(0,20):FAV;
  const list=ids.map(id=>ALL.find(g=>g.id===id)).filter(Boolean).filter((g,i,a)=>a.indexOf(g)===i);
  CMP=CMP.filter(id=>list.some(g=>g.id===id));
  const idsTxt=list.map(g=>g.id).join(",");
  const tools=!list.length?"":shared
    ?`<div class="favtools"><button type="button" class="btn" data-savesh="${esc(idsTxt)}">Зберегти в мою добірку</button><button type="button" class="btn ghost" data-rq="${esc(idsTxt)}">Обговорити проведення</button>${list.length>=2&&list.length<=3?`<a class="btn ghost" href="#porivnyaty=${esc(idsTxt)}">Порівняти</a>`:""}</div>`
    :`<div class="favtools"><button type="button" class="btn" data-rq="${esc(idsTxt)}">Обговорити проведення${list.length>1?` (${list.length})`:""}</button><button type="button" class="btn ghost" id="share8">Поділитися добіркою</button>${list.length>1?`<button type="button" class="btn ghost" id="cmpgo" disabled>Порівняти</button>`:""}<button type="button" class="linkbtn" id="favclr">Очистити добірку</button></div>
      <div class="shareurl" id="shareurl" hidden><label>Посилання на добірку<input type="text" readonly id="shareinp"></label></div>
      ${list.length>1?`<p class="hint8" id="cmphint">Щоб порівняти, позначте 2 або 3 ігри.</p>`:""}`;
  $("fav").innerHTML=miniHead(shared?"Добірка":"Моя добірка",shared?"Добірка ігор":"Моя добірка",
      shared?"Цією добіркою з вами поділилися. Збережіть її собі, порівняйте ігри або одразу надішліть запит.":"Ігри, які ви позначили сердечком. Добірка зберігається в цьому браузері, реєстрація не потрібна.")+
    `<section class="band"><div class="wrap">${tools}
    ${list.length?`<div class="ggrid favgrid">${list.map((g,i)=>`<div class="favcell">${card(g,i)}${!shared&&list.length>1?`<label class="cmpck"><input type="checkbox" data-cmp="${esc(g.id)}"${CMP.includes(g.id)?" checked":""}> Порівняти</label>`:""}</div>`).join("")}</div>`
      :`<div class="empty">${shared?"За цим посиланням немає доступних ігор.":"Поки що тут порожньо. Натисніть сердечко на картці гри, і вона з’явиться тут."}<p class="emptybtns"><a class="btn" href="#katalog">До каталогу</a><a class="btn ghost" href="#pidbir">Підібрати гру</a></p></div>`}
    </div></section>`;
  cmpSync()}
function cmpSync(){const go=$("cmpgo");if(!go)return;go.disabled=CMP.length<2;go.textContent=CMP.length>=2?`Порівняти (${CMP.length})`:"Порівняти";
  document.querySelectorAll("[data-cmp]").forEach(c=>c.disabled=!c.checked&&CMP.length>=3);
  const h=$("cmphint");if(h)h.textContent=CMP.length>=3?"Можна порівняти щонайбільше 3 ігри.":CMP.length===1?"Позначте ще одну або дві гри.":"Щоб порівняти, позначте 2 або 3 ігри."}
async function shareFav(){const list=favList();if(!list.length)return;
  const url=location.origin+location.pathname+"#dobirka="+list.map(g=>encodeURIComponent(g.id)).join(",");
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:"Добірка ігор · Ігротека GamEduHacking",url});return}catch(e){if(e&&e.name==="AbortError")return}}
  const box=$("shareurl"),inp=$("shareinp");if(box){box.hidden=false;inp.value=url}
  try{await navigator.clipboard.writeText(url);toast8("Посилання скопійовано")}catch(e){if(inp){inp.focus();inp.select()}toast8("Скопіюйте посилання з поля")}}

/* ---------- порівняння ---------- */
function renderCmp(raw){const list=raw.split(",").map(x=>decodeURIComponent(x.trim())).map(id=>ALL.find(g=>g.id===id)).filter(Boolean).filter((g,i,a)=>a.indexOf(g)===i).slice(0,3);
  const head=miniHead("Порівняння","Порівняння ігор","");
  if(list.length<2){$("cmp").innerHTML=head+`<section class="band"><div class="wrap"><div class="empty">Для порівняння потрібні 2 або 3 ігри. Позначте їх у своїй добірці.<p class="emptybtns"><a class="btn" href="#obrane">Моя добірка</a></p></div></div></section>`;return}
  const na=`<span class="na">не вказано</span>`;
  const tags=a=>a&&a.length?`<div class="tagl sm">${a.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`:"";
  const ul=a=>a&&a.filter(Boolean).length?`<ul class="ticks sm">${a.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
  const chk=(g,k,t)=>t?esc(t)+((g.nchk||[]).includes(k)?` <small class="chk">уточнюється</small>`:""):"";
  const rows=[
    ["Тематика",g=>tags((g.th||[]).map(thName).filter(Boolean))],
    ["Призначення",g=>tags((g.uses||[]).map(u=>TAX.use&&TAX.use[u.u]).filter(Boolean))],
    ["Компетентності",g=>tags(g.comp)],
    ["Результати",g=>ul([...(g.lr||[]),...(g.pr||[])])],
    ["Аудиторія",g=>tags((g.aud||[]).length?g.aud:(g.ag||[]).map(agName).filter(Boolean))],
    ["Тривалість",g=>chk(g,"dur",durText(g))],
    ["Кількість учасників",g=>chk(g,"ppl",pplText(g))],
    ["Формат",g=>esc(fmtText(g))],
    ["Можливість адаптації",g=>[g.custom?`<p>Можна адаптувати під запит</p>`:"",g.scale?`<p>Можна провести для великої групи</p>`:"",g.adapt?`<div class="txt">${md(g.adapt)}</div>`:""].join("")],
    ["Сценарії застосування",g=>ul(g.when)],
  ].map(([t,f])=>[t,list.map(f)]).filter(([,c])=>c.some(Boolean));
  $("cmp").innerHTML=head+`<section class="band"><div class="wrap">
    <p class="hint8 mob">Гортайте таблицю вбік, щоб побачити всі ігри.</p>
    <div class="cmpwrap" tabindex="0" role="region" aria-label="Таблиця порівняння ігор"><table class="cmp8" style="--n:${list.length}">
    <thead><tr><th scope="col" class="c0"><span class="vh">Критерій</span></th>${list.map(g=>`<th scope="col"><a href="#g-${encodeURIComponent(g.id)}" class="cmph"><span class="cpic${okImg(g.img)?"":" grad "+GR[hsh(g.id)%3]}">${cover(g)}</span><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><b>${esc(g.n)}</b></a></th>`).join("")}</tr></thead>
    <tbody>${rows.map(([t,c])=>`<tr><th scope="row" class="c0">${t}</th>${c.map(x=>`<td>${x||na}</td>`).join("")}</tr>`).join("")}
    <tr class="acts"><th scope="row" class="c0"><span class="vh">Дії</span></th>${list.map(g=>`<td><button type="button" class="btn" data-rq="${esc(g.id)}">Обговорити</button>${favBtn(g,true)}</td>`).join("")}</tr></tbody></table></div>
    <div class="favtools after"><button type="button" class="btn" data-rq="${esc(list.map(g=>g.id).join(","))}">Обговорити всі ${list.length} ${plural(list.length,"гру","гри","ігор")}</button><a class="btn ghost" href="#obrane">← До добірки</a></div>
  </div></section>`}

/* ---------- помічник «Підібрати гру» ---------- */
const PK0={th:[],use:[],ag:[],ppl:"",dur:0,fmt:"",step:-1};
let PK={...PK0};try{const v=JSON.parse(sessionStorage.getItem("igr-pick")||"null");if(v&&typeof v==="object")PK={...PK0,...v}}catch(e){}
const pkKeep=()=>{try{sessionStorage.setItem("igr-pick",JSON.stringify(PK))}catch(e){}};
const TIMES=[[60,"До 1 год"],[90,"1,5 год"],[120,"2 год"],[180,"3 год"],[240,"4 год"],[300,"5 год"],[480,"Цілий день"]];
const PPLQ=[8,15,25,40,80];
const minTxt=m=>m<60?`${m} хв`:`${hrs(m)} год`;
const used=(k,id)=>ALL.some(g=>k==="use"?(g.uses||[]).some(u=>u.u===id):(g[k]||[]).includes(id));
const pkChip=(k,id,l)=>`<button type="button" class="chip${PK[k].includes(id)?" on":""}" data-pkt="${k}" data-v="${esc(id)}" aria-pressed="${PK[k].includes(id)}">${esc(l)}</button>`;
const pkOne=(k,v,l)=>`<button type="button" class="chip${String(PK[k])===String(v)?" on":""}" data-pkv="${k}" data-v="${esc(v)}" aria-pressed="${String(PK[k])===String(v)}">${esc(l)}</button>`;
const STEPS=[
  ["Яке завдання потрібно вирішити?","Можна обрати кілька тем і тип події. Якщо не знаєте, пропустіть крок.",()=>
    `<div class="pkg"><h3>Над чим працюємо</h3><div class="chips">${Object.entries(TAX.th||{}).filter(([id])=>used("th",id)).map(([id,l])=>pkChip("th",id,l)).join("")}</div></div>
     <div class="pkg"><h3>Що це за подія</h3><div class="chips">${Object.entries(TAX.use||{}).filter(([id])=>used("use",id)).map(([id,l])=>pkChip("use",id,l)).join("")}</div></div>`],
  ["Для кого планується подія?","Можна обрати кілька аудиторій.",()=>
    `<div class="chips">${Object.entries(TAX.ag||{}).filter(([id])=>used("ag",id)).map(([id,l])=>pkChip("ag",id,l)).join("")}<button type="button" class="chip${PK.ag.length?"":" on"}" data-pkclr="ag" aria-pressed="${!PK.ag.length}">Будь-яка аудиторія</button></div>`],
  ["Скільки буде учасників?","Вкажіть число або оберіть приблизне.",()=>
    `<label class="pknum">Кількість учасників<input type="number" id="pkn" min="1" max="5000" inputmode="numeric" value="${esc(PK.ppl)}" placeholder="наприклад, 20"></label>
     <div class="chips">${PPLQ.map(n=>pkOne("ppl",n,"≈ "+n)).join("")}${pkOne("ppl","","Ще не знаю")}</div>`],
  ["Скільки часу є на проведення?","Оберіть найближчий варіант.",()=>
    `<div class="chips">${TIMES.map(([m,l])=>pkOne("dur",m,l)).join("")}${pkOne("dur",0,"Ще не знаю")}</div>`],
  ["Який формат події?","",()=>
    `<div class="chips">${[["offline","Офлайн"],["online","Онлайн"],["hybrid","Гібрид"],["","Будь-який"]].map(([v,l])=>pkOne("fmt",v,l)).join("")}</div>`],
];
function fit(g){const why=[];let bad=0,unk=0;
  const th=PK.th.filter(t=>(g.th||[]).includes(t)),us=PK.use.filter(u=>(g.uses||[]).some(x=>x.u===u)),ag=PK.ag.filter(a=>(g.ag||[]).includes(a));
  if(th.length)why.push(["ok",`Тема: ${th.map(thName).join(", ")}`]);
  if(us.length)why.push(["ok",`Підходить як ${us.map(u=>String(TAX.use[u]||"").toLowerCase()).join(", ")}`]);
  if(ag.length)why.push(["ok",`Для кого: ${ag.map(agName).join(", ")}`]);
  const soft=th.reduce((a,t)=>a+((g.th||[]).indexOf(t)===0?4:1.5),0)+us.length*2+ag.length*1.5,wantSoft=PK.th.length+PK.use.length+PK.ag.length>0,softOk=!wantSoft||soft>0;
  if(wantSoft&&!soft)why.push(["bad","Інша тема чи аудиторія"]);
  const N=+PK.ppl;
  if(N){if(!g.pmin&&!g.pmax){unk++;why.push(["unk","Кількість учасників не вказана, уточнимо"])}
    else{const lo=g.pmin||1,hi=g.pmax||Infinity;
      if(N<lo||N>hi){bad++;why.push(["bad",N<lo?`Розрахована на групу від ${lo} учасників`:`Розрахована на групу до ${hi} учасників`])}
      else if((g.nchk||[]).includes("ppl")){unk++;why.push(["unk",`Учасників: ${pplText(g)}, уточнимо`])}
      else why.push(["ok",`Учасників: ${pplText(g)}, ваші ${N} вміщаються`])}}
  const T=+PK.dur;
  if(T){if(!g.dmin&&!g.dmax){unk++;why.push(["unk","Тривалість не вказана, уточнимо"])}
    else{const lo=g.dmin||g.dmax;
      if(lo>T){bad++;why.push(["bad",`Потрібно щонайменше ${minTxt(lo)}`])}
      else if((g.nchk||[]).includes("dur")){unk++;why.push(["unk",`Тривалість: ${durText(g)}, уточнимо`])}
      else why.push(["ok",`Тривалість: ${durText(g)}, вміщається у ваш час`])}}
  const Fm=PK.fmt;
  if(Fm){const f=g.fmt||[];
    if(!f.length){unk++;why.push(["unk","Формат не вказано, уточнимо"])}
    else if(f.includes(Fm))why.push(["ok",`Формат: ${FMT[Fm].toLowerCase()}`]);
    else if(Fm==="hybrid"&&f.includes("offline")&&f.includes("online")){unk++;why.push(["unk","Гібридний формат треба обговорити"])}
    else{bad++;why.push(["bad",Fm==="online"?"Не проводиться онлайн":Fm==="offline"?"Не проводиться офлайн":"Не проводиться в гібридному форматі"])}}
  return{g,why,bad,unk,soft,softOk}}
const pkSummary=()=>[...PK.th.map(thName),...PK.use.map(u=>TAX.use[u]),...PK.ag.map(agName),PK.ppl?`${PK.ppl} учасників`:"",PK.dur?(TIMES.find(t=>t[0]===+PK.dur)||[0,minTxt(+PK.dur)])[1]:"",PK.fmt?FMT[PK.fmt]:""].filter(Boolean);
const WI={ok:"✓",unk:"?",bad:"✕"};
function resCard(r){const g=r.g,meta=[[ICO.dur,durText(g)],[ICO.ppl,pplText(g)],[ICO.fmt,fmtText(g)]].filter(x=>x[1]);
  return`<article class="rcard hud"><a class="rpic${okImg(g.img)?"":" grad "+GR[hsh(g.id)%3]}" href="#g-${encodeURIComponent(g.id)}" tabindex="-1" aria-hidden="true">${cover(g)}</a>
  <div class="rbd"><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><h3><a href="#g-${encodeURIComponent(g.id)}">${esc(g.n)}</a></h3><p>${esc(shortOf(g))}</p>
  ${r.why.length?`<ul class="why">${r.why.map(([k,t])=>`<li class="w-${k}"><span aria-hidden="true">${WI[k]}</span>${esc(t)}</li>`).join("")}</ul>`:""}
  ${meta.length?`<div class="gmeta">${meta.map(([i,t])=>`<span>${i}${esc(t)}</span>`).join("")}</div>`:""}
  <div class="btns"><a class="btn ghost" href="#g-${encodeURIComponent(g.id)}">Детальніше</a><button type="button" class="btn" data-rq="${esc(g.id)}">Обговорити</button>${favBtn(g,true)}</div></div></article>`}
function renderPick(){const st=PK.step;if(st<0){renderAi();return}const head=miniHead("Підібрати гру","Підібрати гру","П’ять коротких запитань, і я покажу ігри, які підходять під вашу подію.");
  if(st<STEPS.length){const [q,hint,body]=STEPS[st];
    $("pick").innerHTML=head+`<section class="band"><div class="wrap"><div class="pkbox hud">
      <div class="pkprog" aria-hidden="true">${STEPS.map((_,i)=>`<span class="${i<st?"done":i===st?"cur":""}"></span>`).join("")}</div>
      <p class="lab">Крок ${st+1} з ${STEPS.length}</p><h2 id="pkq" tabindex="-1">${q}</h2>${hint?`<p class="hint8">${hint}</p>`:""}
      <div class="pkbody" role="group" aria-labelledby="pkq">${body()}</div>
      <div class="pknav"><button type="button" class="btn ghost" data-pkgo="back">← ${st?"Назад":"Описати своїми словами"}</button><span class="sp"></span>
        <button type="button" class="linkbtn" data-pkgo="res">Одразу до результатів</button><button type="button" class="btn" data-pkgo="next">${st===STEPS.length-1?"Показати ігри":"Далі →"}</button></div>
    </div></div></section>`;return}
  const R=ALL.map(fit),by=(a,b)=>b.soft-a.soft||(a.g.o??999)-(b.g.o??999);
  const full=R.filter(r=>!r.bad&&!r.unk&&r.softOk).sort(by),maybe=R.filter(r=>!r.bad&&r.unk&&r.softOk).sort((a,b)=>a.unk-b.unk||by(a,b));
  const alts=full.length+maybe.length>=3?[]:R.filter(r=>!full.includes(r)&&!maybe.includes(r)&&(r.bad+(r.softOk?0:1))<=1).sort((a,b)=>a.bad-b.bad||b.soft-a.soft||a.unk-b.unk).slice(0,4);
  const sum=pkSummary();
  const grp=(t,sub,list,k)=>list.length?`<section class="rgrp"><h2>${t} <span>${list.length}</span></h2>${sub?`<p class="hint8">${sub}</p>`:""}<div class="rlist">${list.slice(0,3).map(resCard).join("")}</div>
    ${list.length>3?`<button type="button" class="linkbtn rmore8" data-rmore="${k}">Показати ще ${list.length-3}</button><div class="rlist" id="rm-${k}" hidden>${list.slice(3).map(resCard).join("")}</div>`:""}</section>`:"";
  $("pick").innerHTML=head+`<section class="band"><div class="wrap">
    <div class="pksum"><div><span class="lab">Ваш запит</span><div class="tagl sm">${sum.length?sum.map(x=>`<span>${esc(x)}</span>`).join(""):"<span>без уточнень</span>"}</div></div>
      <div class="btns"><button type="button" class="btn ghost" data-pkgo="edit">Змінити відповіді</button><button type="button" class="linkbtn" data-pkgo="restart">Почати спочатку</button></div></div>
    ${grp("Найкраще підходять",full.length&&sum.length?"Збігаються всі умови, які ви вказали. Спершу ігри, для яких обрана тема головна.":"",full,"f")}
    ${grp("Можуть підійти","Частини даних про гру ще немає на сайті. Це варто уточнити в розмові.",maybe,"m")}
    ${grp(full.length+maybe.length?"Найближчі альтернативи":"Повного збігу немає. Найближчі варіанти","Одна з умов відрізняється. Часто гру можна адаптувати, тож варто запитати.",alts,"a")}
    ${!full.length&&!maybe.length&&!alts.length?`<div class="empty">Під ці умови я не знайшла ігор у каталозі. Опишіть подію у формі, і я підкажу, що можна зробити.<p class="emptybtns"><button type="button" class="btn" data-rq="">Описати подію</button></p></div>`:""}
    <div class="pkfoot hud"><p>Не знайшли потрібного або хочете порадитися? Опишіть подію, і я запропоную варіанти.</p><button type="button" class="btn" data-rq="">Описати подію</button></div>
  </div></section>`}
function pkFocus(){const q=$("pkq")||document.querySelector("#pick .pksum");if(q)q.focus({preventScroll:false})}

/* ---------- підбір за допомогою ШІ (оновлення 10) ---------- */
const AI_API=RQ_API.replace("a=request","a=ai");
const AI_EX=[ /* приклади запитів; у тестовій версії для них показано заздалегідь підготовлену відповідь */
  {q:"Після реорганізації два відділи погано співпрацюють, 25 людей, є пів дня офлайн",lead:"Вам потрібна офлайн-подія на пів дня для 25 людей, щоб два відділи після реорганізації почали співпрацювати.",
   items:[{id:"xe26278dd5e",why:"Гра моделює саме вашу ситуацію: підрозділи ділять спільний ресурс і вчаться домовлятися. Розрахована до 60 учасників і триває до 2 годин, тож у пів дня лишиться час на обговорення."},
     {id:"x0a085eae5c",why:"Метод створений для команд після організаційних змін і з напругою між відділами. Допоможе назвати, що саме руйнує довіру, і домовитися, як її відновити."},
     {id:"aisberhy",why:"Підійде, якщо причина в тому, як ставлять завдання й передають інформацію. Гра розрахована до 24 учасників, тож для 25 варто уточнити формат."}]},
  {q:"Люди втомилися, хочемо онлайн-сесію про енергію на 2 години",lead:"Вам потрібна онлайн-сесія на 2 години для втомленої команди, про ресурс і енергію.",
   items:[{id:"energyme",why:"Гра саме про джерела енергії, відновлення й вигорання, і її можна провести онлайн. Повна версія триває від 3,5 години, тож для 2 годин варто обговорити скорочений формат."}]},
  {q:"Хочемо зробити внутрішні навчання цікавішими, у нас 15 тренерів",lead:"Ви хочете, щоб внутрішні навчання захоплювали, і працюватимете з 15 тренерами.",
   items:[{id:"xddd705670e",why:"Гра створена для тих, хто проєктує навчання: тренери випробують чотири виміри досвіду й одразу застосують їх до власних програм. 15 учасників добре вписуються в групу від 4 до 100."}]}];
let AIQ="",AIR=null;try{const v=JSON.parse(sessionStorage.getItem("igr-ai")||"null");if(v){AIQ=v.q||"";AIR=v.r||null}}catch(e){}
const aiKeep=()=>{try{sessionStorage.setItem("igr-ai",JSON.stringify({q:AIQ,r:AIR}))}catch(e){}};
function aiCard(g,why){const meta=[[ICO.dur,durText(g)],[ICO.ppl,pplText(g)],[ICO.fmt,fmtText(g)]].filter(x=>x[1]);
  return`<article class="rcard hud"><a class="rpic${okImg(g.img)?"":" grad "+GR[hsh(g.id)%3]}" href="#g-${encodeURIComponent(g.id)}" tabindex="-1" aria-hidden="true">${cover(g)}</a>
  <div class="rbd"><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><h3><a href="#g-${encodeURIComponent(g.id)}">${esc(g.n)}</a></h3>
  ${why?`<p class="aiwhy"><span class="aitag">Чому ця гра</span>${esc(why)}</p>`:`<p>${esc(shortOf(g))}</p>`}
  ${meta.length?`<div class="gmeta">${meta.map(([i,t])=>`<span>${i}${esc(t)}</span>`).join("")}</div>`:""}
  <div class="btns"><a class="btn ghost" href="#g-${encodeURIComponent(g.id)}">Детальніше</a><button type="button" class="btn" data-rq="${esc(g.id)}">Обговорити</button>${favBtn(g,true)}</div></div></article>`}
/* запасний підбір за словами: коли ШІ не підключено або недоступний */
function aiLocal(q){const st=[...new Set(String(q).toLowerCase().replace(/[’'ʼ`]/g,"").split(/[^a-zа-щьюяґєії0-9]+/i).filter(w=>w.length>=5).map(w=>w.length>6?w.slice(0,w.length-2):w.slice(0,w.length-1)))];
  const tk=t=>String(t||"").toLowerCase().replace(/[’'ʼ`]/g,"").split(/[^a-zа-щьюяґєії0-9]+/i);
  return ALL.map(g=>{const F=[[3,tk(g.n)],[2,tk([g.s,(g.when||[]).join(" "),(g.comp||[]).join(" "),(g.th||[]).map(thName).join(" ")].join(" "))],[1,tk(g.d)]];let sc=0;
    st.forEach(x=>{let b=0;F.forEach(([w,ws])=>{if(w>b&&ws.some(y=>y.startsWith(x)))b=w});sc+=b});return{g,sc}}).filter(r=>r.sc>=3).sort((a,b)=>b.sc-a.sc).slice(0,3)}
function aiResults(){const box=$("aires");if(!box)return;if(!AIR){box.innerHTML="";return}
  const list=(AIR.items||[]).map(it=>({g:ALL.find(x=>x.id===it.id),why:it.why})).filter(x=>x.g);
  box.innerHTML=`${AIR.demo?`<p class="aidemo">Це приклад відповіді ШІ. У тестовій версії ШІ не підключено, на сайті відповідь формуватиметься під кожен запит.</p>`:""}
    ${AIR.local?`<p class="aidemo">${AIR.local}</p>`:""}
    ${AIR.lead?`<p class="ailead">${esc(AIR.lead)}</p>`:""}
    ${list.length?`<div class="rlist">${list.map(x=>aiCard(x.g,x.why)).join("")}</div>`:`<div class="empty">${AIR.lead?"":"Під цей опис у каталозі не знайшлося відповідної гри. "}Опишіть подію у формі, і я запропоную, що можна зробити.<p class="emptybtns"><button type="button" class="btn" data-rq="">Описати подію</button></p></div>`}
    ${list.length?`<div class="pkfoot hud"><p>Хочете обговорити ці ігри або інший формат?</p><button type="button" class="btn" data-rq="${esc(list.map(x=>x.g.id).join(","))}">Обговорити проведення</button></div>`:""}`}
function renderAi(){const head=miniHead("Підібрати гру","Підібрати гру","Опишіть подію своїми словами, і ШІ підбере ігри з каталогу та пояснить свій вибір.");
  $("pick").innerHTML=head+`<section class="band"><div class="wrap"><div class="pkbox hud aibx">
    <h2 id="pkq" tabindex="-1">Що вам потрібно?</h2>
    <p class="hint8">Для кого подія, що має змінитися після неї, скільки буде людей і часу. Можна надиктувати голосом.</p>
    <div class="rqin"><label class="vh" for="aiq">Опишіть ваш запит</label><textarea id="aiq" rows="4" maxlength="1000" placeholder="Наприклад: після реорганізації два відділи погано співпрацюють, 25 людей, є пів дня офлайн">${esc(AIQ)}</textarea>
      <button type="button" class="mic8" id="aimic" aria-pressed="false" aria-label="Надиктувати голосом" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button></div>
    <div class="aiex"><span class="lab">Приклади</span>${AI_EX.map((x,i)=>`<button type="button" class="chip" data-aiex="${i}">${esc(x.q)}</button>`).join("")}</div>
    <div class="pknav"><button type="button" class="btn" id="aigo">Підібрати ігри</button><span class="ainote" id="ainote" role="status"></span><span class="sp"></span><button type="button" class="linkbtn" data-pkgo="quiz">Або дайте відповідь на 5 запитань</button></div>
    <p class="aiprv">Запит обробляє ШІ. Не вписуйте імен, телефонів та інших персональних даних.</p>
  </div><div id="aires" class="aires" aria-live="polite"></div></div></section>`;
  aiResults();aiMic()}
function aiMic(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,btn=$("aimic");if(!SR||!btn)return;btn.hidden=false;let rec=null,on=false;
  btn.onclick=()=>{if(on){rec.stop();return}const ta=$("aiq"),base=ta.value.trim();let fin="";rec=new SR();rec.lang="uk-UA";rec.interimResults=true;rec.continuous=true;
    rec.onresult=e=>{let tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];x.isFinal?fin+=x[0].transcript+" ":tmp+=x[0].transcript}ta.value=(base?base+" ":"")+fin+tmp};
    rec.onstart=()=>{on=true;btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","Зупинити диктування");$("ainote").textContent="Слухаю…"};
    rec.onend=()=>{on=false;btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Надиктувати голосом");$("ainote").textContent=""};
    rec.onerror=e=>{$("ainote").textContent=e.error==="not-allowed"||e.error==="service-not-allowed"?"Браузер не дав доступу до мікрофона.":"Не вдалося розпізнати голос."};
    try{rec.start()}catch(e){}}}
async function runAi(){const ta=$("aiq"),q=ta.value.trim().replace(/\s+/g," "),note=$("ainote"),btn=$("aigo");
  if(q.length<5){note.textContent="Опишіть подію хоча б одним реченням.";ta.focus();return}
  AIQ=q;const ex=AI_EX.find(x=>x.q===q),local=m=>{const r=aiLocal(q);AIR={local:m,items:r.map(x=>({id:x.g.id,why:""}))};};
  if(AI_API.includes("__no_server__")){if(ex)AIR={demo:true,lead:ex.lead,items:ex.items};else local("У тестовій версії ШІ не підключено, тому тут показано підбір за словами. Щоб побачити відповідь ШІ, оберіть один із прикладів.");aiKeep();aiResults();return}
  btn.disabled=true;note.textContent="ШІ підбирає ігри…";$("aires").innerHTML=`<div class="aiwait"><span></span><span></span><span></span></div>`;
  try{const r=await fetch(AI_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({q})}),j=await r.json().catch(()=>({}));
    if(j.ok)AIR={lead:j.lead,items:j.items||[]};
    else if(j.error==="rate")local("Забагато запитів поспіль, тому зараз показано підбір за словами. За годину ШІ знову буде доступний.");
    else local(j.error==="nokey"?"":"ШІ зараз недоступний, тому показано підбір за словами.")}
  catch(e){local("Немає з’єднання з ШІ, тому показано підбір за словами.")}
  finally{btn.disabled=false;note.textContent=""}
  aiKeep();aiResults();$("aires").scrollIntoView({behavior:reduce()?"auto":"smooth",block:"start"})}
document.addEventListener("click",e=>{if(e.target.closest("#aigo")){runAi();return}
  const x=e.target.closest("[data-aiex]");if(x){$("aiq").value=AI_EX[+x.dataset.aiex].q;runAi()}});
document.addEventListener("keydown",e=>{if(e.target.id==="aiq"&&e.key==="Enter"&&(e.metaKey||e.ctrlKey))runAi()});

/* ---------- форма запиту ---------- */
let RQ_IDS=[],RQ_T=0;
const RQ_FMT={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид",any:"Будь-який"};
const isMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),isTel=v=>/^\+?[\d\s()\-]{9,20}$/.test(v);
function rqGames(){const box=$("rqgames"),list=RQ_IDS.map(id=>ALL.find(g=>g.id===id)).filter(Boolean);
  box.innerHTML=list.length?`<span class="lab">${list.length>1?"Ігри":"Гра"}</span><div class="rqchips">${list.map(g=>`<span class="rqchip">${esc(g.n)}${list.length>1?`<button type="button" data-rqrm="${esc(g.id)}" aria-label="Прибрати ${esc(g.n)} із запиту">×</button>`:""}</span>`).join("")}</div>`
    :`<span class="lab">Запит</span><p class="rqgen">Загальний запит: опишіть подію, і я запропоную ігри.</p>`}
function openRq(ids){RQ_IDS=String(ids||"").split(",").filter(id=>ALL.some(g=>g.id===id));const d=$("rq"),f=$("rqf");
  f.hidden=false;$("rqok").hidden=true;$("rqmsg").textContent="";f.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));
  if(PK.ppl&&!f.elements.ppl.value)f.elements.ppl.value=PK.ppl;if(PK.fmt&&!f.elements.fmt.value)f.elements.fmt.value=PK.fmt;
  const names=RQ_IDS.map(id=>(ALL.find(g=>g.id===id)||{}).n).filter(Boolean);
  $("rqmail").href=`mailto:${MAIL}?subject=${encodeURIComponent("Запит"+(names.length?": "+names.join(", "):" з сайту"))}`;
  rqGames();RQ_T=Date.now();d.showModal();setTimeout(()=>f.elements.name.focus(),30)}
async function sendRq(e){e.preventDefault();const f=$("rqf"),m=$("rqmsg"),btn=f.querySelector("[type=submit]");
  const v=k=>(f.elements[k].value||"").trim(),bad=[];
  if(v("name").length<2)bad.push("name");if(!isMail(v("contact"))&&!isTel(v("contact")))bad.push("contact");if(!f.elements.consent.checked)bad.push("consent");
  if(!RQ_IDS.length&&!v("goal")&&!v("note"))bad.push("goal");
  f.querySelectorAll("[aria-invalid]").forEach(x=>x.removeAttribute("aria-invalid"));bad.forEach(k=>f.elements[k].setAttribute("aria-invalid","true"));
  if(bad.length){m.textContent=({name:"Вкажіть, будь ласка, ім’я.",contact:"Вкажіть email або номер телефону, щоб я могла відповісти.",consent:"Позначте згоду на обробку даних.",goal:"Опишіть коротко мету заходу."})[bad[0]];f.elements[bad[0]].focus();return}
  if(RQ_API.includes("__no_server__")){m.textContent="";f.hidden=true;$("rqok").hidden=false;$("rqokp").textContent="Це тестова версія сайту, тому лист не надіслано. На learnlab.digital запит прийде на пошту й в адмінку.";return}
  btn.disabled=true;m.textContent="Надсилаю…";
  const body={name:v("name"),org:v("org"),contact:v("contact"),ppl:v("ppl"),fmt:f.elements.fmt.value,date:v("date"),goal:v("goal"),note:v("note"),games:RQ_IDS,website:f.elements.website.value,consent:f.elements.consent.checked,t:Date.now()-RQ_T};
  try{const r=await fetch(RQ_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
    if(j.ok){f.reset();f.hidden=true;$("rqok").hidden=false;$("rqokp").textContent="Я відповім на вказаний контакт. Якщо питання термінове, напишіть на пошту.";return}
    if(j.error==="fields"&&j.fields){j.fields.forEach(k=>f.elements[k]&&f.elements[k].setAttribute("aria-invalid","true"));m.textContent="Перевірте позначені поля."}
    else m.textContent=({rate:"Забагато запитів поспіль. Спробуйте трохи пізніше або напишіть на пошту.",too_fast:"Зачекайте кілька секунд і надішліть ще раз."})[j.error]||"Не вдалося надіслати. Спробуйте ще раз або напишіть на пошту."}
  catch(er){m.textContent="Немає з’єднання. Спробуйте ще раз або напишіть на пошту."}
  finally{btn.disabled=false}}

/* ---------- події оновлення 8 ---------- */
document.addEventListener("click",e=>{
  const fv=e.target.closest("[data-fav]");if(fv){e.preventDefault();toggleFav(fv.dataset.fav);return}
  const rq=e.target.closest("[data-rq]");if(rq){e.preventDefault();openRq(rq.dataset.rq);return}
  const rm=e.target.closest("[data-rqrm]");if(rm){RQ_IDS=RQ_IDS.filter(x=>x!==rm.dataset.rqrm);rqGames();return}
  if(e.target.closest("[data-rqx]")){$("rq").close();return}
  const sv=e.target.closest("[data-savesh]");if(sv){const n0=FAV.length;sv.dataset.savesh.split(",").forEach(id=>{if(id&&!FAV.includes(id)&&ALL.some(g=>g.id===id))FAV.push(id)});favSave();favBar();toast8(FAV.length>n0?"Збережено в мою добірку":"Ці ігри вже є у вашій добірці");return}
  if(e.target.closest("#share8")){shareFav();return}
  if(e.target.closest("#favclr")){const b=e.target.closest("#favclr");if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="Точно очистити? Натисніть ще раз";setTimeout(()=>{if(b.isConnected){b.dataset.arm="";b.textContent="Очистити добірку"}},4000);return}
    FAV=[];CMP=[];favSave();renderFav("obrane");favBar();toast8("Добірку очищено");return}
  if(e.target.closest("#cmpgo")){if(CMP.length>=2)location.hash="porivnyaty="+CMP.map(encodeURIComponent).join(",");return}
  const pt=e.target.closest("[data-pkt]");if(pt){const k=pt.dataset.pkt,v=pt.dataset.v,a=PK[k];a.includes(v)?a.splice(a.indexOf(v),1):a.push(v);pkKeep();
    const on=a.includes(v);pt.classList.toggle("on",on);pt.setAttribute("aria-pressed",on);const any=document.querySelector(`[data-pkclr="${k}"]`);if(any){any.classList.toggle("on",!a.length);any.setAttribute("aria-pressed",!a.length)}return}
  const pc=e.target.closest("[data-pkclr]");if(pc){PK[pc.dataset.pkclr]=[];pkKeep();renderPick();return}
  const pv=e.target.closest("[data-pkv]");if(pv){const k=pv.dataset.pkv;PK[k]=k==="dur"?+pv.dataset.v:pv.dataset.v;pkKeep();renderPick();if(k==="ppl"&&$("pkn"))$("pkn").value=PK.ppl;return}
  const pg=e.target.closest("[data-pkgo]");if(pg){const a=pg.dataset.pkgo;
    if(a==="next")PK.step=Math.min(PK.step+1,STEPS.length);if(a==="back")PK.step=Math.max(PK.step-1,-1);if(a==="quiz")PK.step=0;if(a==="ai")PK.step=-1;if(a==="res")PK.step=STEPS.length;
    if(a==="edit")PK.step=0;if(a==="restart")PK={...PK0,th:[],use:[],ag:[],step:0};
    pkKeep();vt(renderPick);window.scrollTo(0,$("pick").offsetTop);pkFocus();return}
});
document.addEventListener("click",e=>{const b=e.target.closest("[data-rmore]");if(b){$("rm-"+b.dataset.rmore).hidden=false;b.remove()}});
document.addEventListener("change",e=>{const c=e.target.closest("[data-cmp]");if(c){const id=c.dataset.cmp;c.checked?CMP.includes(id)||CMP.push(id):CMP=CMP.filter(x=>x!==id);cmpSync()}});
document.addEventListener("input",e=>{if(e.target.id==="pkn"){const n=parseInt(e.target.value,10);PK.ppl=n>0?String(Math.min(n,5000)):"";pkKeep();
  document.querySelectorAll('[data-pkv="ppl"]').forEach(b=>{const on=b.dataset.v===PK.ppl;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)})}});
$("rqf").addEventListener("submit",sendRq);
/* голос для поля «Мета заходу» (Chrome, Edge, Safari) */
(()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition,btn=$("rqmic");if(!SR||!btn)return;btn.hidden=false;let rec=null,on=false;
  const stop=()=>{if(on&&rec)rec.stop()};$("rq").addEventListener("close",stop);
  btn.addEventListener("click",()=>{if(on){stop();return}const ta=$("rqf").elements.goal,base=ta.value.trim();let fin="";
    rec=new SR();rec.lang="uk-UA";rec.interimResults=true;rec.continuous=true;
    rec.onresult=e=>{let tmp="";for(let i=e.resultIndex;i<e.results.length;i++){const x=e.results[i];x.isFinal?fin+=x[0].transcript+" ":tmp+=x[0].transcript}ta.value=(base?base+" ":"")+fin+tmp};
    rec.onstart=()=>{on=true;btn.setAttribute("aria-pressed","true");btn.setAttribute("aria-label","Зупинити диктування")};
    rec.onend=()=>{on=false;btn.setAttribute("aria-pressed","false");btn.setAttribute("aria-label","Надиктувати голосом")};
    rec.onerror=e=>{$("rqmsg").textContent=e.error==="not-allowed"||e.error==="service-not-allowed"?"Браузер не дав доступу до мікрофона. Дозвольте його або напишіть текстом.":"Не вдалося розпізнати голос. Спробуйте ще раз."};
    try{rec.start()}catch(e){}})})();
$("rqf").addEventListener("input",e=>{if(e.target.hasAttribute("aria-invalid")){e.target.removeAttribute("aria-invalid");$("rqmsg").textContent=""}});
$("rq").addEventListener("click",e=>{if(e.target.id==="rq")$("rq").close()});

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
