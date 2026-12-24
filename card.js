// The founding card: a real metal card, drawn with light and reflections. Turn it, flip it, put your name on it.
(()=>{const VS='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const FS=`#version 300 es
precision highp float;uniform vec2 R;uniform float K,W,T;uniform mat3 M;uniform sampler2D A,B;out vec4 o;
const vec2 S=vec2(.793,.5);const float H=.012,C=.007;
float sd2(vec2 p){vec2 q=abs(p)-(S-.075);return length(max(q,0.))+min(max(q.x,q.y),0.)-.075;}
float map(vec3 p){vec2 w=vec2(sd2(p.xy)+C,abs(p.z)-H);float c=min(max(w.x,w.y),0.)+length(max(w,0.))-C;if(K>.999)return c;
 float s=length(p*vec3(1.-.25*K,1.,1.+1.5*K))-.27+.02*sin(9.*p.x+T*9.)*sin(8.*p.y-T*7.)*(1.-K);return mix(s,c,K)*.7;}
float bx(vec3 r,vec3 d,vec3 u,vec2 z,float b){float k=dot(r,d);if(k<=.02)return 0.;vec3 v=cross(d,u);vec2 q=abs(vec2(dot(r,u),dot(r,v))/k)-z;return (1.-smoothstep(-b,b,q.x))*(1.-smoothstep(-b,b,q.y));}
vec3 env(vec3 r,float b){vec3 c=mix(vec3(.035,.012,.05),vec3(.30,.17,.30),smoothstep(-.7,1.,r.y));
 c+=vec3(1.,.93,.84)*2.7*bx(r,normalize(vec3(-.5,.75,.62)),normalize(vec3(.8,.53,0.)),vec2(.62,.2),b);
 c+=vec3(1.,.86,.7)*3.*bx(r,normalize(vec3(.95,.12,.5)),vec3(0.,1.,0.),vec2(1.3,.09),b*.7);
 c+=vec3(.95,.35,.6)*.8*bx(r,normalize(vec3(-.95,-.3,.42)),vec3(0.,1.,0.),vec2(.9,.22),b);
 c+=vec3(1.,.9,.8)*.42*bx(r,vec3(0.,.12,.99),vec3(1.,0.,0.),vec2(.55,.28),.34);
 if(abs(W)<2.)c+=vec3(1.,.95,.85)*3.2*bx(r,normalize(vec3(W,.1*W,1.)),normalize(vec3(.28,1.,0.)),vec2(3.,.05),.05+b*.3);return c;}
float h1(float x){return fract(sin(x*127.1)*43758.5);}
vec3 shade(vec3 p,vec3 rd){vec2 e=vec2(.0026,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
 vec3 gold=vec3(1.,.70,.22),F=gold;float b=.05,br=0.,G=1.;float f=smoothstep(.9,.98,abs(n.z))*smoothstep(.82,1.,K);
 if(f>.0){float s=sign(p.z);vec2 q=vec2(p.x*s,p.y),uv=vec2(q.x/1.586+.5,.5-q.y),d=vec2(1.7/1586.,1.7/1000.);
  vec4 t=s>0.?texture(A,uv):texture(B,uv);
  float l=s>0.?texture(A,uv-vec2(d.x,0.),1.4).r-texture(A,uv+vec2(d.x,0.),1.4).r:texture(B,uv-vec2(d.x,0.),1.4).r-texture(B,uv+vec2(d.x,0.),1.4).r,u=s>0.?texture(A,uv-vec2(0.,d.y),1.4).r-texture(A,uv+vec2(0.,d.y),1.4).r:texture(B,uv-vec2(0.,d.y),1.4).r-texture(B,uv+vec2(0.,d.y),1.4).r;
  float g=t.r,m=t.g*(1.-g),k=h1(floor(uv.y*1000.))-.5,k2=h1(floor(uv.y*430.)+7.)-.5;
  vec3 nn=normalize(vec3((-l)*s*.55,u*.55+(k*.05+k2*.04)*(1.-g),s));
  vec2 c=q-vec2(.345,.02);float a=atan(c.y,c.x);vec3 tn=normalize(vec3(-sin(a)*s,cos(a),0.));nn=normalize(nn+m*tn*.10*(h1(floor(length(c)*420.))-.5));
  n=normalize(mix(n,nn,f));G=g;vec3 yellow=mix(vec3(1.,.80,.20),vec3(1.,.60,.04),clamp(uv.x*.55+uv.y*.45,0.,1.))*(1.+k*.06);vec3 ink=vec3(.09,.03,.12);F=mix(gold,mix(yellow,ink,g),f);F=mix(F,vec3(.62,.30,.01),m*f*.5);b=mix(.05,.16,(1.-g)*f);
  // fine engraving round the big mark: light runs round it like a watch dial
  vec3 v=transpose(M)*-rd,Lh=normalize(v+transpose(M)*normalize(vec3(-.45,.7,.6)));float dl=dot(normalize(Lh.xy*vec2(s,1.)+1e-4),vec2(cos(a),sin(a)));br=m*f*(pow(abs(dl),18.)*.55+.075);G=mix(1.,G,f);}
 vec3 N=M*n,r=reflect(rd,N);vec3 c=(env(r,b)*2.+env(normalize(r+vec3(0.,.10,0.)*b*4.),b)+env(normalize(r-vec3(0.,.10,0.)*b*4.),b))*.25;
 float lm=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(lm*1.15+.42),G*.34);c=mix(c,F*(.82+.42*lm)+gold*br,f*.70);float fr=pow(1.-max(dot(-rd,N),0.),5.);c=c*(F+(1.-F)*fr*.6)+gold*br;return c;}
void main(){vec2 q=(2.*gl_FragCoord.xy-R)/R.y;float f=5.4;vec3 rd=normalize(vec3(q,-f)),ro=vec3(0.,0.,4.2);mat3 I=transpose(M);vec3 a=I*ro,d=I*rd;float px=2./(R.y*f);
 float bb=dot(a,d),cc=dot(a,a)-1.;float ds=bb*bb-cc;if(ds<0.){o=vec4(0.);return;}
 float t=-bb-sqrt(ds),te=-bb+sqrt(ds),mn=9.,mt=t;bool hit=false;for(int i=0;i<72;i++){float s=map(a+d*t);if(s/t<mn){mn=s/t;mt=t;}if(s<.0004){hit=true;break;}t+=s;if(t>te)break;}
 float al=hit?1.:1.-smoothstep(0.,1.,mn/px);if(al<.004){o=vec4(0.);return;}
 vec3 c=shade(a+d*(hit?t:mt),rd);c=c*(1.+c*.06)/(1.+c*.38);c=pow(c,vec3(.4545));o=vec4(c*al,al);}`;
const mark=(g,x,y,s)=>{g.save();g.translate(x,y);g.scale(s/200,s/200);g.translate(-128,-132);g.lineWidth=30;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(60,210);g.quadraticCurveTo(60,128,128,128);g.moveTo(196,210);g.quadraticCurveTo(196,128,128,128);g.moveTo(128,210);g.lineTo(128,128);g.stroke();
 for(const[a,b,r]of[[86,88,24],[170,88,24]]){g.beginPath();g.arc(a,b,r,0,7);g.fill()}g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(128,78,35,0,7);g.fill();g.restore();g.beginPath();g.arc(128,78,28,0,7);g.fill();g.restore()};
const layer=(fn,col)=>{const c=document.createElement('canvas');c.width=1586;c.height=1000;const g=c.getContext('2d');g.fillStyle=g.strokeStyle=col;fn(g);return c},FF='"TikTok Sans",sans-serif';
const fit=(g,t,w,z,max)=>{do{g.font=`${w} ${z}px ${FF}`;z-=3}while(g.measureText(t).width>max&&z>30)};
const face=(name,back)=>{const c=document.createElement('canvas');c.width=1586;c.height=1000;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1586,1000);g.globalCompositeOperation='lighter';
 g.drawImage(layer(x=>mark(x,1160,392,560),'#0f0'),0,0);
 g.drawImage(layer(x=>{x.letterSpacing='-2px';if(back){x.font=`800 124px ${FF}`;x.fillText('We connect',100,440);x.fillText('the dots.',100,560);x.font=`700 46px ${FF}`;x.letterSpacing='0px';x.fillText('Every Premium update, for good',100,884);return}
  mark(x,166,172,150);x.font=`800 62px ${FF}`;x.fillText('Mingle Dots',268,200);
  if(name){fit(x,name,800,136,1380);x.letterSpacing='-3px';x.fillText(name,100,800);x.letterSpacing='-1px';x.font=`700 58px ${FF}`;x.fillText('Founding member',102,886)}else{x.letterSpacing='-6px';x.font=`800 168px ${FF}`;x.fillText('Founding',96,740);x.fillText('member',96,886)}},'#f00'),0,0);return c};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.foundingCard=(box,{auto}={})=>{const cv=box.querySelector('canvas'),gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(pr));return null}gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(pr,n),u={R:U('R'),K:U('K'),W:U('W'),T:U('T'),M:U('M')};gl.uniform1i(U('A'),0);gl.uniform1i(U('B'),1);const tx=[gl.createTexture(),gl.createTexture()],an=gl.getExtension('EXT_texture_filter_anisotropic');
 const put=(i,c)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8)};
 let name='';const st={ry:-.42,rx:.16,rz:-.07,vy:0,vx:0,turn:0,ty:0,tx:0,K:auto||still?1:0,W:9,mx:0,my:0,drag:null,t0:0};
 const redraw=()=>{put(0,face(name,0));put(1,face(name,1));dirty=1};let dirty=1,made=false,vis=false,raf=0,last=0;
 const draw=T=>{const cy=Math.cos(st.ry),sy=Math.sin(st.ry),cx=Math.cos(st.rx),sx=Math.sin(st.rx),cz=Math.cos(st.rz),sz=Math.sin(st.rz);
  // world = Rx * Ry * Rz, column major
  const a=[cy*cz,cx*sz+sx*sy*cz,sx*sz-cx*sy*cz,-cy*sz,cx*cz-sx*sy*sz,sx*cz+cx*sy*sz,sy,-sx*cy,cx*cy];gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u.R,cv.width,cv.height);gl.uniform1f(u.K,st.K);gl.uniform1f(u.W,st.W);gl.uniform1f(u.T,T/1000);gl.uniformMatrix3fv(u.M,false,a);gl.drawArrays(gl.TRIANGLES,0,3);
  box.style.setProperty('--w',(st.K<.05?.3:.25+.75*Math.abs(cy)).toFixed(3))};
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.offsetWidth*d),h=Math.round(cv.offsetHeight*d);if(w&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;dirty=1}};
 const loop=t=>{raf=0;const dt=Math.min(.04,(t-last)/1000||.016);last=t;if(st.K>0&&!st.drag){const idle=still?0:1,gy=st.turn*Math.PI-.34*(st.mx?0:1)+idle*.2*Math.sin(t/1500)*(st.mx?0:1)+st.mx*.7,gx=.13+idle*.05*Math.sin(t/1900)+st.my*.4;
   if(still){st.ry=gy;st.rx=gx}else{st.vy+=((gy-st.ry)*26-st.vy*5.2)*dt;st.vx+=((gx-st.rx)*26-st.vx*7)*dt;st.ry+=st.vy*dt;st.rx+=st.vx*dt}}
  if(st.t0){const k=(t-st.t0)/1000;st.K=Math.min(1,k/.75);st.K=1-(1-st.K)**3;st.W=k>1.05&&k<2.35?-1.6+(k-1.05)/1.3*3.2:9;if(k>2.35)st.t0=0}
  if(vis&&(st.K>0||dirty)){draw(t);dirty=0}if(vis&&!(still&&!st.drag&&!dirty))raf=requestAnimationFrame(loop)};
 const wake=()=>{if(!raf&&vis){last=performance.now();raf=requestAnimationFrame(loop)}};
 new IntersectionObserver(q=>{vis=q[q.length-1].isIntersecting;if(vis){size();dirty=1;wake()}}).observe(cv);new ResizeObserver(()=>{size();wake()}).observe(cv);
 const api={forge(){if(made)return;made=true;box.classList.add('made');st.t0=performance.now();st.ry=-Math.PI*3;st.vy=6;wake()},flip(){st.turn+=1;st.mx=st.my=0;dirty=1;wake();return st.turn%2},shine(){st.t0=performance.now()-1050;wake()},name(n){name=n;if(st.turn%2)st.turn+=1;redraw();dirty=1;if(!still)api.shine();wake()},ready:()=>st.K>=1};
 cv.style.touchAction='pan-y';let moved=0;cv.onpointerdown=e=>{st.drag={x:e.clientX,y:e.clientY,t:e.timeStamp};moved=0;st.mx=st.my=0;cv.setPointerCapture(e.pointerId);dirty=1;wake()};
 cv.onpointermove=e=>{if(st.drag){const dx=e.clientX-st.drag.x,dy=e.clientY-st.drag.y,dt=Math.max(8,e.timeStamp-st.drag.t)/1000;st.ry+=dx*.009;st.rx=Math.max(-.6,Math.min(.7,st.rx+dy*.005));st.vy=dx*.009/dt;moved+=Math.abs(dx)+Math.abs(dy);st.drag={x:e.clientX,y:e.clientY,t:e.timeStamp};dirty=1;return}
  if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect();st.mx=(e.clientX-r.left)/r.width*2-1||.01;st.my=(e.clientY-r.top)/r.height*2-1}};
 cv.onpointerleave=()=>{if(!st.drag)st.mx=st.my=0};const up=()=>{if(!st.drag)return;st.drag=null;if(moved<6){api.flip();return}st.vy=Math.max(-22,Math.min(22,st.vy));st.turn=Math.round((st.ry+st.vy*.16+.34)/Math.PI);dirty=1;wake()};cv.onpointerup=cv.onpointercancel=up;
 redraw();size();document.fonts.load(`800 100px ${FF}`).then(()=>document.fonts.load(`700 50px ${FF}`)).then(redraw,()=>{});box.classList.add('gl');if(auto||still){made=true;box.classList.add('made')}return api}})();
