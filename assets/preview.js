/* Local-only navigation for GitHub Pages and file:// preview. */
(()=>{
const root=new URL('../',document.currentScript.src);
function rewrite(a){
 if(!a.matches?.('a[href]'))return;
 const href=a.getAttribute('href');if(!href||!/^https:\/\//i.test(href))return;
 let u;try{u=new URL(href)}catch{return}
 const host=u.hostname.toLowerCase();
 let path;
 if(host==='cyfrobox.learnlab.digital')path='cyfrobox/'+u.pathname.replace(/^\//,'');
 else if(host==='nekorporatyv.learnlab.digital')path='nekorporatyv/'+u.pathname.replace(/^\//,'');
 else if(host==='learnlab.digital'||host==='www.learnlab.digital')path=u.pathname.replace(/^\//,'');
 else return;
 if(path.startsWith('api/'))return;
 if(path&&!path.endsWith('/')&&!path.split('/').pop().includes('.'))path+='/';
 if(root.protocol==='file:'&&(path===''||path.endsWith('/')))path+='index.html';
 a.href=new URL(path+u.search+u.hash,root).href;
}
function scan(el){if(el.nodeType!==1)return;rewrite(el);el.querySelectorAll('a[href]').forEach(rewrite)}
function localFileLinks(){
 if(root.protocol!=='file:')return;
 document.querySelectorAll('a[href]').forEach(a=>{
 const href=a.getAttribute('href');if(!href||href.startsWith('#')||/^[a-z]+:/i.test(href))return;
 const u=new URL(href,location.href);if(u.pathname.endsWith('/')){u.pathname+='index.html';a.href=u.href}
 })
}
function ready(){
 scan(document.body);localFileLinks();
 new MutationObserver(records=>{for(const record of records){if(record.type==='attributes')rewrite(record.target);for(const el of record.addedNodes)scan(el)}localFileLinks()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready,{once:true}):ready();
})();
