// Day planning: travel estimates, arrival times, meal coverage, and a search for a sensible order.
(function(g){
const SNACK=new Set('liuyuzai papaya juanjuan tianxin doushen taiyang yifeng tingzhihu jiangshui achuan taiyi jinbabao linjia muc barmood barmood2'.split(' '));
const DUR={jijia:90,shaojiu:105,sanhu:90,barmood:75,barmood2:75,wanduan:80,pinglang:100,bawei:80,xiaohao:75,sanda:75,ayu:75,longshan:45,dihua:40,songyan:50,huashan:60,fujinst:20,hayashi:40,shuwu:45,raohe:70,ningxia:35,nanji:40,tpe:45,hotel:15,htn:15,htp:15,tms:15,hsrtn:10,gugong:150,jiufen:180,danshui:150,jingzi:90,sicao:90,woniu:20,fuzhong:20,apstreet:30,wumiao:20,dathou:20,kaitai:20,kongtp:25,shigu:100,onefifteen:40};
const DEF={eat:35,cafe:45,shop:25,temple:30,street:30,sight:60,night:50,move:10};
const WANT={atang:[420,570],azong:[450,1380],shennong:[1020,1260],longshan:[1110,1290],haian:[1050,1380],barmood:[1200,1500],barmood2:[1200,1500]};
const OPEN={eat:[660,1260],cafe:[600,1080],shop:[780,1260],sight:[540,1020],street:[600,1260],temple:[480,1020],night:[1050,1410]};
const STN=new Set(['tpe','tms','hsrtn']),STAY=new Set(['hotel','htn','htp']);
const mins=t=>{const m=/^(\d\d?):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
const hm=x=>{x=Math.round(x);return String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0')};
const km=(a,b)=>{const k=Math.PI/180,x=(b.lng-a.lng)*k*Math.cos((a.lat+b.lat)/2*k),y=(b.lat-a.lat)*k;return Math.hypot(x,y)*6371};
const dur=p=>DUR[p.id]||(SNACK.has(p.id)?15:p.id==='azong'?20:DEF[p.c]||30);
function travel(a,b){const k=km(a,b);if(k<.02)return 0;if(k>100)return a.c==='move'&&b.c==='move'?105:180;if(a.id==='tpe'||b.id==='tpe')return 60;return k<1.2?Math.max(2,k*1.3/4.6*60):9+k*1.3/(k>6?30:19)*60}
const isMeal=p=>(p.c==='eat'&&!SNACK.has(p.id))||p.c==='night';
const isFood=p=>p.c==='eat'||p.c==='night'||p.c==='cafe'||p.id==='onefifteen';
// opening segments in minutes; null when unknown
const segs=(p,di)=>{const w=p.wk&&p.wk[di];return w?w.map(s=>{const[a,b]=s.split('-').map(mins);return[a,b<=a?b+1440:b]}):null};
/* stops: [{id,t,k}], ctx:{di,start,end,leave,place,booked} -> times and cost */
function run(stops,ctx){let now=ctx.leave,at=ctx.start,cost=0,trav=0,city=at.city,since=0,lastMove=at,first=null;const T=[],F=[];let lunch=false,dinner=false,lastMeal=-999;
 for(let i=0;i<stops.length;i++){const x=stops[i],p=ctx.place(x.id),mv=p.c==='move',tr=travel(at,p);trav+=tr;if(i>1&&lastMove.id==='tpe'&&stops[0].id!=='tpe')cost+=900;let t=now+tr;const fix=x.k||ctx.booked(x)||(mv&&STN.has(p.id)&&x.t&&(p.id!=='hsrtn'||ctx.place(stops[i+1]?.id)?.id==='tms')&&(p.id!=='tms'||ctx.place(stops[i+1]?.id)?.id==='hsrtn'||ctx.place(stops[i+1]?.id)?.id==='tpe'))?mins(x.t):null;
  if(fix!=null){if(t>fix+4)cost+=250+(t-fix)*6;else{const w=fix-t;cost+=w>60&&!mv?(w-60)*.35:0}t=i===0&&first==null?fix:Math.max(t,fix)}
  else if(!mv){const s=segs(p,ctx.di),d=dur(p);let w=s;if(p.dead)cost+=800;if(s&&!s.length){cost+=700;w=null}else if(!s)w=[OPEN[p.c]||[540,1260]];
   if(w){const cur=w.find(([a,b])=>t>=a&&t<b)||w.find(([a])=>a>=t)||null;if(!cur)cost+=s?600:60;else{if(cur[0]>t){const wait=cur[0]-t;cost+=wait*.7+(wait>45?wait:0);t=cur[0]}if(t+Math.min(d,30)>cur[1])cost+=120}}
   if(isMeal(p)&&t>=945&&t<1035&&!dinner){cost+=20;t=1035}
   const pr=WANT[p.id]||(p.c==='night'?[1050,1440]:null);if(pr&&(t<pr[0]||t>pr[1]))cost+=25+Math.min(120,Math.max(pr[0]-t,t-pr[1])*.5)}
  t=Math.ceil(t/5)*5;if(fix!=null&&t<fix+5)t=fix;
  if(!mv){if(p.city!==city&&!(km(at,p)<30&&p.city!=='tn'&&city!=='tn'))cost+=2000;since++;
   if(isFood(p))F.push(t);if(isMeal(p)){if(t>=630&&t<=870)lunch=true;if(t>=1005&&t<=1245)dinner=true;if(t<lastMeal)cost+=70;lastMeal=t+(dur(p)>=75?200:65)}}
  else{if(since&&((STN.has(p.id)&&STAY.has(lastMove.id))||(STAY.has(p.id)&&STN.has(lastMove.id))||(STN.has(p.id)&&STN.has(lastMove.id))||(p.id==='hsrtn'&&city!=='tn')||(p.id==='tms'&&city==='tn')))cost+=since*(STAY.has(p.id)||STAY.has(lastMove.id)?200:600);since=0;lastMove=p;if(p.id!=='tpe')city=p.city}
  T.push(t);first??=t;now=t+dur(p);at=p}
 let home=now;if(ctx.end){const tr=travel(at,ctx.end);trav+=tr;home=now+tr;if(home>1470)cost+=(home-1470)*1.2}
 const air=stops.length&&stops[stops.length-1].id==='tpe';
 const begin=stops.length&&T[0]-travel(ctx.start,ctx.place(stops[0].id));
 const gaps=gapsOf(F,begin,air?now:home);cost+=trav+gaps.reduce((s,[a,b])=>s+60+(b-a-300)*.8,0);
 if(!lunch&&begin<=690&&(air?now-45:home)>=840)cost+=170;if(!dinner&&begin<=1140&&home>=1170&&!air)cost+=170;
 return{T,cost,trav,home,begin,gaps}}
function gapsOf(F,begin,end){const pts=[Math.max(begin,540),...F.slice().sort((a,b)=>a-b).filter(t=>t>=480),Math.min(end,1290)],o=[];for(let i=1;i<pts.length;i++)if(pts[i]-pts[i-1]>300)o.push([pts[i-1],pts[i]]);return o}
const moves=s=>s.filter(x=>/^(tpe|tms|hsrtn|hotel|htn|htp)$/.test(x.id)).map(x=>x.id).join();
const stamp=(s,ctx)=>{const r=run(s,ctx);return{stops:s.map((x,i)=>({...x,t:x.k||ctx.booked(x)?x.t:hm(r.T[i])})),...r}};
function insert(stops,x,ctx){let best=null;for(let i=0;i<=stops.length;i++){const s=[...stops.slice(0,i),x,...stops.slice(i)],c=run(s,ctx).cost;if(!best||c<best.c-1e-6)best={c,s}}return best.s}
function optimize(stops,ctx){const mv=moves(stops);let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const climb=s=>{let c=run(s,ctx).cost;for(let it=0;it<60;it++){let bs=null,bc=c-.5;const n=s.length,t=q=>{if(moves(q)!==mv)return;const e=run(q,ctx).cost;if(e<bc){bc=e;bs=q}};
   for(let L=1;L<=3;L++)for(let i=0;i+L<=n;i++){const cut=s.slice(i,i+L),rest=[...s.slice(0,i),...s.slice(i+L)];for(let j=0;j<=rest.length;j++)if(j!==i)t([...rest.slice(0,j),...cut,...rest.slice(j)])}
   for(let i=0;i<n-1;i++)for(let j=i+2;j<=n;j++)t([...s.slice(0,i),...s.slice(i,j).reverse(),...s.slice(j)]);
   if(!bs)break;s=bs;c=bc}return{s,c}};
 let best=climb(stops);for(let r=0;r<4;r++){let s=best.s.slice();for(let k=0;k<3;k++){const i=Math.floor(rnd()*s.length),[x]=s.splice(i,1);s.splice(Math.floor(rnd()*(s.length+1)),0,x)}if(moves(s)!==mv)continue;const q=climb(s);if(q.c<best.c-.5)best=q}
 return stamp(best.s,ctx)}
// what the day looks like with the times it has now
function review(stops,ctx){const S=stops.map(x=>({x,p:ctx.place(x.id),t:mins(x.t)})).filter(o=>o.t!=null),o={meals:{},gaps:[],trav:0,late:[]};if(!S.length)return o;
 // a stop after midnight belongs to the same evening
 let prev=0;S.forEach(s=>{if(s.t<prev-600)s.t+=1440;prev=s.t});
 o.begin=S[0].t-travel(ctx.start,S[0].p);const z=S[S.length-1],air=z.p.id==='tpe'&&S.length>1;o.air=air;o.home=z.t+dur(z.p)+(ctx.end?travel(z.p,ctx.end):0);
 for(let i=0;i<S.length;i++){const a=i?S[i-1].p:ctx.start,tr=travel(a,S[i].p);o.trav+=tr;if(i&&S[i-1].t+Math.min(dur(a),45)*.5+tr>S[i].t+10)o.late.push(S[i].p.id)}if(ctx.end)o.trav+=travel(z.p,ctx.end);
 const meal=(a,b)=>S.find(s=>isMeal(s.p)&&s.t>=a&&s.t<=b);
 o.needLunch=o.begin<=690&&(air?z.t:o.home)>=840;o.needDinner=!air&&o.begin<=1140&&o.home>=1170;
 o.meals.lunch=meal(630,870);o.meals.dinner=meal(1005,1245);
 o.gaps=gapsOf(S.filter(s=>isFood(s.p)).map(s=>s.t),o.begin,air?z.t:o.home);return o}
const api={travel,dur,run,insert,optimize,stamp,review,isMeal,isFood,mins,hm,km};
if(typeof module!=='undefined')module.exports=api;else g.OPT=api})(typeof self!=='undefined'?self:this);
