/* Блог learnlab.digital
   Дані: спільне сховище ../api/api.php (статті пишуться в адмінці, розділ «Блог») */
{
const API="",IMG="../api/";
const $=id=>document.getElementById(id);
const esc=LLmd.esc;
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const CH=["sparkles","orbit","star-orbit","torus","cube","rings","chain","hand"],GR=["g-teal","g-mix","g-or"];
const MON=["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const fdate=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${+m[3]} ${MON[+m[2]-1]} ${m[1]}`:""};
const FR=src=>`<span class="fr"><img class="fb" src="${src}" alt="" aria-hidden="true" loading="lazy"><img class="fm" src="${src}" alt="" loading="lazy"></span>`;
const exOf=p=>p.ex||(()=>{const t=LLmd.plain(p.body);return t.length>200?t.slice(0,200).replace(/\s\S*$/,"")+"…":t})();
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)};
let ALL=[],q="",tag="";

function pic(p){const h=hsh(p.id);return okImg(p.img)?FR(IMG+p.img):`<img class="ch" src="../assets/img/${CH[h%CH.length]}.webp" alt="" loading="lazy">`}
function card(p,wide){const h=hsh(p.id);
  return`<a class="pcard hud${wide?" wide":""}" href="#p-${encodeURIComponent(p.id)}"><div class="ppic${okImg(p.img)?"":" grad "+GR[h%3]}">${pic(p)}${p.pin?`<span class="pin">важливе</span>`:""}</div>
  <div class="pbd"><span class="pdate">${fdate(p.date)}</span><b>${esc(p.t)}</b><p>${esc(exOf(p))}</p>${(p.tags||[]).length?`<div class="gtags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:""}<span class="pgo">Читати →</span></div></a>`}

function renderList(){
  const tags=[...new Set(ALL.flatMap(p=>p.tags||[]))].sort((a,b)=>a.localeCompare(b,"uk"));
  $("tagrow").hidden=!tags.length;
  $("tags").innerHTML=`<button class="chip${tag?"":" on"}" data-tag="">Усі</button>`+tags.map(t=>`<button class="chip${tag===t?" on":""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("");
  const list=ALL.filter(p=>(!tag||(p.tags||[]).includes(tag))&&(!q||[p.t,p.ex,LLmd.plain(p.body),...(p.tags||[])].join(" ").toLowerCase().includes(q)));
  $("status").textContent=q||tag?`Знайдено: ${list.length}`:"";
  $("grid").innerHTML=list.length?list.map((p,i)=>card(p,i===0&&!q&&!tag&&list.length>2)).join(""):`<div class="empty">${ALL.length?"Нічого не знайдено.":"Перші статті вже готуються. Зазирніть трохи згодом."}</div>`}

function renderPost(id){const p=ALL.find(x=>x.id===id);
  if(!p){$("post").innerHTML=`<div class="band"><div class="wrap"><div class="empty">Такої статті немає. <a href="#statti">До блогу</a></div></div></div>`;return}
  const h=hsh(p.id),more=ALL.filter(x=>x.id!==p.id&&(x.tags||[]).some(t=>(p.tags||[]).includes(t))).concat(ALL.filter(x=>x.id!==p.id)).filter((x,i,a)=>a.indexOf(x)===i).slice(0,3);
  $("post").innerHTML=`<header class="phead grad ${GR[h%3]}"><div class="wrap"><div class="crumbs"><a href="#statti">Блог</a><span>/</span><span>${fdate(p.date)}</span></div>
    <h1 class="neon">${esc(p.t)}</h1>${p.ex?`<p class="lead2">${esc(p.ex)}</p>`:""}</div></header>
  <div class="band"><div class="wrap"><article class="article">
    ${okImg(p.img)?`<div class="cover">${FR(IMG+p.img)}</div>`:""}
    <div class="prose">${LLmd.render(p.body,IMG)}</div>
    <div class="pfoot">${(p.tags||[]).length?`<div class="gtags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:"<span style='margin-right:auto'></span>"}
      <button class="eb" id="share">Скопіювати посилання</button><a class="btn" href="mailto:Ksenia.yemshyna@gmail.com?subject=${encodeURIComponent("Блог: "+p.t)}">Написати авторці</a></div>
  </article>
  ${more.length?`<div class="related"><div class="lab">Читайте також</div><div class="pgrid" style="margin-top:14px">${more.map(x=>card(x)).join("")}</div></div>`:""}
  <p class="article" style="margin-top:30px"><a class="btn ghost" href="#statti">← Усі статті</a></p></div></div>`;
  $("share").onclick=()=>navigator.clipboard.writeText(location.href).then(()=>toast("Посилання скопійовано"),()=>toast("Не вдалося скопіювати"))}

function route(){const h=decodeURIComponent(location.hash.slice(1)),isP=h.startsWith("p-");
  document.querySelector('[data-view="list"]').classList.toggle("on",!isP);document.querySelector('[data-view="post"]').classList.toggle("on",isP);
  if(isP){renderPost(h.slice(2));window.scrollTo(0,0);document.title=(ALL.find(x=>x.id===h.slice(2))||{t:"Блог"}).t+" · learnlab.digital"}
  else{renderList();document.title="Блог · learnlab.digital"}}
window.addEventListener("hashchange",route);
document.addEventListener("click",e=>{const t=e.target.closest("[data-tag]");if(t){tag=t.dataset.tag;renderList()}});
$("q").addEventListener("input",e=>{q=e.target.value.trim().toLowerCase();renderList()});

ALL=Object.entries(window.LEARNLAB_PREVIEW_STATE?.posts||{}).map(([id,p])=>({...p,id})).filter(p=>p.t&&!p.hidden).sort((a,b)=>((!!b.pin)-(!!a.pin))||String(b.date).localeCompare(String(a.date)));
route();
}
