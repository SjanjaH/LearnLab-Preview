/* learnlab.digital · простий текстовий формат для статей блогу (спільний для сайту й адмінки)
   ## Заголовок   ### Підзаголовок   - пункт списку   1. нумерований пункт   > цитата
   **жирний**  *курсив*  [текст](https://посилання)  ![підпис](uploads/фото.jpg)
   рядок, що містить лише посилання на YouTube чи Vimeo, стає вбудованим відео
   кілька рядків ![…](…) поспіль стають каруселлю, рядок [[код]] вставляє картку підказки чи статті */
window.LLmd=(function(){
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okImg=p=>/^uploads\/[a-f0-9]{16}\.(jpg|png|webp)$/.test(p);
function vid(u){let m=u.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})\S*$/);
  if(m)return`https://www.youtube-nocookie.com/embed/${m[1]}`;m=u.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)\S*$/);return m?`https://player.vimeo.com/video/${m[1]}`:""}
function inline(t){t=esc(t);
  t=t.replace(/\[([^\]]+)\]\(((?:https:\/\/|mailto:|#)[^\s)]+)\)/g,(_,a,u)=>`<a href="${u}"${u.startsWith("https")?' target="_blank" rel="noopener"':""}>${a}</a>`);
  t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g,"$1<em>$2</em>");
  return t}
const IM=/^!\[([^\]]*)\]\((uploads\/[a-f0-9]{16}\.(?:jpg|png|webp))(?:\s+"([^"]*)")?\)$/;
/* ![опис](фото) — опис і видно під фото, і читає програма для незрячих;
   ![опис](фото "підпис") — опис лише для незрячих, під фото підпис; "" — без підпису */
const cap=m=>m[3]!==undefined?m[3]:m[1];
function render(src,imgBase,embed){const L=String(src||"").replace(/\r/g,"").split("\n"),o=[];let i=0;
  while(i<L.length){const l=L[i],t=l.trim();
    if(!t){i++;continue}
    let m;
    if((m=t.match(/^(#{2,3})\s+(.+)$/))){o.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`);i++;continue}
    if(IM.test(t)&&IM.test((L[i+1]||"").trim())){const it=[];while(i<L.length&&(m=L[i].trim().match(IM))){it.push(m);i++}
      o.push(`<div class="slides" role="group" aria-label="Карусель"><div class="sltr" tabindex="0">${it.map((s,n)=>`<figure><img src="${imgBase+s[2]}" alt="${esc(s[1]||"Слайд "+(n+1))}" loading="lazy">${cap(s)?`<figcaption>${esc(cap(s))}</figcaption>`:""}</figure>`).join("")}</div><div class="slnav"><button type="button" data-sl="-1" aria-label="Попередній слайд">←</button><span>Слайдів: ${it.length}, гортайте</span><button type="button" data-sl="1" aria-label="Наступний слайд">→</button></div></div>`);continue}
    if((m=t.match(/^\[\[([a-z0-9_-]{1,40})\]\]$/i))){o.push(embed?embed(m[1]):"");i++;continue}
    if((m=t.match(IM))&&okImg(m[2])){
      o.push(`<figure><img src="${imgBase+m[2]}" alt="${esc(m[1])}" loading="lazy">${cap(m)?`<figcaption>${esc(cap(m))}</figcaption>`:""}</figure>`);i++;continue}
    if(vid(t)){o.push(`<div class="video"><iframe src="${vid(t)}" title="Відео" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`);i++;continue}
    if(/^[-•]\s+/.test(t)){const it=[];while(i<L.length&&/^[-•]\s+/.test(L[i].trim())){it.push(L[i].trim().replace(/^[-•]\s+/,""));i++}o.push(`<ul>${it.map(x=>`<li>${inline(x)}</li>`).join("")}</ul>`);continue}
    if(/^\d+[.)]\s+/.test(t)){const it=[];while(i<L.length&&/^\d+[.)]\s+/.test(L[i].trim())){it.push(L[i].trim().replace(/^\d+[.)]\s+/,""));i++}o.push(`<ol>${it.map(x=>`<li>${inline(x)}</li>`).join("")}</ol>`);continue}
    if(/^>\s?/.test(t)){const it=[];while(i<L.length&&/^>\s?/.test(L[i].trim())){it.push(L[i].trim().replace(/^>\s?/,""));i++}o.push(`<blockquote>${it.map(inline).join("<br>")}</blockquote>`);continue}
    const p=[];while(i<L.length&&L[i].trim()&&!/^(#{2,3}\s|[-•]\s|\d+[.)]\s|>|!\[|\[\[)/.test(L[i].trim())&&!vid(L[i].trim())){p.push(L[i].trim());i++}
    if(!p.length){p.push(t);i++}
    o.push(`<p>${p.map(inline).join("<br>")}</p>`)}
  return o.join("\n")}
function plain(src){return String(src||"").replace(/\[\[[^\]]*\]\]/g,"").replace(/!\[[^\]]*\]\([^)]*\)/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[#*>]/g,"").replace(/^\s*[-•]\s+/gm,"").replace(/\s+/g," ").trim()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-sl]");if(!b)return;const t=b.closest(".slides").querySelector(".sltr"),f=t.querySelector("figure");t.scrollBy({left:(f.offsetWidth+14)*b.dataset.sl,behavior:"smooth"})});
return{render,plain,esc}})();
