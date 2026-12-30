/* Блог learnlab.digital
   Дані: спільне сховище ../api/api.php (статті й підказки пишуться в адмінці, розділ «Блог»)
   kind: "article" (стаття) або "tip" (підказка з кроками) */
{
const API="../api/state.json",IMG="https://learnlab.digital/api/";
const $=id=>document.getElementById(id);
const esc=LLmd.esc;
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(String(p||""));
const okPdf=p=>/^uploads\/[a-f0-9]{16}\.pdf$/.test(String(p||""));
const hsh=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const CH=["sparkles","orbit","star-orbit","torus","cube","rings","chain","hand"],GR=["g-teal","g-mix","g-or"];
const TLOOK={dumky:["sparkles","g-teal"],hrupy:["rings","g-or"],hra:["cube","g-mix"],materialy:["chain","g-teal"]};
const MON=["січня","лютого","березня","квітня","травня","червня","липня","серпня","вересня","жовтня","листопада","грудня"];
const fdate=d=>{const m=String(d||"").match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?`${+m[3]} ${MON[+m[2]-1]} ${m[1]}`:""};
const FR=src=>`<span class="fr"><img class="fb" src="${src}" alt="" aria-hidden="true" loading="lazy"><img class="fm" src="${src}" alt="" loading="lazy"></span>`;
const exOf=p=>p.ex||(()=>{const t=LLmd.plain(p.body);return t.length>200?t.slice(0,200).replace(/\s\S*$/,"")+"…":t})();
const cnt=n=>n+" "+(n%10===1&&n%100!==11?"підказка":n%10>1&&n%10<5&&(n%100<10||n%100>20)?"підказки":"підказок");
const toast=m=>{const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove("show"),2600)};
let ALL=[],TASK={},PRICE={};
const F={q:"",task:"",kind:"",tool:"",tag:"",free:false,mine:false},F0={...F};
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem("ll-nabir")||"[]"))}catch(e){}
const keep=()=>{try{localStorage.setItem("ll-nabir",JSON.stringify([...saved]))}catch(e){}};
const isTip=p=>p.kind==="tip",by=id=>ALL.find(p=>p.id===id);

const BASE=p=>p._b||IMG;
const pic=(p,cls)=>{const h=hsh(p.id);return okImg(p.img)?`<div class="${cls}">${FR(BASE(p)+p.img)}</div>`:`<div class="${cls} grad ${GR[h%3]}"><img class="ch" src="../assets/img/${CH[h%CH.length]}.webp" alt=""></div>`};
const saveBtn=p=>`<button class="save" type="button" data-save="${esc(p.id)}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id)?"У наборі":"У мій набір"}</button>`;
const tipMeta=p=>[p.min?`${p.min} хв`:"",PRICE[p.price]?PRICE[p.price].toLowerCase():""].filter(Boolean).join(" · ");
const card=(p,wide)=>`<article class="pcard${wide?" wide":""}">${pic(p,"pic")}<div class="bd"><div class="top1"><span>${isTip(p)?esc(p.tool||"Підказка"):"Стаття"}</span>${p.pin?`<span class="pin">важливе</span>`:""}</div>
<h3><a href="#p-${encodeURIComponent(p.id)}">${esc(p.t)}</a></h3><p>${esc(exOf(p))}</p><div class="ft"><span>${isTip(p)?esc(tipMeta(p)):fdate(p.date)}</span>${wide?"":saveBtn(p)}</div></div></article>`;
const embed=id=>{const p=by(id);return p?`<div class="emb">${pic(p,"im")}<div><a href="#p-${encodeURIComponent(p.id)}">${esc(p.t)}</a><p>${isTip(p)?esc([p.tool,tipMeta(p)].filter(Boolean).join(" · ")):"Стаття"}</p></div></div>`:""};

