// header on every page: the menu, and which section you are in
(()=>{const hd=document.getElementById('hd'),mb=document.getElementById('mb'),mn=document.getElementById('mn'),here=document.getElementById('here'),root=document.documentElement;root.classList.add('js');if(!hd)return;
const rest=[...document.body.children].filter(e=>e!==hd&&e!==mn&&e.tagName!=='SCRIPT');
const set=o=>{mn.hidden=!o;mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';root.classList.toggle('lock',o);rest.forEach(e=>e.inert=o)};
mb.onclick=()=>set(mn.hidden);
// close before the browser jumps to the section, so the page can move
mn.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});hd.addEventListener('click',e=>{if(e.target.closest('a')&&!mn.hidden)set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hidden){set(false);mb.focus()}});matchMedia('(min-width:1181px)').addEventListener('change',()=>set(false));addEventListener('pageshow',()=>set(false));
const links=[...hd.querySelectorAll('nav a'),...mn.querySelectorAll('nav a')],name=Object.fromEntries(links.map(a=>[a.hash.slice(1),a.textContent])),secs=[...document.querySelectorAll('main>section[id]')];
if(!secs.length){const c=links.find(a=>a.getAttribute('aria-current'));hd.classList.add('past');here.textContent=c?c.textContent:'Mingle Dots';return}
let was,tick=0;const spy=()=>{tick=0;const y=hd.offsetHeight+innerHeight*.3;let id=secs[0].id;for(const s of secs)if(s.getBoundingClientRect().top<=y)id=s.id;if(innerHeight+scrollY>=root.scrollHeight-4)id=secs[secs.length-1].id;if(id===was)return;was=id;
 links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));hd.classList.toggle('past',id!=='top');here.textContent=name[id]||(id==='get'?'Get the app':'')};
addEventListener('scroll',()=>{if(!tick)tick=requestAnimationFrame(spy)},{passive:true});addEventListener('resize',spy);spy()})();
