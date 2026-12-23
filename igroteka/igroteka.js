/* Ігротека GamEduHacking · каталог продуктів
   Дані: спільне сховище ../api/api.php (редагується в адмінці, розділ «Каталог») */
{
const API="",IMG="../api/";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||""));
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const CH=["dice","rubik","sparkles","rings","rook","controller","chain","orbit","torus","cube","star-orbit","hand"],GR=["g-teal","g-mix","g-or"];
const TYPES={game:"Ігри",deck:"Колоди",solution:"Готові рішення",workshop:"Воркшопи"},TYPE1={game:"Гра",deck:"Колода",solution:"Готове рішення",workshop:"Воркшоп"};
const FMT={offline:"Офлайн",online:"Онлайн",hybrid:"Гібрид"};
const shortOf=g=>g.s||String(g.d||"").split(/(?<=[.!?])\s/)[0]||"";
const FR=src=>`<span class="fr"><img class="fb" src="${src}" alt="" aria-hidden="true" loading="lazy"><img class="fm" src="${src}" alt="" loading="lazy"></span>`;
let REV=[],ALL=[],q="",fType="",fFmt="",fAud="",fComp="",lbList=[],lbI=0;

function vidEmbed(u){if(!okUrl(u))return "";let m=u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if(m)return`https://www.youtube-nocookie.com/embed/${m[1]}`;m=u.match(/vimeo\.com\/(\d+)/);if(m)return`https://player.vimeo.com/video/${m[1]}`;return ""}
function pic(g,cls){const h=hsh(g.id);return okImg(g.img)?FR(IMG+g.img):`<img class="ch" src="../assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy">`}
function revCard(r){return`<figure class="rev hud"><blockquote>${esc(r.text).replace(/\n+/g,"<br>")}</blockquote><figcaption>${okImg(r.img)?`<img src="${IMG+r.img}" alt="" loading="lazy">`:`<span class="ava">${esc((r.name||"?").trim().slice(0,1))}</span>`}<span><b>${esc(r.name||"Учасник події")}</b>${r.role||r.ev?`<small>${esc([r.role,r.ev].filter(Boolean).join(" · "))}</small>`:""}</span></figcaption></figure>`}
function card(g){const h=hsh(g.id),meta=[g.dur,g.ppl,(g.fmt||[]).map(f=>FMT[f]).join(" / ")].filter(Boolean);
  return`<a class="gcard hud" href="#g-${encodeURIComponent(g.id)}"><div class="gpic${okImg(g.img)?"":" grad "+GR[h%3]}">${pic(g)}${g.st==="dev"?`<span class="badge">у розробці</span>`:""}${okUrl(g.video)?`<span class="vid">▶ відео</span>`:""}</div>
  <div class="gbd"><span class="gtype">${esc(g.k||TYPE1[g.type]||"")}</span><b>${esc(g.n)}</b><p>${esc(shortOf(g))}</p>${TAX.topics(g).length?`<div class="gtags">${TAX.topics(g).map(k=>TAX.TOPICS[k]).slice(0,3).map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}${meta.length?`<div class="gmeta">${meta.map(esc).map(x=>`<span>${x}</span>`).join("")}</div>`:""}</div></a>`}

const TAX=window.LLTax;
const option=(dict,selected,all)=>'<option value="">'+all+'</option>'+Object.entries(dict).map(([k,v])=>'<option value="'+k+'"'+(selected===k?' selected':'')+'>'+esc(v)+'</option>').join('');
function renderList(){
  const types=Object.fromEntries(Object.entries(TYPES).filter(([t])=>ALL.some(g=>g.type===t)));
  const fmts=Object.fromEntries(Object.entries(FMT).filter(([f])=>ALL.some(g=>(g.fmt||[]).includes(f))));
  const auds=Object.fromEntries(Object.entries(TAX.AUD).filter(([a])=>ALL.some(g=>TAX.audience(g).includes(a))));
  const topics=Object.entries(TAX.TOPICS).filter(([t])=>ALL.some(g=>TAX.topics(g).includes(t)));
  $("stats").innerHTML=`<div>${ALL.length}<small>продуктів</small></div><div>${ALL.filter(g=>g.type==="game").length}<small>ігор</small></div><div>${ALL.filter(g=>g.type==="deck").length}<small>колод</small></div>`;
  const active=document.activeElement?.dataset?.topic;
  $("fComp").innerHTML=[["","Усі"],...topics].map(([k,v])=>`<button type="button" class="chip${fComp===k?" on":""}" aria-pressed="${fComp===k}" data-topic="${k}">${esc(v)}</button>`).join("");
  if(active!==undefined)Array.from($("fComp").children).find(b=>b.dataset.topic===active)?.focus({preventScroll:true});
  $("fType").innerHTML=option(types,fType,"Усі типи"); $("fFmt").innerHTML=option(fmts,fFmt,"Будь-який"); $("fAud").innerHTML=option(auds,fAud,"Усі аудиторії");
  const list=ALL.filter(g=>(!fType||g.type===fType)&&(!fFmt||(g.fmt||[]).includes(fFmt))&&(!fAud||TAX.audience(g).includes(fAud))&&(!fComp||TAX.topics(g).includes(fComp))&&TAX.search(g,q,[...TAX.topics(g).map(k=>TAX.TOPICS[k]),...TAX.audience(g).map(k=>TAX.AUD[k])]));
  const any=q||fType||fFmt||fAud||fComp;$("reset").hidden=!any;
  $("status").textContent=`Знайдено: ${list.length} з ${ALL.length}`;
  $("grid").innerHTML=list.length?list.map(card).join(""):`<div class="empty">${ALL.length?"Нічого не знайдено. Спробуйте змінити фільтри.":"Ігротека наповнюється."}</div>`}

function renderGame(id){const g=ALL.find(x=>x.id===id);
  if(!g){$("game").innerHTML=`<div class="band"><div class="wrap"><div class="empty">Такої гри немає в ігротеці. <a href="#katalog">До каталогу</a></div></div></div>`;return}
  const h=hsh(g.id),photos=(g.imgs||[]).filter(okImg),emb=vidEmbed(g.video),paras=String(g.d||"").split(/\n\s*\n/).filter(Boolean);
  lbList=photos;const revs=REV.filter(r=>r.g===g.id);
  const fact=(t,v)=>v?`<div><dt>${t}</dt><dd>${v}</dd></div>`:"";
  const rel=ALL.filter(x=>x.id!==g.id&&TAX.topics(x).some(c=>TAX.topics(g).includes(c))).concat(ALL.filter(x=>x.id!==g.id&&x.type===g.type)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
  $("game").innerHTML=`<header class="ghead grad ${GR[h%3]}"><svg class="circuit t" style="opacity:.4"><use href="#circ"/></svg><div class="wrap"><div>
    <div class="crumbs"><a href="#katalog">Ігротека</a><span>/</span><span>${esc(TYPES[g.type]||"")}</span></div>
    <div class="lab">${esc(g.k||TYPE1[g.type]||"")}${g.st==="dev"?" · у розробці":""}</div><h1 class="neon">${esc(g.n)}</h1>${shortOf(g)?`<p class="lead2">${esc(shortOf(g))}</p>`:""}
    <div class="btns"><a class="btn" href="mailto:Ksenia.yemshyna@gmail.com?subject=${encodeURIComponent("Ігротека: "+g.n)}">Замовити гру</a>${emb||okUrl(g.video)?`<a class="btn ghost" href="#video">▶ Відео</a>`:""}</div></div>
    <div class="gimg">${pic(g)}</div></div></header>
  <div class="band"><div class="wrap"><div class="gbody"><div>
    ${g.goal?`<h2>Мета</h2><div class="goalbox">${esc(g.goal)}</div>`:""}
    ${paras.length?`<h2>Опис</h2><div class="txt">${paras.map(p=>`<p>${esc(p.trim())}</p>`).join("")}</div>`:""}
    ${(g.comp||[]).length?`<h2>Компетентності, які розвиває</h2><div class="gtags">${g.comp.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}
    ${photos.length?`<h2>Фото з використання</h2><div class="photos">${photos.map((p,i)=>`<button data-ph="${i}" aria-label="Відкрити фото ${i+1}">${FR(IMG+p)}</button>`).join("")}</div>`:""}
    ${emb?`<h2 id="video">Відео</h2><div class="video"><iframe src="${emb}" title="Відео: ${esc(g.n)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`:okUrl(g.video)?`<h2 id="video">Відео</h2><p><a class="btn ghost" href="${esc(g.video)}" target="_blank" rel="noopener">▶ Дивитися відео ↗</a></p>`:""}
    ${revs.length?`<h2>Відгуки</h2><div class="revs">${revs.map(revCard).join("")}</div>`:""}
  </div>
  <aside class="facts2 hud"><dl style="margin:0;display:grid;gap:16px">
    ${fact("Цільова аудиторія",(g.aud||[]).map(esc).join(", "))}${fact("Тривалість",esc(g.dur))}${fact("Учасників",esc(g.ppl))}
    ${fact("Формат проведення",(g.fmt||[]).map(f=>FMT[f]).join(", "))}${fact("Авторство",esc(g.author))}${fact("Моя роль",esc(g.role))}</dl>
    <a class="btn" href="mailto:Ksenia.yemshyna@gmail.com?subject=${encodeURIComponent("Ігротека: "+g.n)}">Обговорити проведення</a>
    ${(g.f||[]).length?`<a class="btn ghost" href="https://nekorporatyv.learnlab.digital/#g-${encodeURIComponent(g.id)}">Як командна подія ↗</a>`:""}
    ${okUrl(g.link)?`<a class="btn ghost" href="${esc(g.link)}" target="_blank" rel="noopener">Детальніше про продукт ↗</a>`:""}
  </aside></div>
  ${rel.length?`<div class="related"><div class="lab">Схожі продукти</div><div class="ggrid" style="margin-top:14px">${rel.map(card).join("")}</div></div>`:""}
  <p style="margin-top:30px"><a class="btn ghost" href="#katalog">← Уся ігротека</a></p></div></div>`}

function route(){const h=decodeURIComponent(location.hash.slice(1)),isG=h.startsWith("g-");
  document.querySelector('[data-view="list"]').classList.toggle("on",!isG);document.querySelector('[data-view="game"]').classList.toggle("on",isG);
  if(isG){renderGame(h.slice(2));window.scrollTo(0,0);document.title=(ALL.find(x=>x.id===h.slice(2))||{n:"Ігротека"}).n+" · Ігротека GamEduHacking"}
  else{renderList();document.title="Ігротека GamEduHacking · learnlab.digital";if(h==="katalog")requestAnimationFrame(()=>$("katalog").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}))}}
window.addEventListener("hashchange",route);
document.addEventListener("click",e=>{const t=e.target.closest("[data-topic],[data-ph],[data-lb],[data-lbx],#reset");if(!t)return;
  if(t.id==="reset"){q=fType=fFmt=fAud=fComp="";$("q").value="";renderList();return}
  if(t.dataset.topic!==undefined){fComp=t.dataset.topic;renderList();return}
  if(t.dataset.ph!==undefined){lbI=+t.dataset.ph;showLb();$("lb").showModal();return}
  if(t.dataset.lb){lbI=(lbI+ +t.dataset.lb+lbList.length)%lbList.length;showLb();return}
  if(t.hasAttribute("data-lbx"))$("lb").close()});
function showLb(){$("lbimg").src=IMG+lbList[lbI];$("lbn").textContent=`${lbI+1} з ${lbList.length}`;document.querySelectorAll("[data-lb]").forEach(b=>b.hidden=lbList.length<2)}
$("lb").addEventListener("click",e=>{if(e.target.id==="lb")$("lb").close()});
$("lb").addEventListener("keydown",e=>{if(lbList.length<2)return;if(e.key==="ArrowRight"){lbI=(lbI+1)%lbList.length;showLb()}if(e.key==="ArrowLeft"){lbI=(lbI-1+lbList.length)%lbList.length;showLb()}});
$("q").addEventListener("input",e=>{q=e.target.value.trim().toLowerCase();renderList()});
$("fAud").addEventListener("change",e=>{fAud=e.target.value;renderList()});
$("fType").addEventListener("change",e=>{fType=e.target.value;renderList()});
$("fFmt").addEventListener("change",e=>{fFmt=e.target.value;renderList()});

const st=window.LEARNLAB_PREVIEW_STATE||{};
REV=Object.values(st.reviews||{}).filter(r=>r.text&&!r.hidden).sort((a,b)=>(a.o??999)-(b.o??999));
ALL=Object.entries(st.items||{}).map(([id,g])=>({...g,id})).filter(g=>g.n&&!g.hidden&&g.type!=="case").sort((a,b)=>(a.o??999)-(b.o??999));
route();
}