function renderList(){
  const tips=ALL.filter(isTip),arts=ALL.filter(p=>!isTip(p)),tools=[...new Set(tips.map(p=>p.tool).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"uk")),tags=[...new Set(ALL.flatMap(p=>p.tags||[]))].sort((a,b)=>a.localeCompare(b,"uk"));
  const used=Object.entries(TASK).map(([k,t])=>[k,t,tips.filter(p=>(p.task||[]).includes(k)).length]).filter(x=>x[2]);
  $("taskbox").hidden=!used.length;
  $("tasks").innerHTML=used.map(([k,t,n])=>`<button type="button" class="task grad ${(TLOOK[k]||["","g-teal"])[1]}" data-task="${k}" aria-pressed="${F.task===k}"><img src="../assets/img/${(TLOOK[k]||["orbit"])[0]}.webp" alt=""><b>${esc(t)}</b><span>${cnt(n)}</span></button>`).join("");
  $("kinds").hidden=!(tips.length&&arts.length);
  $("kinds").innerHTML=[["","Усе"],["tip","Підказки"],["article","Статті"]].map(([k,t])=>`<button type="button" data-kind="${k}" aria-pressed="${F.kind===k}">${t}</button>`).join("");
  const opts=(el,all,list,v)=>{el.hidden=list.length<2;el.innerHTML=`<option value="">${all}</option>`+list.map(t=>`<option${t===v?" selected":""}>${esc(t)}</option>`).join("")};
  opts($("tool"),"Усі інструменти",tools,F.tool);opts($("tag"),"Усі теми",tags,F.tag);
  $("free").hidden=!tips.some(p=>p.price==="free");$("mine").hidden=!ALL.length;
  $("free").setAttribute("aria-pressed",F.free);$("mine").setAttribute("aria-pressed",F.mine);
  const mineN=ALL.filter(p=>saved.has(p.id)).length;$("mine").textContent="Мій набір"+(mineN?` (${mineN})`:"");
  const on=Object.values(F).some(Boolean),words=F.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list=ALL.filter(p=>{
    const hay=[p.t,p.ex,p.tool,LLmd.plain(p.body),p.need,...(p.tags||[]),...(p.task||[]).map(k=>TASK[k]),...(p.steps||[]).map(s=>s.t+" "+s.x)].join(" ").toLowerCase();
    return(!F.kind||(F.kind==="tip")===isTip(p))&&(!F.task||(p.task||[]).includes(F.task))&&(!F.tool||p.tool===F.tool)&&(!F.tag||(p.tags||[]).includes(F.tag))&&(!F.free||(isTip(p)&&p.price==="free"))&&(!F.mine||saved.has(p.id))&&words.every(w=>hay.includes(w.length>5?w.slice(0,-2):w))});
  $("status").innerHTML=on?`Знайдено: ${list.length} <button type="button" data-reset>Скинути відбір</button>`:"";
  $("grid").innerHTML=list.length?list.map((p,i)=>card(p,i===0&&!on&&list.length>2&&(p.pin||!isTip(p)))).join(""):`<div class="empty">${!ALL.length?"Перші матеріали вже готуються. Зазирніть трохи згодом.":F.mine&&!mineN?"У наборі ще порожньо. Натисніть «У мій набір» на картці, і матеріал чекатиме тут.":"За цим відбором нічого немає. Спробуйте інше слово або скиньте відбір."}</div>`}

