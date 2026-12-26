function buildMap(GEO){
const T=THREE,cv=$('#gl'),box=$('#map'),labs=$('#labs');
const KX=111.32*Math.cos(23.8*Math.PI/180),KY=110.8,XY=(lat,lng)=>[(lng-120.95)*KX,-(lat-23.8)*KY],INV=(x,z)=>[23.8-z/KY,120.95+x/KX];
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const unpack=g=>{const n=new Uint16Array(b64(g.n).buffer),p=new Int16Array(b64(g.p).buffer),a=g.a?b64(g.a):null,out=[];let k=0;n.forEach((c,i)=>{const l=[];for(let j=0;j<c;j++,k+=2)l.push([g.o[0]+p[k]*g.s,g.o[1]+p[k+1]*g.s]);l.a=a?a[i]:0;out.push(l)});return out};
const R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.localClippingEnabled=true;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,3000);sc.fog=new T.Fog(0xffffff,500,1500);
const hemi=new T.HemisphereLight(0xffffff,0x9fb8ae,1.7),sun=new T.DirectionalLight(0xfff4e0,2.1);sun.position.set(-1.2,1.6,-.7);sc.add(hemi,sun);
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches};
const PAL={l:{sea:0xbfd9da,land:0xeef4ec,side:0x8faea0,low:0xcfe2cb,mid:0x7fae90,top:0xf4f6f1,road:0xffffff,road2:0xd3dfd8,big:0xf2c879,lane:0xd5e0d9,cty:0xa9c0b5,water:0xa9cdd3,bld:0xeaf3ea,route:0x14302a,hsr:0xb5532a,eat:0xd8432f,night:0xe39a1a,shop:0x2467bd,cafe:0x7a4a2b,temple:0xb0245f,street:0x6b4fb3,sight:0x2a8d5d,move:0x4a5d57},
d:{sea:0x0f2a31,land:0x20352e,side:0x14241f,low:0x294539,mid:0x3f6c56,top:0xb9ccc2,road:0x4c665c,road2:0x3a5148,big:0x8a6a35,lane:0x30463e,cty:0x4a655a,water:0x16414b,bld:0x4d675d,route:0xe6f0ec,hsr:0xf09a6a,eat:0xff7a64,night:0xf0b44c,shop:0x6fa8ee,cafe:0xd9a77f,temple:0xf28bb5,street:0xb9a3f0,sight:0x66c495,move:0xb1c3bc}};
let C=PAL.l;const mats={};const M=(k,o={})=>mats[k]??=new T.MeshBasicMaterial({color:C[k],...o});

/* land plate, sides, borders */
const shape=l=>{const v=l.map(p=>new T.Vector2(p[0],-p[1]));if(T.ShapeUtils.isClockWise(v))v.reverse();return new T.Shape(v)};
const flat=(ls,y,mat,ord)=>{const g=new T.ShapeGeometry(ls.map(shape),1);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.y=y;m.renderOrder=ord;sc.add(m);return m};
const land=unpack(GEO.land);
const sea=new T.Mesh(new T.CircleGeometry(2600,48),M('sea'));sea.rotation.x=-Math.PI/2;sea.renderOrder=-5;sc.add(sea);
flat(land,0,M('land',{depthWrite:false}),0);
const wallGeo=(ls,h)=>{const p=[];ls.forEach(l=>{for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];p.push(a[0],0,a[1],b[0],0,b[1],b[0],h,b[1],a[0],0,a[1],b[0],h,b[1],a[0],h,a[1])}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g};
const skirt=new T.Mesh(wallGeo(land,-1),M('side',{side:T.DoubleSide}));skirt.renderOrder=-1;sc.add(skirt);
const thin=(ls,mk,y,ord)=>{const p=[];ls.forEach(l=>{for(let i=1;i<l.length;i++)p.push(l[i-1][0],0,l[i-1][1],l[i][0],0,l[i][1])});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.LineSegments(g,mats['L'+mk]??=new T.LineBasicMaterial({color:C[mk],depthWrite:false,transparent:true}));m.position.y=y;m.renderOrder=ord;sc.add(m);return m};
const cty=thin(unpack(GEO.county),'cty',0,1);

