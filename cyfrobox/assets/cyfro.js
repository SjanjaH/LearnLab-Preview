/* Цифробокс · каталог цифрових рішень
   Дані: спільне сховище learnlab.digital/api (редагуються в адмінці learnlab.digital/admin, розділ «Цифробокс») */
{
const ONLINE=false;
const API=ONLINE?"https://learnlab.digital/api/api.php?a=state":"../api/api.php?a=state";
const IMG=ONLINE?"https://learnlab.digital/api/":"../api/";
const CH=["cube","controller","orbit","sparkles","star-orbit","rubik","dice","torus","rings","chain","hand","rook"],GR=["g-teal","g-mix","g-or"];
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okUrl=u=>/^https:\/\/[^\s"'<>]+$/i.test(String(u||""));
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)};
const TAX=window.LLTax;
let ALL=[],cat="",q="",kind="",available=false;
const catsOf=r=>TAX.tasks(r).map(k=>TAX.TASKS[k]).join(" · ");

function pic(r,cls){const h=hash(r.cat||r.n);return okImg(r.img)?`<div class="pic"><span class="fr"><img class="fb" src="${IMG+r.img}" alt="" aria-hidden="true" loading="lazy"><img class="fm" src="${IMG+r.img}" alt="" loading="lazy"></span></div>`
  :`<div class="pic grad ${GR[h%3]}"><img class="ch" src="../assets/img/${CH[hash(r.id)%CH.length]}.webp" alt="" loading="lazy"></div>`}
function openBtn(r,big){return r.st!=="soon"&&okUrl(r.url)?`<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.btn||"Відкрити")} ↗</a>`:`<span class="soon">${r.st==="soon"?"Скоро в Цифробоксі":"Посилання зʼявиться незабаром"}</span>`.replace("зʼяв","з’яв")}
function card(r){return`<article class="card hud">${pic(r)}<span class="st ${r.st==="soon"?"":"live"}" style="position:absolute;top:12px;left:16px">${r.st==="soon"?"скоро":"доступно"}</span>
  <div class="bd"><div class="cat">${esc(catsOf(r)||"Рішення")}</div><h3><a href="#r-${esc(r.id)}">${esc(r.n)}</a></h3><p>${esc(r.s||"")}</p>${(r.tags||[]).length?`<div class="tags">${r.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}
  <div class="acts">${openBtn(r)}<a class="more" href="#r-${esc(r.id)}">Детальніше →</a></div></div></article>`}

function renderHome(){
  const cats=Object.entries(TAX.TASKS).filter(([k])=>ALL.some(r=>TAX.tasks(r).includes(k)));
  $("stats").innerHTML=`<div>${ALL.length}<small>рішень у каталозі</small></div><div>${cats.length}<small>категорій</small></div><div>${ALL.filter(r=>r.st!=="soon"&&okUrl(r.url)).length}<small>доступні вже зараз</small></div>`;
  const active=document.activeElement?.dataset?.cat;
  $("cats").innerHTML=[["","Усі"],...cats].map(([k,v])=>`<button type="button" class="chip${cat===k?" on":""}" data-cat="${k}" aria-pressed="${cat===k}">${esc(v)}</button>`).join("");
  if(active!==undefined)Array.from($("cats").children).find(b=>b.dataset.cat===active)?.focus({preventScroll:true});
  $("kind").innerHTML='<option value="">Усі типи</option>'+Object.entries(TAX.KINDS).filter(([k])=>ALL.some(r=>TAX.kind(r)===k)).map(([k,v])=>`<option value="${k}"${kind===k?" selected":""}>${v}</option>`).join("");
  $("available").checked=available;
  $("reset").hidden=!(q||cat||kind||available);
  const list=ALL.filter(r=>(!cat||TAX.tasks(r).includes(cat))&&(!kind||TAX.kind(r)===kind)&&(!available||(r.st!=="soon"&&okUrl(r.url)))&&TAX.search(r,q,[catsOf(r),TAX.KINDS[TAX.kind(r)]]));
  $("status").textContent=`Знайдено: ${list.length} з ${ALL.length}`;
  $("grid").innerHTML=list.length?list.map(card).join(""):`<div class="empty">${ALL.length?"Нічого не знайдено. Спробуйте інше слово або категорію.":"Каталог наповнюється. Зазирніть трохи згодом."}</div>`}
function renderItem(id){const r=ALL.find(x=>x.id===id);
  if(!r){$("item").innerHTML=`<div class="empty">Такого рішення немає. <a href="#katalog">До каталогу</a></div>`;return}
  const rel=ALL.filter(x=>x.id!==r.id&&TAX.tasks(x).some(k=>TAX.tasks(r).includes(k))).concat(ALL.filter(x=>x.id!==r.id&&!TAX.tasks(x).some(k=>TAX.tasks(r).includes(k)))).slice(0,3);
  $("item").innerHTML=`<div class="crumbs"><a href="#katalog">Цифробокс</a><span>/</span><span>${esc(catsOf(r)||"Рішення")}</span></div>
  <div class="ipage"><div><div class="lab">${esc(catsOf(r)||"Рішення")}</div><h1>${esc(r.n)}</h1>${r.s?`<p class="lead2">${esc(r.s)}</p>`:""}
  <div class="desc">${String(r.d||"").split(/\n\s*\n/).filter(Boolean).map(p=>`<p>${esc(p.trim())}</p>`).join("")}</div>
  ${(r.tags||[]).length?`<div class="tags" style="margin:8px 0 22px">${r.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}
  <div class="btns">${openBtn(r)}<a class="btn ghost" href="#katalog">До каталогу</a></div></div>
  <aside class="iside hud">${pic(r)}<div class="bd"><div class="cat lab">${r.st==="soon"?"Скоро":"Доступно"}</div><p style="margin:0;color:var(--mute)">Потрібна версія під вашу команду чи бренд?</p><a class="more" href="#kontakt">Написати →</a></div></aside></div>
  ${rel.length?`<div class="related"><div class="lab">Інші рішення</div><div class="grid" style="margin-top:14px">${rel.map(card).join("")}</div></div>`:""}`}

function route(){const h=decodeURIComponent(location.hash.slice(1));const isItem=h.startsWith("r-");
  document.querySelector('[data-view="home"]').classList.toggle("on",!isItem);document.querySelector('[data-view="item"]').classList.toggle("on",isItem);
  if(isItem){renderItem(h.slice(2));window.scrollTo(0,0)}else{renderHome();if(h&&h!=="katalog"&&h!=="yak"&&h!=="kontakt")window.scrollTo(0,0)}}
window.addEventListener("hashchange",route);
document.addEventListener("click",e=>{const c=e.target.closest("[data-cat]");if(c){cat=c.dataset.cat;renderHome();return}
  const b=e.target.closest(".copy");if(b)navigator.clipboard.writeText(b.dataset.c).then(()=>toast("Скопійовано"),()=>toast("Не вдалося скопіювати"))});
$("q").addEventListener("input",e=>{q=e.target.value.trim().toLowerCase();renderHome()});
$("kind").addEventListener("change",e=>{kind=e.target.value;renderHome()});
$("available").addEventListener("change",e=>{available=e.target.checked;renderHome()});
$("reset").addEventListener("click",()=>{q=cat=kind="";available=false;$("q").value="";renderHome()});

function take(cyfro){ALL=Object.entries(cyfro||{}).map(([id,r])=>({...r,id})).filter(r=>r.n&&!r.hidden).sort((a,b)=>(a.o??999)-(b.o??999));route()}
take(window.LEARNLAB_PREVIEW_STATE?.cyfro||{});
}