const head=(p,extra)=>`<header class="ph"><div class="tx"><a class="bk" href="#statti">← До блогу</a><h1>${esc(p.t)}</h1>${p.ex?`<p>${esc(p.ex)}</p>`:""}<div class="acts">${extra}</div></div>${pic(p,"im")}</header>`;
const tagsHtml=p=>(p.tags||[]).length?`<div class="gtags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:"";
const near=p=>ALL.filter(x=>x!==p).map(x=>[x,(isTip(x)===isTip(p)?1:0)+(x.task||[]).filter(k=>(p.task||[]).includes(k)).length*3+(x.tags||[]).filter(k=>(p.tags||[]).includes(k)).length*2]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
const more=p=>{const m=near(p);return m.length?`<div class="nx"><h2>Ще до теми</h2><div class="pgrid">${m.map(x=>card(x)).join("")}</div></div>`:""};
const up1=s=>s?s[0].toUpperCase()+s.slice(1):"";

function tip(p){const fx=[["Інструмент",p.tool],["Підготовка",p.min?`близько ${p.min} хв`:""],["Вартість",PRICE[p.price]],["Що потрібно",up1(p.need)]].filter(x=>x[1]);
  return head(p,`${(p.steps||[]).length?`<button class="btn" type="button" data-go="kroky">До кроків</button>`:""}${saveBtn(p)}`)+
  `<div class="tfacts"><dl>${fx.map(([a,b])=>`<div${a==="Що потрібно"?' class="nd"':""}><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div>
  <div class="band"><div class="wrap">${p.body?`<div class="prose" style="margin-bottom:28px">${LLmd.render(p.body,IMG,embed)}</div>`:""}
  <ol class="steps" id="kroky">${(p.steps||[]).map(s=>`<li${okImg(s.img)?"":' class="noimg"'}><div>${s.t?`<h2>${esc(s.t)}</h2>`:""}${LLmd.render(s.x,IMG)}</div>${okImg(s.img)?`<figure><img src="${IMG+s.img}" alt="${esc("Зображення до кроку: "+s.t)}" loading="lazy"></figure>`:""}</li>`).join("")}</ol>
  ${(p.warn||[]).length?`<div class="mind"><h2>На що зважити</h2><ul>${p.warn.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}
  <div class="more">${okPdf(p.pdf)?`<a class="btn" href="${IMG+p.pdf}" download="${esc(p.id)}.pdf">Інструкція PDF</a>`:""}<button class="btn ghost" type="button" data-copy="${esc(p.id)}">Скопіювати посилання</button>${p.src?`<a href="${esc(p.src)}" target="_blank" rel="noopener">Офіційна довідка${p.srct?": "+esc(p.srct):""}</a>`:""}</div>
  ${tagsHtml(p)}${more(p)}</div></div>`}

/* стаття (оновлення 11): градієнтна шапка з датою й автором, темне тло, помаранчеві цитати й маркери */
const article=p=>{const b=BASE(p),h=hsh(p.id);
  const cov=okImg(p.img)?`<img class="acov" src="${b+p.img}" alt="" width="1600" height="900" fetchpriority="high">`:`<div class="acov grad ${GR[h%3]}"><img class="ch" src="../assets/img/${CH[h%CH.length]}.webp" alt=""></div>`;
  return`<header class="ah"><div class="ahw"><div class="aht"><a class="bk" href="#statti">← До блогу</a><h1>${esc(p.t)}</h1>
    <p class="ameta">${[fdate(p.date),esc(p.au||"Ксенія Ємшина-Гоцко")].filter(Boolean).join(" · ")}</p></div>${cov}</div></header>
  <div class="adark"><article class="prose aprose">${LLmd.render(p.body,b,embed)}</article>
  <div class="aft">${tagsHtml(p)}<div class="more"><button class="btn" type="button" data-copy="${esc(p.id)}">Скопіювати посилання</button><a href="mailto:Ksenia.yemshyna@gmail.com?subject=${encodeURIComponent("Блог: "+p.t)}">Написати авторці</a></div>${more(p)}</div></div>`};

let pos=0,was="";
function route(){let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
  const isP=h.startsWith("p-"),p=isP?by(h.slice(2)):null;
  if(was==="list"&&isP)pos=scrollY;
  document.querySelector('[data-view="list"]').classList.toggle("on",!isP);document.querySelector('[data-view="post"]').classList.toggle("on",isP);
  if(isP){$("post").innerHTML=p?(isTip(p)?tip(p):article(p)):`<div class="band"><div class="wrap"><div class="empty">Такого матеріалу немає. <a href="#statti">До блогу</a></div></div></div>`;scrollTo({top:0,behavior:"instant"});document.title=(p||{t:"Блог"}).t+" · learnlab.digital"}
  else{renderList();document.title="Блог · learnlab.digital";if(was==="post")setTimeout(()=>scrollTo({top:pos,behavior:"instant"}),0)}
  was=isP?"post":"list"}
window.addEventListener("hashchange",route);
const refocus=s=>{const b=document.querySelector(s);if(b)b.focus({preventScroll:true})};
document.addEventListener("click",e=>{const b=e.target.closest("button[data-go],[data-task],[data-kind],[data-reset],[data-save],[data-copy],#free,#mine");if(!b)return;const d=b.dataset;
  if("go" in d)$(d.go).scrollIntoView({behavior:"smooth"});
  else if("task" in d){F.task=F.task===d.task?"":d.task;renderList();$("bbar").scrollIntoView({behavior:"smooth",block:"center"});refocus(`[data-task="${d.task}"]`)}
  else if("kind" in d){F.kind=d.kind;renderList();refocus(`[data-kind="${d.kind}"]`)}
  else if("reset" in d){Object.assign(F,F0);$("q").value="";renderList()}
  else if("save" in d){const k=d.save;saved.has(k)?saved.delete(k):saved.add(k);keep();const on=saved.has(k);
    document.querySelectorAll("[data-save]").forEach(x=>{if(x.dataset.save===k){x.setAttribute("aria-pressed",on);x.textContent=on?"У наборі":"У мій набір"}});toast(on?"Додано до набору":"Прибрано з набору");if(was==="list")renderList()}
  else if("copy" in d)navigator.clipboard.writeText(new URL("s.php?p="+d.copy,location.href.split("#")[0]).href).then(()=>toast("Посилання скопійовано"),()=>toast("Не вдалося скопіювати"));
  else{F[b.id]=!F[b.id];renderList()}});
$("q").addEventListener("input",e=>{F.q=e.target.value.trim();renderList()});
$("tool").addEventListener("change",e=>{F.tool=e.target.value;renderList()});
$("tag").addEventListener("change",e=>{F.tag=e.target.value;renderList()});

(async()=>{
  for(const [u,pick] of [[API,j=>j&&j.ok&&j.state],["../api/defaults.json",j=>j]]){
    try{const r=await fetch(u,{cache:"no-store"});if(!r.ok)continue;const st=pick(await r.json());
      if(st&&st.posts){TASK=(st.tax||{}).task||{};PRICE=(st.tax||{}).price||{};
        ALL=Object.entries(st.posts).map(([id,p])=>({...p,id})).filter(p=>p.t&&!p.hidden).sort((a,b)=>((!!b.pin)-(!!a.pin))||String(b.date).localeCompare(String(a.date)));break}}catch(e){}}
  route();
})();
}