/* real terrain */
const dem=GEO.dem,hb=b64(dem.b),W=dem.w,H=dem.h;const tp=new Float32Array(W*H*3),tc=new Float32Array(W*H*3),ix=[];
for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,v=hb[k],[x,z]=XY(dem.lat0-j*dem.d,dem.lon0+i*dem.d);tp[k*3]=x;tp[k*3+1]=v===255?-.8:v===0?-.03:v*dem.z/1000;tp[k*3+2]=z;}
for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1,q=v=>hb[v]>0&&hb[v]<255;if(q(a)||q(b)||q(c)||q(d))ix.push(a,c,b,b,c,d)}
const tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(tp,3));tg.setAttribute('color',new T.BufferAttribute(tc,3));tg.setIndex(ix);tg.computeVertexNormals();
const terr=new T.Mesh(tg,new T.MeshLambertMaterial({vertexColors:true,clippingPlanes:[new T.Plane(new T.Vector3(0,1,0),-.004)]}));terr.renderOrder=4;sc.add(terr);
function paintTerrain(){const a=new T.Color(C.low),b=new T.Color(C.mid),c=new T.Color(C.top),q=new T.Color();for(let k=0;k<W*H;k++){const h=Math.max(0,tp[k*3+1]);h<1.3?q.lerpColors(a,b,h/1.3):q.lerpColors(b,c,Math.min(1,(h-1.3)/2));tc[k*3]=q.r;tc[k*3+1]=q.g;tc[k*3+2]=q.b}tg.attributes.color.needsUpdate=true}

/* lines with a width in pixels */
const res=new T.Vector2(1,1);
function fat(paths,o){const pos=[],oth=[],sd=[],al=[],idx=[];let n=0;paths.forEach(l=>{let L=0;const len=l.reduce((s,p,i)=>i?s+Math.hypot(p[0]-l[i-1][0],p[2]-l[i-1][2]):0,0)||1;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[2]-a[2]),u=L/len,v=(L+d)/len;L+=d;for(const[p,q,s,t,k]of[[a,b,1,u,1],[a,b,-1,u,1],[b,a,1,v,-1],[b,a,-1,v,-1]]){pos.push(...p);oth.push(...q);sd.push(s*k,k);al.push(t)}idx.push(n,n+1,n+2,n+1,n+3,n+2);n+=4}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('oth',new T.Float32BufferAttribute(oth,3));g.setAttribute('sd',new T.Float32BufferAttribute(sd,2));g.setAttribute('al',new T.Float32BufferAttribute(al,1));g.setIndex(idx);
 const m=new T.ShaderMaterial({uniforms:{res:{value:res},w:{value:o.w},c:{value:new T.Color(o.c)},pr:{value:1},op:{value:o.op??1},dash:{value:o.dash||0}},transparent:true,depthWrite:false,depthTest:o.depth!==false,side:T.DoubleSide,
 vertexShader:'attribute vec3 oth;attribute vec2 sd;attribute float al;uniform vec2 res;uniform float w;varying float v;void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 b=projectionMatrix*modelViewMatrix*vec4(oth,1.);v=al;if(a.w<=0.||b.w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 d=(b.xy/b.w-a.xy/a.w)*res;float L=length(d);d=L>1e-5?d/L:vec2(1.,0.);vec2 n=vec2(-d.y,d.x)*sd.x*w*.5-d*w*.22;a.xy+=n/res*2.*a.w;gl_Position=a;}',
 fragmentShader:'uniform vec3 c;uniform float pr,op,dash;varying float v;void main(){if(v>pr)discard;if(dash>0.&&fract(v*dash)>.55)discard;gl_FragColor=vec4(c,op);\n#include <colorspace_fragment>\n}'});
 const me=new T.Mesh(g,m);me.frustumCulled=false;me.renderOrder=o.ord||2;sc.add(me);return me}
const fx=(ls,y)=>ls.map(l=>l.map(p=>[p[0],y,p[1]]));
const near=[],city=[];
for(const k of['TP','TN']){
 const w=unpack(GEO['water'+k]);if(w.length)city.push(flat(w,0,M('water',{depthWrite:false}),1));
 near.push(thin(unpack(GEO['lanes'+k]),'lane',0,2));
 const r=unpack(GEO['roads'+k]);
 [[0,1.2,'lane'],[1,1.6,'road2'],[2,2.6,'road2'],[3,3,'big']].forEach(([v,w,c])=>{const q=r.filter(l=>l.a===v);if(q.length){const m=fat(fx(q,0),{w,c:C[c],ord:2});m.userData.c=c;city.push(m)}})}
