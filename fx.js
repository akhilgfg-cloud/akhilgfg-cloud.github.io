// The gold dot. It drops into a section once, touches things, and they come alive. Words are always readable without it.
(()=>{const still=matchMedia('(prefers-reduced-motion: reduce)').matches,$=(q,r=document)=>r.querySelector(q),A=(q,r=document)=>[...r.querySelectorAll(q)],wait=(b,ms)=>new Promise(r=>{if(b.off)return r();const t=setTimeout(r,ms);b.stops.push(()=>{clearTimeout(t);r()})});
const card=$('.fcard')&&window.foundingCard?.($('.fcard'),{auto:still});
if(card){const f=$('.eng'),i=$('input',f);let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{const n=i.value.trim().slice(0,22);card.name(n);try{sessionStorage.removeItem('md_name')}catch{}},220)};f.onsubmit=e=>{e.preventDefault();i.blur()};$('.turn').onclick=()=>card.flip();try{sessionStorage.removeItem('md_name')}catch{}}
if(still)return;
const OUT='cubic-bezier(.2,1.5,.4,1)',an=(e,k,o)=>e?.animate(k,{duration:600,easing:'ease-out',...o});
const squash=(e,o={})=>an(e,[{scale:'1 1'},{scale:'1.16 .72',offset:.18},{scale:'.93 1.12',offset:.48},{scale:'1.03 .97',offset:.74},{scale:'1 1'}],{duration:620,...o}),jump=(e,h=26,d=0)=>an(e,[{translate:'0 0',scale:'1.1 .86'},{translate:`0 ${-h}px`,scale:'.94 1.08',offset:.42},{translate:'0 0',scale:'1.08 .9',offset:.82},{translate:'0 0',scale:'1 1'}],{duration:620,delay:d});
const at=(s,e,x=.5,y=0)=>{const a=s.getBoundingClientRect(),b=e.getBoundingClientRect();return[b.left-a.left+b.width*x,b.top-a.top+b.height*y]};
const impact=(s,x,y)=>{const e=document.createElement('b');e.className='hitring';e.style.cssText=`left:${x}px;top:${y}px`;s.append(e);e.animate([{transform:'scale(.35)',opacity:.95},{transform:'scale(1.5)',opacity:0}],{duration:540,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>e.remove()};
const burst=(s,[x,y],n=12,C=['#FFC24D','#E85A88','#8E4FA0','#3D8BD9','#5FD39A'])=>{for(let i=0;i<n;i++){const e=document.createElement('b');e.className='bit';e.style.cssText=`left:${x}px;top:${y}px;background:${C[i%C.length]};scale:${.5+Math.random()*.7}`;s.append(e);const a=-Math.PI*(.12+.76*i/(n-1)),v=90+Math.random()*110,X=Math.cos(a)*v,Y=Math.sin(a)*v;an(e,[{transform:'none'},{transform:`translate(${X*.7}px,${Y}px)`,offset:.42,easing:'ease-in'},{transform:`translate(${X*1.25}px,${Y*.1+150}px) scale(0)`}],{duration:950+Math.random()*350}).onfinish=()=>e.remove()}};
class Dot{constructor(s){this.s=s;this.off=false;this.stops=[];this.e=document.createElement('div');this.e.className='dot';this.e.innerHTML='<i></i>';s.append(this.e);this.p=[-99,-99];this.set(-99,-99)}
 set(x,y,st=1){this.p=[x,y];this.e.style.transform=`translate3d(${x}px,${y}px,0)`;this.e.firstChild.style.transform=st===1?'':`scale(${1/Math.sqrt(st)},${st})`}
 // a hop that obeys gravity: up in an arc, faster on the way down, stretched by its speed
 hop(x,y,h=90,d){if(this.off)return Promise.resolve();const[a,b]=this.p;d=d||Math.min(720,330+Math.hypot(x-a,y-b)*.42);return new Promise(r=>{let raf;const t0=performance.now(),up=Math.min(b,y)-h,f=t=>{if(this.off)return r();const k=Math.min(1,(t-t0)/d),u=Math.sqrt(Math.max(0,b-up)),w=Math.sqrt(Math.max(0,y-up)),q=u/(u+w||1),Y=k<q?up+(b-up)*((q-k)/q)**2:up+(y-up)*((k-q)/(1-q||1))**2;this.set(a+(x-a)*(k*k*(3-2*k)),Y,1+Math.min(.3,Math.abs(k-q)*.42));if(k<1)raf=requestAnimationFrame(f);else{this.set(x,y);impact(this.s,x,y);an(this.e.firstChild,[{scale:'1.35 .62'},{scale:'.92 1.1'},{scale:'1 1'}],{duration:260});r()}};raf=requestAnimationFrame(f);this.stops.push(()=>{cancelAnimationFrame(raf);r()})})}
 drop(x,y){this.set(x-40,Math.min(y-420,-40));return this.hop(x,y,0,620)}
 gone(){an(this.e.firstChild,[{scale:'1'},{scale:'1.5',offset:.3},{scale:'0'}],{duration:220,fill:'forwards'}).onfinish=()=>this.e.remove()}}
// one scene per section: ready() sets the stage, play() is the show, end() is how it always finishes
const scene=(s,trig,{ready,play,end,threshold=.3,rootMargin})=>{if(!s||!trig)return;let state=0,b,tm;ready?.();const fin=()=>{if(state===2)return;state=2;b?.e.remove();end?.()};
 new IntersectionObserver(q=>{const on=q[q.length-1].isIntersecting;clearTimeout(tm);if(on&&!state)tm=setTimeout(async()=>{state=1;b=new Dot(s);try{await play(b)}catch(e){console.warn(e)}if(!b.off){state=2;end?.()}},140)},{threshold,rootMargin}).observe(trig);
 new IntersectionObserver(q=>{if(!q[q.length-1].isIntersecting&&state===1){b.off=true;b.stops.forEach(f=>f());fin()}}).observe(s)};
// how it works: it lands on each number, and the phone lying flat in front of it is knocked upright
{const s=$('#how'),P=A('.ph'),up=p=>{if(!p.classList.contains('flat'))return;p.classList.remove('flat');setTimeout(()=>p.classList.add('live'),1000)},hit=p=>{an(p,[{scale:'1 1'},{scale:'1.12 .74',offset:.2},{scale:'.95 1.08',offset:.5},{scale:'1 1'}],{duration:640,pseudoElement:'::before'});up(p)},top=p=>{const[x,y]=at(s,p,0,0);return[x+Math.min(80,p.offsetWidth*.24),y+(innerWidth>900?36:24)]};
 const wide=()=>innerWidth>900,show=L=>({ready:()=>L.forEach(p=>p.classList.add('flat')),end:()=>L.forEach(up),play:async b=>{for(const[i,p]of L.entries()){const[x,y]=top(p);if(!i)await b.drop(x,y);else await b.hop(x,y,120,620);if(b.off)return;hit(p);await wait(b,170)}const p=L[L.length-1],[x,y]=at(s,p,1,.2);await b.hop(x-20,y-10,90);b.gone()}});
 if(wide())scene(s,P[1],show(P));else P.forEach(p=>scene(s,p,show([p])));
 P.forEach(p=>{const l=p.closest('li');l.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=p.getBoundingClientRect();p.style.setProperty('--py',((e.clientX-r.left)/r.width-.5)*34+'deg');p.style.setProperty('--px',(.5-(e.clientY-r.top)/r.height)*22+'deg')};l.onpointerleave=()=>{p.style.setProperty('--py','0deg');p.style.setProperty('--px','0deg')}})}
// try it: the ball hits you, pulls your hours open in one smooth motion, then lands on the overlap
{const s=$('#try'),T=window.tryTool,tool=$('#tool');if(T)scene(s,$('.gr'),{threshold:.55,rootMargin:'0px 0px -6% 0px',ready:()=>{if(!T.used())T.set(5,6)},end:()=>{tool.classList.remove('auto');if(!T.used())T.set(6.5,8.5)},play:async b=>{
 if(T.used()){b.gone();return}
 const me=$('.me'),h=$('#h1'),tr=$('#tr'),ov=$('#ov'),lab=$('#ovlab');
 await b.drop(...at(s,me,.5,0));if(b.off)return;squash(me);await wait(b,300);
 const go=()=>at(s,h,.5,.08);await b.hop(...go(),72,560);if(b.off||T.used())return;
 squash(h,{duration:420});
 const sr=s.getBoundingClientRect(),trr=tr.getBoundingClientRect(),baseX=trr.left-sr.left,baseY=go()[1];
 tool.classList.add('auto');
 await new Promise(r=>{const t0=performance.now(),dur=1650,f=t=>{if(b.off||T.used())return r();const k=Math.min(1,(t-t0)/dur),e=k<.5?4*k*k*k:1-((-2*k+2)**3)/2;
   T.set(5+1.5*e,6+2.5*e);b.set(baseX+trr.width*(2.5*e)/6,baseY-Math.sin(k*Math.PI)*12,1+Math.sin(k*Math.PI)*.08);
   if(k<1)requestAnimationFrame(f);else r()};requestAnimationFrame(f)});
 tool.classList.remove('auto');if(b.off||T.used())return;T.set(6.5,8.5);
 await wait(b,220);
 await b.hop(...at(s,ov,.5,0),84,620);if(b.off)return;
 an(ov,[{transform:'scale(1)',opacity:1},{transform:'scale(1.035,1.012)',opacity:1,offset:.4},{transform:'scale(1)',opacity:1}],{duration:560,easing:'cubic-bezier(.22,1,.36,1)'});
 an(lab,[{transform:'translateX(-50%) scale(.7)'},{transform:'translateX(-50%) scale(1.14)',offset:.45},{transform:'translateX(-50%) scale(1)'}],{duration:560,easing:'cubic-bezier(.22,1.4,.36,1)'});
 A('.rw:not(.no) img').forEach((e,i)=>jump(e,24,i*90));squash($('#res b'));burst(s,b.p,10);
 await wait(b,620);b.gone()}})}
// circles: every icon reacts in its own way, and again when you touch it
{const s=$('#circles'),I=A('.cg img'),D={pin:e=>an(e,[{rotate:'0deg'},{rotate:'-26deg'},{rotate:'20deg'},{rotate:'-12deg'},{rotate:'6deg'},{rotate:'0deg'}],{duration:1100}),
 grad:e=>an(e,[{translate:'0 0',rotate:'0deg'},{translate:'0 -86px',rotate:'200deg',offset:.45},{translate:'0 0',rotate:'360deg',offset:.86},{translate:'0 0',rotate:'360deg'}],{duration:950}),bottle:e=>an(e,[{rotate:'0deg'},{rotate:'150deg',translate:'0 -30px',offset:.35},{rotate:'165deg',translate:'0 -30px',offset:.6},{rotate:'0deg'}],{duration:1100}),
 laptop:e=>an(e,[{transform:'none'},{transform:'perspective(300px) rotateX(86deg)',offset:.3},{transform:'perspective(300px) rotateX(-14deg)',offset:.7},{transform:'none'}],{duration:900}),rocket:e=>an(e,[{translate:'0 0',opacity:1},{translate:'-10px 9px',offset:.14},{translate:'150px -170px',opacity:0,offset:.5},{translate:'-70px 80px',opacity:0,offset:.51},{translate:'0 0',opacity:1}],{duration:1500,easing:'ease-in-out'}),
 paws:e=>an(e,[{translate:'0 0',rotate:'0deg'},{translate:'12px -14px',rotate:'16deg'},{translate:'26px 0',rotate:'-10deg'},{translate:'12px -14px',rotate:'10deg'},{translate:'0 0',rotate:'0deg'}],{duration:1000}),ramen:e=>an(e,[{scale:'1'},{scale:'1.2 .7'},{scale:'.8 1.25'},{scale:'1.1 .86'},{scale:'1'}],{duration:900}),
 books:e=>an(e,[{rotate:'0deg'},{rotate:'62deg',translate:'14px 0',offset:.35},{rotate:'54deg',translate:'14px 0',offset:.6},{rotate:'0deg'}],{duration:1050}),soccer:e=>an(e,[{translate:'0 0',rotate:'0deg'},{translate:'74px -50px',rotate:'360deg',offset:.4},{translate:'0 0',rotate:'0deg',offset:.9},{translate:'0 0'}],{duration:1100}),sun:e=>an(e,[{rotate:'0deg',scale:'1'},{rotate:'180deg',scale:'1.35'},{rotate:'360deg',scale:'1'}],{duration:1300,easing:'ease-in-out'})};
 const act=e=>{const k=e.src.match(/(\w+)\.webp/)[1];if(!e.getAnimations().length)(D[k]||squash)(e)};I.forEach(e=>{e.parentElement.onpointerenter=()=>act(e);e.parentElement.onclick=()=>act(e)});
 const order=innerWidth>900?[0,1,2,3,4,9,8,7,6,5]:[0,1,3,2,4,5,7,6,8,9];scene(s,$('.cg'),{play:async b=>{for(const[n,i]of order.entries()){const p=at(s,I[i],.5,.06);if(!n)await b.drop(...p);else await b.hop(...p,innerWidth>900?70:34,innerWidth>900?400:330);if(b.off)return;act(I[i])}b.gone()}})}
// our story: every bounce sends the next message, and the dot ends up as the head of the logo
{const s=$('#story'),ul=$('.chat ul'),L=A('li',ul),tag=$('.tag'),H=A('.hs',tag);const show=e=>{e.style.visibility='visible'};scene(s,ul,{ready:()=>{ul.classList.add('wait');tag.classList.add('nohead')},end:()=>{L.forEach(show);tag.classList.remove('nohead')},play:async b=>{for(const[i,e]of L.entries()){const t=e.firstElementChild||e,x=e.classList.contains('me')||e.classList.contains('seen')?.9:e.classList.contains('d')?.5:.1,p=at(s,t,x,.15);if(!i)await b.drop(...p);else await b.hop(...p,34,e.classList.contains('d')?700:400);if(b.off)return;show(e);an(e,[{scale:'.2 .1',rotate:x>.5?'14deg':'-14deg'},{scale:'1.12 .9',rotate:'0deg',offset:.45},{scale:'.97 1.05',offset:.72},{scale:'1 1',rotate:'0deg'}],{duration:480});await wait(b,e.classList.contains('d')?420:190)}
 await wait(b,350);const q=$('.hh',tag);await b.hop(...at(s,q,.5,1),110,760);if(b.off)return;tag.classList.remove('nohead');b.e.remove();squash($('svg',tag));H.forEach((e,i)=>jump(e,9,140+i*110))}})}
// safety: it lands on the candle, and the lights come on
{const s=$('#safety'),w=$('.din-w');scene(s,w,{ready:()=>w.classList.add('dark'),end:()=>w.classList.remove('dark'),play:async b=>{await b.drop(...at(s,w,.357,.3));if(b.off)return;w.classList.remove('dark');w.classList.add('lit');b.gone();await wait(b,1500)}})}
// founding members: it melts, and becomes the card
{const s=$('#founders'),c=$('.cw');if(card&&c)scene(s,c,{end:()=>card.forge(),play:async b=>{await b.drop(...at(s,c,.5,.53));if(b.off)return;b.e.remove();card.forge();await wait(b,1500);const d=$('.deal b');if(d){an(d,[{scale:'1',rotate:'0deg'},{scale:'1.45',rotate:'-7deg',offset:.42,easing:'ease-in'},{scale:'.9',rotate:'0deg',offset:.66},{scale:'1.05',offset:.84},{scale:'1'}],{duration:620});an($('.deal'),[{translate:'0 0'},{translate:'-5px 3px'},{translate:'4px -2px'},{translate:'0 0'}],{duration:240,delay:410})}}})
 const f=$('#fr');new IntersectionObserver((q,o)=>{if(q[q.length-1].isIntersecting){o.disconnect();[...f.children].forEach((e,i)=>jump(e,22,i*110))}},{threshold:.6}).observe(f)}
// questions: down the list, spinning every plus
{const s=$('#faq'),Q=A('summary',s);scene(s,Q[2],{play:async b=>{for(const[i,e]of Q.entries()){const p=at(s,e,1,.32);p[0]-=14;if(!i)await b.drop(...p);else await b.hop(...p,16,250);if(b.off)return;an(e,[{transform:'translateY(-50%) rotate(0)'},{transform:'translateY(-50%) rotate(450deg)'}],{duration:800,pseudoElement:'::after',easing:'cubic-bezier(.2,.8,.2,1)'})}b.gone()}})}
// get the app: it lands on the table, the friends pop up like a paper stage, then it presses the button
{const s=$('#get'),p=$('.pic'),g=$('.st',s);scene(s,p,{ready:()=>p.classList.add('flat'),end:()=>p.classList.remove('flat'),play:async b=>{const r=at(s,p,.5,.5);p.classList.contains('flat')&&0;await b.drop(r[0],r[1]);if(b.off)return;p.classList.remove('flat');await b.hop(...at(s,g,.5,0),150,820);if(b.off)return;squash(g);burst(s,b.p,16,['#2C1535','#E85A88','#8E4FA0','#fff','#3D8BD9']);b.gone()}})}
})();