const MC=[0,0xd9534a,0xe0a020,0x3f9a62,0xa97a4a,0x3c7fc4,0x8a63b0,0xd3bb2e],mrt=unpack(GEO.mrt);
for(let k=1;k<8;k++){const q=mrt.filter(l=>l.a===k);if(q.length)city.push(fat(fx(q,0),{w:2.4,c:MC[k],ord:3,op:.75}))}
const hsrL=unpack(GEO.hsr)[0],hsr=fat(fx([hsrL],0),{w:2,c:C.hsr,ord:5,dash:90,depth:false});

/* buildings from real footprints */
function buildings(g){const ls=unpack(g),pos=[],colr=[],A=[.86,.93,1,.8];ls.forEach((l,n)=>{const h=l.a*.002,t=.94+((n*37)%13)/200,v=l.map(p=>new T.Vector2(p[0],p[1]));let ar=0;for(let i=0,j=l.length-1;i<l.length;j=i++)ar+=l[j][0]*l[i][1]-l[i][0]*l[j][1];if(ar<0){l.reverse();v.reverse()}
 for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],nx=b[1]-a[1],nz=-(b[0]-a[0]),q=Math.hypot(nx,nz)||1,s=(.74+.13*(-nx/q*.75-nz/q*.6))*t,lo=s*.86;pos.push(a[0],0,a[1],a[0],h,a[1],b[0],h,b[1],a[0],0,a[1],b[0],h,b[1],b[0],0,b[1]);for(const e of[lo,s,s,lo,s,lo])colr.push(e,e,e)}
 let f=[];try{f=T.ShapeUtils.triangulateShape(v,[])}catch(e){}f.forEach(t3=>{for(const i of[t3[0],t3[2],t3[1]]){pos.push(l[i][0],h,l[i][1]);colr.push(t,t,t)}})});
 const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setAttribute('color',new T.Float32BufferAttribute(colr,3));const m=new T.Mesh(ge,M('bld',{vertexColors:true,side:T.DoubleSide}));m.renderOrder=6;sc.add(m);return m}
const blds=[buildings(GEO.bldTP),buildings(GEO.bldTN)];

/* pins: one shape per kind */
function pinGeo(head){const st=new T.CylinderGeometry(.13,.05,2,6).toNonIndexed();st.translate(0,1,0);const h=head.index?head.toNonIndexed():head;const g=new T.BufferGeometry(),j=(n,s)=>{const a=st.attributes[n].array,b=h.attributes[n].array,o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);g.setAttribute(n,new T.BufferAttribute(o,s))};j('position',3);j('normal',3);return g}
const at=(g,y)=>(g.translate(0,y,0),g);
const PG={eat:pinGeo(at(new T.SphereGeometry(1,18,14).scale(1.08,.9,1.08),2.6)),night:pinGeo(at(new T.SphereGeometry(.95,14,12).scale(1,1.35,1),2.9)),shop:pinGeo(at(new T.BoxGeometry(1.65,1.75,1.65),2.7)),sight:pinGeo(at(new T.ConeGeometry(1.15,2.1,4),2.8)),cafe:pinGeo(at(new T.CylinderGeometry(1.15,.75,1.5,18),2.6)),temple:pinGeo(at(new T.OctahedronGeometry(1.3).scale(1,1.1,1),2.9)),street:pinGeo(at(new T.TorusGeometry(.85,.38,10,20),2.9)),move:pinGeo(at(new T.CylinderGeometry(1,1,1.1,20),2.4))};
const PM={};for(const k in PG){PM[k]=new T.MeshLambertMaterial({color:C[k],transparent:true,depthTest:false});PM[k+'2']=new T.MeshLambertMaterial({color:C[k],transparent:true,opacity:.6,depthTest:false})}
const pins={};
const mkLab=(cls,html,fn)=>{const e=document.createElement('div');e.className='lb '+cls;e.innerHTML=html;if(fn)e.addEventListener('click',fn);labs.append(e);return{e,on:false,w:0}};
const v3=new T.Vector3();
function pinFor(p){let q=pins[p.id];if(!q){const m=new T.Mesh(PG[p.c],PM[p.c]);sc.add(m);q=pins[p.id]={m,s:0,v:0,to:0,lab:mkLab('pl','',()=>{if(!moved)A.sel(p.id)}),num:mkLab('nb',''),id:p.id};q.lab.e.style.cssText+=`--c:var(--${p.c})`}const[x,z]=XY(p.lat,p.lng);q.m.position.set(x,0,z);q.m.rotation.y=.5;return q}
/* two pins on one address: nudge apart */
/* city columns for the far view */
const cities=[];
function buildCities(){const g={};allPlaces().forEach(p=>{if(p.c==='move')return;(g[p.city]??={eat:0,shop:0,cafe:0,temple:0,street:0,sight:0,n:0,x:0,z:0});const o=g[p.city],[x,z]=XY(p.lat,p.lng),k=p.c==='night'?'eat':p.c;o[k]++;o.n++;o.x+=x;o.z+=z});
 const sig=JSON.stringify(g);if(buildCities.s===sig)return;buildCities.s=sig;cities.splice(0).forEach(c=>{sc.remove(c.g);c.lab.e.remove()});
 for(const k in g){const o=g[k],gr=new T.Group();let y=0;for(const c of['eat','cafe','shop','temple','street','sight'])if(o[c]){const h=o[c]*.46;const m=new T.Mesh(new T.CylinderGeometry(4.6,4.6,h,28),PM['c'+c]??=new T.MeshLambertMaterial({color:C[c]}));m.position.y=y+h/2;m.renderOrder=8;gr.add(m);y+=h}
  gr.position.set(o.x/o.n,0,o.z/o.n);if(k==='tp')gr.position.set(...(([a,b])=>[a,0,b])(XY(25.045,121.53)));if(k==='tn')gr.position.set(...(([a,b])=>[a,0,b])(XY(22.993,120.2)));sc.add(gr);
  const go=o.cafe+o.shop+o.temple+o.street+o.sight,parts=[`${o.eat} 家吃的`,go&&`${go} 处可逛`].filter(Boolean).join('，');
  cities.push({g:gr,top:y,k,lab:mkLab('ct',`<b>${CITY[k]}</b>${parts}`,()=>{if(!moved)MAP.home(k)})})}}
const areas=[['東區',25.0412,121.5515],['中山 赤峰街',25.0548,121.5225],['大稻埕',25.0572,121.5088],['富錦街',25.0615,121.5570],['西門町',25.0437,121.5060],['寧夏夜市',25.0560,121.5140],['萬華',25.0360,121.4985],['大龍峒',25.0740,121.5150],['南機場',25.0285,121.5035],['公館',25.0150,121.5340],['景美',24.9930,121.5410],['新店',24.9680,121.5400],['新莊廟街',25.0486,121.4560],['信義',25.0340,121.5660],['安平',23.0010,120.1640],['國華街',22.9935,120.1970],['中西區',22.9905,120.2045]].map(([n,a,b])=>({p:XY(a,b),lab:mkLab('ar',n)}));
const stns=GEO.stn.map(([n,x,z])=>({p:[x,z],lab:mkLab('st',esc(n)+'站')}));

/* routes */
let routes=[],runner=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:C.route,depthTest:false,transparent:true}));runner.renderOrder=30;runner.visible=false;sc.add(runner);let prog=1,sig='';
function legPath(a,b){const[x0,z0]=XY(a.lat,a.lng),[x1,z1]=XY(b.lat,b.lng),L=Math.hypot(x1-x0,z1-z0),o=[];
 if(L>100){const inn=hsrL.filter(p=>p[1]>Math.min(z0,z1)+4&&p[1]<Math.max(z0,z1)-4);if(z0>z1)inn.reverse();[[x0,z0],...inn,[x1,z1]].forEach(p=>o.push([p[0],.2,p[1]]));return o}
 const n=20,h=Math.min(L*.22,2.5);for(let i=0;i<=n;i++){const t=i/n;o.push([x0+(x1-x0)*t,Math.sin(Math.PI*t)*h+.004,z0+(z1-z0)*t])}return o}
function setRoute(animate){const ds=ui.day==='all'?DAYS.map(d=>d.id):[ui.day],full=d=>[ENDS[d][0],...S.days[d].map(x=>x.id),ENDS[d][1]].filter((x,i,l)=>x&&x!==l[i-1]).map(place),s=ds.map(d=>d+full(d).map(p=>p.id+p.lat)).join('|');if(s===sig&&!animate)return;const fresh=animate||!sig;sig=s;routes.forEach(r=>{sc.remove(r);r.geometry.dispose();r.material.dispose()});routes=[];
 ds.forEach(d=>{const a=full(d);let path=[];for(let i=1;i<a.length;i++)if(dist(a[i-1],a[i])>.005)path=path.concat(legPath(a[i-1],a[i]));if(path.length>1){const r=fat([path],{w:ui.day==='all'?2:3.4,c:C.route,ord:12,depth:false,op:ui.day==='all'?.45:.85});r.userData.path=path;routes.push(r)}});
 prog=fresh&&ui.day!=='all'&&!calm()?0:1;wake()}

/* camera */
const HOME={tw:[23.72,121.05,560,.72],tp:[25.0380,121.5220,17,.78],tn:[22.9935,120.1900,12,.78],hs:[24.815,120.98,14,.7],tc:[24.152,120.660,5,.7],cy:[23.484,120.461,5,.7]};
const [hx,hz]=XY(HOME.tw[0],HOME.tw[1]);const cur={x:hx,z:hz,d:calm()?560:760,a:calm()?0:-.35,p:HOME.tw[3]},tgt={x:hx,z:hz,d:560,a:0,p:HOME.tw[3]};let fly=null,top2=false;
const fit=()=>{const a=cv.clientWidth/cv.clientHeight;return a<.8?1.25/a*.8:a<1?1.2:1};
function flyTo(lat,lng,d,p){const[x,z]=XY(lat,lng);d*=fit();goto_(x,z,d,p??.82)}
function goto_(x,z,d,p){if(top2)p=.02;Object.assign(tgt,{x,z,d,p,a:0});const from={...cur};if(calm()){Object.assign(cur,tgt);fly=null;wake();return}const L=Math.hypot(x-from.x,z-from.z),peak=Math.max(from.d,d,L*1.5),bump=Math.log(peak/Math.sqrt(from.d*d));fly={t:0,from,to:{...tgt},bump:L>2*Math.max(from.d,d)?bump:0,dur:Math.min(2.4,.9+Math.log2(1+L/Math.max(from.d,d))*.32+Math.abs(Math.log2(from.d/d))*.12)};wake()}
let w=1,h=1;function size(){w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();res.set(w,h);wake()}
new ResizeObserver(size).observe(box);

/* loop runs only while something moves */
let run=false,last=0;const wake=()=>{if(!run&&!mapOff()){run=true;last=performance.now();requestAnimationFrame(frame)}};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function frame(now){if(mapOff()){run=false;return}const real=Math.min(.4,Math.max(0,(now-last)/1000)),dt=Math.min(.05,real);last=now;let busy=false;
 if(fly){fly.t+=real/fly.dur;const t=Math.min(1,fly.t),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,f=fly.from,o=fly.to,ld=Math.log(f.d)+(Math.log(o.d)-Math.log(f.d))*e+Math.sin(Math.PI*e)*fly.bump;let da=o.a-f.a;da=Math.atan2(Math.sin(da),Math.cos(da));
  cur.x=f.x+(o.x-f.x)*e;cur.z=f.z+(o.z-f.z)*e;cur.d=Math.exp(ld);cur.a=f.a+da*e;cur.p=f.p+(o.p-f.p)*e;if(t>=1)fly=null;busy=true}
 else{const k=calm()?1:1-Math.exp(-real*11);for(const q of['x','z','a','p'])cur[q]+=(tgt[q]-cur[q])*k;cur.d*=Math.pow(tgt.d/cur.d,k);if(Math.abs(tgt.x-cur.x)+Math.abs(tgt.z-cur.z)>cur.d*2e-4||Math.abs(tgt.d/cur.d-1)>5e-4||Math.abs(tgt.a-cur.a)+Math.abs(tgt.p-cur.p)>5e-4)busy=true}
 const d=cur.d,sp=Math.sin(cur.p),cp=Math.cos(cur.p);cam.position.set(cur.x+Math.sin(cur.a)*sp*d,cp*d,cur.z+Math.cos(cur.a)*sp*d);cam.lookAt(cur.x,0,cur.z);cam.near=d*.04;cam.far=d*7+30;cam.updateProjectionMatrix();sc.fog.near=d*2.2;sc.fog.far=d*6;cam.updateMatrixWorld();
 const th=Math.max(.02,Math.min(7,d*.012));skirt.scale.y=th;sea.position.y=-th;terr.scale.y=.9+2.6*sm(20,300,d);
 const grow=1-sm(4.5,9,d);blds.forEach(b=>{b.visible=grow>.01;b.scale.y=Math.max(.001,grow)*1.15});near.forEach(m=>m.visible=d<13);city.forEach(m=>m.visible=d<130);cty.visible=d>40;hsr.visible=d>25;
 const far=sm(70,130,d),U=2*Math.tan(cam.fov*Math.PI/360)*d/h;
 cities.forEach(c=>{c.g.visible=far>.02;c.g.scale.setScalar(Math.max(.001,far*d/560))});
 for(const k in pins){const q=pins[k],to=q.to*(1-far);if(calm()){q.s=to;q.v=0}else{for(let n=Math.min(8,Math.ceil(real/.05)),i=0;i<n;i++){const t=Math.min(.05,real/n);q.v+=((to-q.s)*170-q.v*15)*t;q.s+=q.v*t}}if(Math.abs(to-q.s)>.004||Math.abs(q.v)>.02)busy=true;const s=Math.max(0,q.s);q.m.visible=s>.02;v3.copy(q.m.position);const cd=cam.position.distanceTo(v3)/d;q.m.scale.setScalar(s*U*(q.n?10.5:8.5)*Math.min(1.5,.35+.65*cd)*(w<500?.85:1))}
 if(prog<1){prog=Math.min(1,prog+real/1.9);busy=true}
 routes.forEach(r=>r.material.uniforms.pr.value=prog);
 if(prog<1&&routes[0]){const P=routes[0].userData.path;let L=0;const seg=[];for(let i=1;i<P.length;i++){const k=Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]);seg.push(k);L+=k}let r=prog*L,i=0;while(i<seg.length-1&&r>seg[i])r-=seg[i++];const t=seg[i]?r/seg[i]:0,a=P[i],b=P[i+1];runner.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);runner.scale.setScalar(U*7);runner.visible=true}else runner.visible=false;
 R.render(sc,cam);labels(far,U);
 if(busy)requestAnimationFrame(frame);else run=false}

/* labels: the important ones first, later ones only where there is room */
const boxes=[];
function place2(L,x,y,z,dx,dy,center){v3.set(x,y,z).project(cam);let ok=v3.z<1&&v3.x>-1.02&&v3.x<1.02&&v3.y>-1.02&&v3.y<1.02;if(ok){if(!L.w){L.w=L.e.offsetWidth;L.h=L.e.offsetHeight}let X=(v3.x+1)/2*w+dx-(center?L.w/2:0),Y=(1-v3.y)/2*h+dy-(center?L.h:L.h/2);if(!center&&X+L.w>w-4)X-=L.w+dx*2;ok=X>-L.w*.3&&Y>0&&Y+L.h<h;if(ok)for(const b of boxes)if(X<b[2]+3&&X+L.w>b[0]-3&&Y<b[3]+2&&Y+L.h>b[1]-2){ok=false;break}if(ok){boxes.push([X,Y,X+L.w,Y+L.h]);L.e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`}}
 if(ok!==L.on){L.on=ok;L.e.classList.toggle('on',ok)}}
const hide=L=>{if(L.on){L.on=false;L.e.classList.remove('on')}};
let order=[];
function labels(far,U){boxes.length=0;const c=$('#ctl'),cr=c.getBoundingClientRect(),br=box.getBoundingClientRect();boxes.push([cr.left-br.left,0,w,cr.bottom-br.top]);
 cities.forEach(c=>far>.6?place2(c.lab,c.g.position.x,c.top*c.g.scale.y,c.g.position.z,0,-8,true):hide(c.lab));
 for(const k in pins){const q=pins[k];if(!q.n||q.s<.5||far>.5){hide(q.num);continue}const s=q.m.scale.x;v3.set(q.m.position.x,s*2.65,q.m.position.z).project(cam);const ok=Math.abs(v3.x)<1&&Math.abs(v3.y)<1&&v3.z<1;if(ok){if(!q.num.w){q.num.w=q.num.e.offsetWidth;q.num.h=q.num.e.offsetHeight}q.num.e.style.transform=`translate(${((v3.x+1)/2*w-q.num.w/2).toFixed(1)}px,${((1-v3.y)/2*h-q.num.h/2).toFixed(1)}px)`;q.num.e.style.zIndex=1000-Math.round(v3.z*1000)}if(ok!==q.num.on){q.num.on=ok;q.num.e.classList.toggle('on',ok)}}
 for(const q of order){if(q.s<.3||far>.5||q.pri>2&&cur.d>9){hide(q.lab);continue}const s=q.m.scale.x;place2(q.lab,q.m.position.x,s*2.7,q.m.position.z,13*Math.min(1,q.s)+2,0,false)}
 areas.forEach(a=>cur.d<45&&cur.d>1.6?place2(a.lab,a.p[0],0,a.p[1],0,0,true):hide(a.lab));
 stns.forEach(a=>cur.d<9?place2(a.lab,a.p[0],0,a.p[1],0,0,true):hide(a.lab))}

/* pointer */
let moved=false;const pts=new Map();let g0=null,vel=null;
const ground=(cx,cy)=>{const r=cv.getBoundingClientRect(),v=new T.Vector3((cx-r.left)/w*2-1,1-(cy-r.top)/h*2,.5).unproject(cam).sub(cam.position);if(v.y>-1e-6)return null;const t=-cam.position.y/v.y;return[cam.position.x+v.x*t,cam.position.z+v.z*t]};
const lim=()=>{tgt.d=Math.max(.35,Math.min(900,tgt.d));tgt.p=Math.max(.02,Math.min(1.3,tgt.p));tgt.x=Math.max(-190,Math.min(190,tgt.x));tgt.z=Math.max(-240,Math.min(250,tgt.z))};
const stopFly=()=>{if(fly){fly=null;Object.assign(tgt,cur)}};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;stopFly();g0=null;cv.dataset.sx=e.clientX;cv.dataset.sy=e.clientY});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(Math.hypot(e.clientX-cv.dataset.sx,e.clientY-cv.dataset.sy)>5)moved=true;if(!moved&&pts.size<2)return;
 if(pts.size>=2){const o=[...pts].find(([k])=>k!==e.pointerId)[1],a0=Math.atan2(p[1]-o[1],p[0]-o[0]),l0=Math.hypot(p[0]-o[0],p[1]-o[1]),a1=Math.atan2(e.clientY-o[1],e.clientX-o[0]),l1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);let da=a1-a0;da=Math.atan2(Math.sin(da),Math.cos(da));tgt.a-=da;tgt.d*=l0/Math.max(20,l1);tgt.p-=dy*.0015;pan(dx/2,dy/2);moved=true}
 else if(e.buttons===2||e.shiftKey||e.buttons===4){tgt.a-=dx*.006;tgt.p-=dy*.005}
 else pan(dx,dy);
 pts.set(e.pointerId,[e.clientX,e.clientY]);lim();wake()});
function pan(dx,dy){const k=2*Math.tan(cam.fov*Math.PI/360)*tgt.d/h,c=Math.cos(tgt.a),s=Math.sin(tgt.a),x=-dx*k,z=-dy*k/Math.max(.35,Math.cos(tgt.p));tgt.x+=x*c+z*s;tgt.z+=-x*s+z*c}
const up=e=>{if(!pts.delete(e.pointerId))return;if(!moved&&e.type==='pointerup')tap(e)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tap(e){if(ui.pick){const q=ground(e.clientX,e.clientY);if(q){const[a,b]=INV(q[0],q[1]);grab();ui.form.ll=a.toFixed(5)+', '+b.toFixed(5);ui.pick=null;MAP.pick(false);ui.map=false;render();toast('位置选好了，填个名字就能加')}return}
 const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;let best=null,bd=26;
 for(const c of cities){if(!c.g.visible)continue;for(const y of[0,.5,1]){v3.set(c.g.position.x,c.top*c.g.scale.y*y,c.g.position.z).project(cam);if(Math.hypot((v3.x+1)/2*w-mx,(1-v3.y)/2*h-my)<30){MAP.home(c.k);return}}}
 for(const k in pins){const q=pins[k];if(!q.m.visible)continue;v3.copy(q.m.position);v3.y=q.m.scale.x*2.6;v3.project(cam);const d=Math.hypot((v3.x+1)/2*w-mx,(1-v3.y)/2*h-my)-(q.to>.7?6:0);if(d<bd){bd=d;best=k}}
 if(best)A.sel(best);else if(ui.sel)A.close()}
cv.addEventListener('wheel',e=>{e.preventDefault();stopFly();const q=ground(e.clientX,e.clientY),f=Math.exp(Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?18:1)))*.0032),d0=tgt.d;tgt.d*=f;lim();const r=tgt.d/d0;if(q&&Math.hypot(q[0]-tgt.x,q[1]-tgt.z)<tgt.d*4){tgt.x=q[0]+(tgt.x-q[0])*r;tgt.z=q[1]+(tgt.z-q[1])*r}lim();wake()},{passive:false});
cv.addEventListener('dblclick',e=>{const q=ground(e.clientX,e.clientY);if(q)goto_(q[0],q[1],Math.max(.35,cur.d*.45),cur.p)});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k){e.preventDefault();stopFly();if(e.shiftKey){tgt.a+=k[0]*.004;tgt.p-=k[1]*.003}else pan(...k);lim();wake()}else if(e.key==='+'||e.key==='=')MAP.zoom(-1);else if(e.key==='-')MAP.zoom(1)});

window.MAP={
 update(){buildCities();const inDay=ui.day==='all'?null:S.days[ui.day].map(x=>x.id),ids=new Set();order=[];
  allPlaces().forEach(p=>{ids.add(p.id);const q=pinFor(p),d=dayOf(p.id),i=inDay?inDay.indexOf(p.id):-1,sel=ui.sel===p.id,used=S.days&&DAYS.some(x=>S.days[x.id].some(y=>y.id===p.id));
   let to=.55,pri=4;if(i>=0){to=1;pri=1}else if(!inDay&&used){to=.8;pri=2}else if(!inDay)to=.6;
   if(ui.tab==='pool'){const m=!d&&p.c!=='move'&&match(p);if(i<0){to=m?.85:.35;pri=m?2:5}}
   if(inDay&&i<0&&ENDS[ui.day].includes(p.id)){to=.9;pri=2}else if(p.c==='move'&&i<0&&!sel){to=inDay?0:.45;pri=6}if(sel){to=1.35;pri=0}
   q.to=to;q.pri=pri;const hot=to>=.8;q.m.material=PM[p.c+(hot?'':'2')];q.m.renderOrder=pri===0?25:hot?20:14;
   q.n=i>=0?String(i+1):'';if(q.num.e.textContent!==q.n){q.num.e.textContent=q.n;q.num.w=0}const html=esc(p.n),cls='lb pl'+(pri<2?' hi':'')+(sel?' sel':'');if(q.html!==html||q.cls!==cls){q.html=html;q.cls=cls;q.lab.e.innerHTML=html;q.lab.e.className=cls+(q.lab.on?' on':'');q.lab.w=0}order.push(q)});
  for(const k in pins)if(!ids.has(k)){sc.remove(pins[k].m);pins[k].lab.e.remove();pins[k].num.e.remove();delete pins[k]}
  order.sort((a,b)=>a.pri-b.pri);setRoute(false);wake()},
 day(v){setRoute(true);if(v==='all')return MAP.home('tw');const c=DAYS.find(x=>x.id===v).city,a=S.days[v].map(x=>place(x.id)).filter(p=>p.city===c&&p.c!=='move');if(!a.length)return MAP.home(c);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;a.forEach(p=>{const[x,z]=XY(p.lat,p.lng);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});const asp=w/h,d=Math.max(1.5,(x1-x0)*1.25/(.65*asp),(z1-z0)*1.25*.75/.65)*(w<500?1:1.25);goto_((x0+x1)/2,(z0+z1)/2+d*.03,Math.min(d,60),.85)},
 focus(id){const p=place(id);if(!p)return;const[x,z]=XY(p.lat,p.lng),d=Math.min(Math.max(cur.d,.8),1.25);goto_(x,z+(w<820?d*.13:d*.06),d,.92)},
 fly(a,b,d){flyTo(a,b,d,.92)},home(k){const q=HOME[k];if(k==='tw')goto_(hx,hz,560*fit(),.72);else flyTo(q[0],q[1],q[2],q[3])},
 zoom(s){stopFly();tgt.d*=s>0?1.7:1/1.7;lim();wake()},
 tilt(){top2=!top2;$('#tilt').textContent=top2?'倾斜':'俯视';stopFly();tgt.p=top2?.02:.85;if(top2)tgt.a=0;wake()},
 pick(on){cv.classList.toggle('pick',!!on)},
 stats:()=>({calls:R.info.render.calls,tris:R.info.render.triangles,cur:{...cur},run,labels:document.querySelectorAll('.lb.on').length})};
function theme(){C=PAL[dark()?'d':'l'];for(const k in mats){const c=k[0]==='L'&&k!=='Land'&&C[k.slice(1)]!=null?C[k.slice(1)]:C[k];if(c!=null)mats[k].color.set(c)}for(const k in PM){const c=k[0]==='c'&&C[k.slice(1)]!=null?k.slice(1):k.replace('2','');PM[k].color.set(C[c])}
 city.forEach(m=>{if(m.userData.c)m.material.uniforms.c.value.set(C[m.userData.c])});hsr.material.uniforms.c.value.set(C.hsr);routes.forEach(r=>r.material.uniforms.c.value.set(C.route));runner.material.color.set(C.route);sc.fog.color.set(C.sea);sc.background=new T.Color(C.sea);hemi.intensity=dark()?1.5:1.9;sun.intensity=dark()?1.7:2;paintTerrain();wake()}
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
theme();size();MAP.update();if(ui.day!=='all')MAP.day(ui.day);else goto_(hx,hz,560*fit(),.72);document.fonts&&document.fonts.ready.then(()=>{order.concat().forEach(q=>q.lab.w=0);wake()});$('#load').remove();
}
