const DAYS=[
 {id:'d24',n:24,w:'四',city:'tp',t:'落地，先吃宵夜',p:'晚上到，进市区要一阵子。寧夏夜市离酒店近，方家雞肉飯 23:00 收，到得早就先吃它。'},
 {id:'d25',n:25,w:'五',city:'tp',t:'大稻埕老街、中山逛店、雞家莊',p:'上午逛大稻埕的庙、老洋楼和设计师店，中午吃圓環邊蚵仔煎。下午在中山赤峰街，离雞家莊很近，晚上去龍山寺和西門町。'},
 {id:'d26',n:26,w:'六',city:'tp',t:'松菸、富錦街、東區，晚上燒鳩',p:'東区的店大多 14:00 才开，所以上午先去松菸和富錦街。燒鳩订的是 19:30，逛完东区直接过去。'},
 {id:'d27',n:27,w:'日',city:'tn',t:'台南古城：小吃、古庙、老街',p:'到了先去住宿放行李。葉家周日 14:00 收、周一休，所以中午就吃它。下午沿孔廟、武廟一路走，傍晚到神農街，鬍鬚忠就在旁边。'},
 {id:'d28',n:28,w:'一',city:'tn',t:'安平半天，晚上回台北',p:'安平逛完回市区吃午饭，再回住宿拿行李，15:00 从高铁站北上。海王烤魚 21:00 就收，晚饭直接去南機場。'},
 {id:'d29',n:29,w:'二',city:'tp',t:'面线、保安宮，然后去机场',p:'看完保安宮和孔廟，回住宿拿行李，最晚中午前从台北車站去机场。午饭到机场吃。'}];
const ENDS={d24:['tpe','hotel',1185],d25:['hotel','hotel',570],d26:['hotel','hotel',585],d27:['hotel','htn',455],d28:['htn','htp',470],d29:['htp',null,470]},STAYS={htn:'ustay27',htp:'ustay28'};
const WD='四五六日一二',CAT={eat:'小吃餐厅',night:'夜市',cafe:'咖啡店',shop:'逛衣服',temple:'寺庙',street:'老街文创',sight:'景点',move:'交通住宿'},CITY={tp:'台北',tn:'台南',hs:'新竹',tc:'台中',cy:'嘉義'};
const TAG={tw:'台湾品牌',ov:'海外品牌',se:'选品或商场'};
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mins=t=>{const m=/^(\d{1,2}):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
function parseHours(h,ov){
 h=h||'';if(h==='?'||h==='')return{wk:Array(6).fill(null)};
 const base=h[0]==='~'?null:h==='x'?[]:h.split(','),wk=Array(6).fill(base);
 (ov||'').split(';').filter(Boolean).forEach(o=>{if(o[0]==='x')for(const c of o.slice(1))wk[WD.indexOf(c)]=[];else{const m=/^([四五六日一二三]+)(.+)$/.exec(o);if(m)for(const c of m[1]){const i=WD.indexOf(c);if(i>=0)wk[i]=m[2].split(',')}}});
 return{wk,part:h[0]==='~'?h.slice(1):'',dead:h==='x'};
}
const BASE={};
RAW.trim().split('\n').forEach(l=>{const f=l.split('|'),h=parseHours(f[8],f[9]);let pr=f[11]||'',tag='';if(pr[0]==='@'){tag=pr.slice(1);pr=''}
 BASE[f[0]]={id:f[0],n:f[1],c:f[2],city:f[3],area:f[4],lat:+f[5],lng:+f[6],r:f[7],wk:h.wk.map(w=>w&&w.filter(s=>s.includes('-'))),part:h.part,dead:h.dead,note:f[10]||'',price:pr,tag}});
const seed=()=>{const d={};for(const k in PLAN)d[k]=PLAN[k].split(',').map(s=>{const[id,t]=s.split(' ');return{id,t}});return{days:d,custom:{}}};
let S=seed(),hist=[],ui={day:'all',tab:'plan',sel:null,edit:null,cat:'all',city:'all',q:'',form:false,pick:null};
const place=id=>{const o=STAYS[id]&&S.custom[STAYS[id]];return o?{...BASE[id],lat:o.lat,lng:o.lng,note:o.n,set:true}:BASE[id]||S.custom[id]};
const allPlaces=()=>[...Object.keys(BASE),...Object.keys(S.custom).filter(k=>!k.startsWith('ustay'))].map(place);
const dayOf=id=>DAYS.find(d=>S.days[d.id].some(x=>x.id===id));
const dIdx=id=>DAYS.findIndex(d=>d.id===id);
const pool=()=>allPlaces().filter(p=>p.c!=='move'&&!dayOf(p.id));

function clean(s){ // keep only what the page understands, whatever a stored copy holds
 const out={days:{},custom:{}},seen=new Set();
 for(const k in s.custom||{}){const c=s.custom[k];if(c&&/^u[a-z0-9]+$/.test(k)&&isFinite(c.lat)&&isFinite(c.lng)&&!BASE[k])out.custom[k]={id:k,n:String(c.n||'未命名').slice(0,60),c:CAT[c.c]?c.c:'eat',city:CITY[c.city]?c.city:(c.lat<24?'tn':'tp'),area:'自己加的',lat:+c.lat,lng:+c.lng,r:'',wk:Array(6).fill(/^\d\d:\d\d-\d\d:\d\d$/.test(c.h||'')?[c.h]:null),h:/^\d\d:\d\d-\d\d:\d\d$/.test(c.h||'')?c.h:'',part:'',note:String(c.note||'').slice(0,300),price:'',tag:'',p:/^lh\d\/[\w-]+\/[\w\/-]{20,500}$/.test(c.p||'')?c.p:'',mine:true}}
 for(const d of DAYS){const a=Array.isArray(s.days&&s.days[d.id])?s.days[d.id]:[];const here=new Set();out.days[d.id]=a.filter(x=>{if(!x||!(BASE[x.id]||out.custom[x.id])||here.has(x.id))return false;const mv=(BASE[x.id]||{}).c==='move';if(!mv&&seen.has(x.id))return false;seen.add(x.id);here.add(x.id);return true}).map(x=>{const t=mins(x.t)!=null?x.t:'';return x.k&&t?{id:x.id,t,k:1}:{id:x.id,t}})}
 return out}

/* ---------- opening hours ---------- */
const seg=s=>{const[a,b]=s.split('-').map(mins);return[a,b<=a?b+1440:b]};
const hoursText=(p,i)=>p.wk[i]==null?'未查':p.wk[i].length?p.wk[i].join('、').replace(/-/g,'–'):'休息';
function check(p,di,t){
 if(p.c==='move')return null;
 if(p.dead)return{l:'bad',s:'Google 地图显示暂停营业'};
 const w=p.wk[di],m=mins(t);
 const bk=BOOK[p.id];if(bk&&bk.full)return{l:'bad',s:'线上订位已满'};
 if(w==null)return p.part?{l:'note',s:'营业时间'+p.part}:p.c==='sight'||p.c==='street'||p.c==='night'||p.mine?null:{l:'warn',s:'营业时间没查到，去之前看一眼'};
 if(m!=null&&di>0&&(p.wk[di-1]||[]).some(s=>seg(s)[1]>1440&&m<seg(s)[1]-1440))return null;
 if(!w.length)return{l:'bad',s:'周'+WD[di]+'休息'};
 if(m==null)return null;
 const ss=w.map(seg);if(ss.some(([a,b])=>m>=a&&m<b)){const e=ss.find(([a,b])=>m>=a&&m<b)[1];return e-m<30?{l:'warn',s:`到的时候只剩 ${e-m} 分钟就关门`}:null}
 const nx=ss.find(([a])=>a>m);const f=x=>String(Math.floor(x/60)%24).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
 return{l:'bad',s:nx?`${f(nx[0])} 才开门`:`${f(ss[ss.length-1][1])} 已经关门`};
}
const dist=(a,b)=>{const k=Math.PI/180,x=(b.lng-a.lng)*k*Math.cos((a.lat+b.lat)/2*k),y=(b.lat-a.lat)*k;return Math.hypot(x,y)*6371};
const dtext=k=>k<1?Math.max(10,Math.round(k*100)*10)+' 米':k<20?k.toFixed(1)+' 公里':Math.round(k)+' 公里';
const gm=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.mine?p.lat+','+p.lng:p.n.replace(/（.*?）/g,'')+' '+(CITY[p.city]||'')+' '+(p.area||''));
const ll=p=>p.lat+','+p.lng;
const dir=(a,b)=>`https://www.google.com/maps/dir/?api=1&origin=${ll(a)}&destination=${ll(b)}&travelmode=${dist(a,b)<1.2?'walking':'transit'}`;

/* ---------- saving: this device first, then the copy everyone with the link shares ---------- */
const KEY='tw6-v2',API='https://tw-trip-map-sync-128.netlify.app/trip'+(/[?&]room=test/.test(location.search)?'?c=2&room=test':'?c=2'),{merge,same}=TRIP;
let online='wait',ver=-1,busySync=false,again=false,timer=0,lastTouch=0,fails=0;
const PIC=/^lh\d\/[\w-]+\/[\w\/-]{20,500}$/;
const picURL=(id,w,h)=>{const s=PHOTO[id]||(S.custom[id]||{}).p;if(!s||!PIC.test(s))return'';const i=s.indexOf('/');return`https://${s.slice(0,i)}.googleusercontent.com${s.slice(i)}=w${w}-h${h}-n-k-no`};
const thumb=id=>{const u=picURL(id,176,144);return u?`<img class="th" src="${u}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`:''};
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'){const f=t.closest('figure');(f||t).remove()}},true);
const copyOf=x=>JSON.parse(JSON.stringify(x));
const lean=c=>({n:c.n,c:c.c,city:c.city,lat:c.lat,lng:c.lng,note:c.note||'',h:c.h||'',p:c.p||''});
const snapState=()=>copyOf({days:S.days,custom:Object.fromEntries(Object.entries(S.custom).sort((x,y)=>x[0]<y[0]?-1:1).map(([k,c])=>[k,lean(c)]))});
let base=(s=>({days:s.days,custom:{}}))(seed()); // the shared copy as this device last saw it
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify({...snapState(),base}))}catch(e){}}
function syncText(){const e=$('#sync');if(e)e.dataset.s=online;if(e)e.textContent=online==='wait'?'正在读取大家的最新改动':online==='on'?'打开这个链接的人都能改，改动会互相同步':'暂时连不上，改动先留在这台设备，连上后自动补发'}
function commit(fn,msg){const b=snapState();fn();S=clean(S);hist.push({b,a:snapState()});if(hist.length>60)hist.shift();saveLocal();render();if(msg)toast(msg,true);sync()}
function undo(){const h=hist.pop();if(!h)return;S=clean(merge(h.a,h.b,snapState()));saveLocal();render();toast('已撤销');sync()}
const editing=()=>drag||(Date.now()-lastTouch<15000&&/INPUT|SELECT/.test((document.activeElement||{}).tagName));
['input','focusin'].forEach(k=>document.addEventListener(k,()=>lastTouch=Date.now()));
function changed(x,y){const d=DAYS.filter(d=>!same(x.days[d.id],y.days[d.id])).map(d=>d.n+' 号');return d.length?d.join('、')+' 的行程有新改动':same(x.custom,y.custom)?'':'有人加了或改了地点'}
async function sync(){
 clearTimeout(timer);if(busySync){again=true;return}if(document.hidden&&same(snapState(),base))return;
 busySync=true;again=false;const sent=snapState(),mine=!same(sent,base),ac=new AbortController(),stop=setTimeout(()=>ac.abort(),12000);
 try{
  const r=await fetch(mine?API:API+'&v='+encodeURIComponent(ver),mine?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({base,mine:sent}),signal:ac.signal}:{signal:ac.signal});
  if(!r.ok)throw Error('sync '+r.status);const j=await r.json();
  while(editing())await new Promise(f=>setTimeout(f,400));
  if(j.days||ver===-1){
   const got=j.days?{days:j.days,custom:j.custom}:base,from=mine?sent:base,now=snapState();
   S=clean(merge(from,now,got));base=copyOf(got);const next=snapState();ver=j.v;
   if(!same(now,next)){const t=changed(now,next);if(ui.form)grab();render();if(t&&online==='on')toast(t)}
   saveLocal()}
  fails=0;if(online!=='on'){online='on';syncText()}if(!same(snapState(),base))again=true;
 }catch(e){fails++;if(online!=='off'){online='off';syncText()}}
 clearTimeout(stop);busySync=false;
 timer=setTimeout(sync,fails?Math.min(60000,4000*2**fails):again?150:Date.now()-lastTouch<300000?4000:12000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastTouch=Date.now();sync()}});addEventListener('online',sync);document.addEventListener('pointerdown',()=>{lastTouch=Date.now()});

/* ---------- planning a day ---------- */
const ctxOf=d=>({di:dIdx(d),start:place(ENDS[d][0]),end:ENDS[d][1]&&place(ENDS[d][1]),leave:ENDS[d][2],place,booked:x=>!!booked(x.id,d)});
const known=d=>S.days[d].filter(x=>place(x.id));
const pack=l=>l.map(x=>x.k?{id:x.id,t:x.t,k:1}:{id:x.id,t:x.t});
const retime=d=>{S.days[d]=pack(OPT.stamp(known(d),ctxOf(d)).stops)};
const tidyDay=d=>{S.days[d]=pack(OPT.optimize(known(d),ctxOf(d)).stops)};
const review=d=>OPT.review(known(d),ctxOf(d));
function bestDay(id){const p=place(id);let best=null;for(const d of DAYS){if(d.id==='d24'||(p.city==='tn'&&d.city!=='tn')||(p.city!=='tn'&&d.id==='d27'))continue;const c=ctxOf(d.id),now=known(d.id).filter(x=>x.id!==id),e=OPT.run(OPT.insert(now,{id,t:''},c),c).cost-OPT.run(now,c).cost;if(!best||e<best.e)best={d:d.id,e}}return best}
function putIn(id,day){ // place it, then let the planner find the order for that day
 const p=place(id);if(!p)return;let e=null;if(day==='auto'){const b=bestDay(id);day=b.d;e=b.e}
 const old=(dayOf(id)||{}).id,was=review(day).trav;ui.edit=null;let msg='';
 commit(()=>{if(old)S.days[old]=S.days[old].filter(x=>x.id!==id);const c=ctxOf(day);S.days[day]=OPT.insert(known(day),{id,t:''},c);tidyDay(day);
  const d=DAYS[dIdx(day)],x=S.days[day].find(y=>y.id===id),bad=check(p,dIdx(day),x.t),more=Math.round(review(day).trav-was);
  msg=`${p.n} 放到周${d.w}，约 ${x.t} 到${more>2?`，路上多约 ${more} 分钟`:''}${bad&&bad.l==='bad'?`。但${bad.s}`:e>400?'。这天已经很满，看看要不要拿掉一站':''}`});toast(msg,true)}
const span=x=>{x=Math.round(x);return x<60?x+' 分钟':Math.floor(x/60)+' 小时'+(x%60?' '+x%60+' 分':'')};
function legText(a,b){const k=dist(a,b),t=Math.max(1,Math.round(OPT.travel(a,b)));return k<.02?'就在同一处':k>100&&a.c==='move'&&b.c==='move'?`高铁约 ${span(t)}`:`${k<1.2?'走路':'坐车'}约 ${span(t)}`}
function suggest(d,from,to,meal){const mid=(from+to)/2,di=dIdx(d),near=S.days[d].map(x=>({p:place(x.id),t:mins(x.t)})).filter(o=>o.t!=null&&o.p.c!=='move'&&o.t>=from-90&&o.t<=to+90);if(!near.length)return[];
 return pool().filter(p=>(meal?OPT.isMeal(p):OPT.isFood(p))&&!p.dead&&!isFull(p.id)&&p.wk[di]&&p.wk[di].some(s=>{const[a,b]=seg(s);return mid>=a&&mid<b-20})).map(p=>({p,b:Math.min(...near.map(o=>dist(o.p,p)))})).filter(o=>o.b<2.5).sort((a,b)=>a.b-b.b).slice(0,2)}
function dayIssues(d){const r=review(d),o=[];if(r.begin==null)return o;
 if(r.needLunch&&!r.meals.lunch)o.push({s:'中午没排正餐',a:690,b:810,meal:true});if(r.needDinner&&!r.meals.dinner)o.push({s:'晚上没排正餐',a:1050,b:1170,meal:true});
 r.gaps.forEach(([a,b])=>{if(!o.some(x=>x.a<b&&x.b>a))o.push({s:`${OPT.hm(a)} 到 ${OPT.hm(b)} 没安排吃的`,a,b})});
 const z=S.days.d29;if(d==='d29'&&z.some(x=>x.id==='tpe')&&z[z.length-1].id!=='tpe')return[{s:'机场后面还排了别的，点「重新排顺路线」挪到前面',late:true}];if(r.home>1470&&d!=='d29')o.push({s:`要 ${OPT.hm(r.home)} 才回到酒店，太晚了`,late:true});return o}
/* Google Maps links. A phone takes a start, three stops and an end per link, so a day becomes a few links; train and flight legs are left out */
const goTo=(p,k)=>`https://www.google.com/maps/dir/?api=1&destination=${ll(p)}&travelmode=${k<1.2?'walking':'transit'}`;
function routeParts(d){const e=ENDS[d],pts=[e[0],...S.days[d].map(x=>x.id),e[1]].filter((x,i,l)=>x&&x!==l[i-1]).map(place).filter(Boolean),out=[];let cur=[];
 const end=()=>{if(cur.length>1)out.push(cur)};
 pts.forEach(p=>{const z=cur[cur.length-1];if(z&&(dist(z,p)>20||(z.c==='move'&&p.c==='move'&&dist(z,p)>3))){end();cur=[p];return}if(cur.length===5){end();cur=[z]}cur.push(p)});end();
 return out.map(a=>{const far=Math.max(...a.slice(1).map((p,i)=>dist(a[i],p))),mode=far<1.5?'walking':'driving',mid=a.slice(1,-1).map(ll).join('|');
  return{a,mode,url:`https://www.google.com/maps/dir/?api=1&origin=${ll(a[0])}&destination=${ll(a[a.length-1])}${mid?'&waypoints='+encodeURIComponent(mid):''}&travelmode=${mode}`}})}
const short=p=>p.n.replace(/（.*/,'').split(' ')[0];
function nowTW(){const t=new Date(Date.now()+288e5-180e5),k=t.toISOString().slice(0,10),d=DAYS.find(d=>k==='2026-12-'+d.n);return d?{day:d.id,m:t.getUTCHours()*60+t.getUTCMinutes()+300}:null}
function nextStop(d){const n=nowTW();if(!n||n.day!==d)return null;return S.days[d].find(x=>{let t=mins(x.t);if(t==null)return false;if(t<300)t+=1440;return t>=n.m})||null}
function routeHTML(d,plain){const r=routeParts(d);if(!r.length)return'';const n=plain?null:nextStop(d);
 return`${n?`<div class="next"><span>下一站：${n.t} ${esc(place(n.id).n)}</span><a class="btn pri" href="${goTo(place(n.id),9)}" target="_blank" rel="noopener">导航过去</a></div>`:''}<details class="route"${ui.route?' open':''}><summary>在 Google 地图打开整天路线</summary><p class="sm mut">Google 地图一次最多放 5 个点，所以分成几段。多站路线只能走路或开车，要坐捷运公交，就点每一站的${plain?'「导航」':'「从现在位置导航」'}。</p><ul>${r.map((x,i)=>`<li><a class="btn" href="${x.url}" target="_blank" rel="noopener"><b>第 ${i+1} 段，${x.mode==='walking'?'走路':'开车或打车'}</b><span>${x.a.map(p=>esc(short(p))).join('、')}</span></a></li>`).join('')}</ul></details>`}
function checkHTML(d,plain){const r=review(d.id);if(r.begin==null)return'';const m=(k,n)=>r.meals[k]?`<li>${n}：${OPT.hm(r.meals[k].t)} ${esc(r.meals[k].p.n)}</li>`:'';
 return`<div class="chk"><ul>${r.needLunch?m('lunch','午饭'):''}${r.needDinner?m('dinner','晚饭'):''}${r.air?'<li>午饭：到机场吃</li>':''}<li>路上合计约 ${span(r.trav)}</li></ul>${(plain?[]:dayIssues(d.id)).map(o=>`<div class="flag bad">${o.s}</div>${o.late?'':`<div class="rowlinks">${suggest(d.id,o.a,o.b,o.meal).map(x=>`<button class="btn" data-a="add" data-v="${x.p.id}" data-day="${d.id}">加 ${esc(x.p.n)}</button>`).join('')||'<span class="sm mut">附近没有合适的，去「没排进去」里挑一家</span>'}</div>`}`).join('')}<div class="rowlinks"><button class="btn" data-a="opt">重新排顺路线</button><button class="btn" data-a="newin" data-v="${d.id}">加新地点到这天</button></div>${routeHTML(d.id,plain)}</div>`}
function anchHTML(d,end){const a=S.days[d.id],id=ENDS[d.id][end?1:0];if(!id||!a.length||(!end&&a[0].id===id))return'';const p=place(id),q=place(a[end?a.length-1:0].id),r=review(d.id);if(r.begin==null)return'';
 const leg=phone()?`<div class="leg"><a href="${dir(end?q:p,end?p:q)}" target="_blank" rel="noopener">${legText(end?q:p,end?p:q)}</a></div>`:`<div class="leg">${legText(end?q:p,end?p:q)}，<a href="${dir(end?q:p,end?p:q)}" target="_blank" rel="noopener">看怎么走</a>，<a href="${goTo(end?p:q,dist(p,q))}" target="_blank" rel="noopener">从现在位置导航</a></div>`,un=STAYS[id]?`<button class="lk" data-a="stay" data-v="${id}">${p.set?'改位置':'还没定，点这里设位置'}</button>`:'';
 const row=`<div class="anch"><b>${OPT.hm(end?r.home:r.begin)}</b> ${end?'回到':'从'}${esc(p.n.replace(/（.*/,''))}${end?'':'出发'}${p.set?`（${esc(p.note)}）`:''} ${un}</div>`;return end?leg+row:row+leg}

/* ---------- booking and share link ---------- */
const booked=(id,day)=>{const b=BOOK[id];return b&&b.d&&(!day||b.d===day)?b:null};
const isFull=id=>!!(BOOK[id]&&BOOK[id].full);
const bookBtn=(id,big)=>{const b=BOOK[id];if(!b)return'';const c='btn bk'+(big?' pri':'');if(b.full)return big?`<a class="btn bk" href="tel:${b.tel}">打电话问当天空位</a>`:'';if(!b.u)return`<a class="${c}" href="tel:${b.tel}">电话订位</a>`;return`<a class="${c}" href="${b.u}" target="_blank" rel="noopener">${b.d?'店家订位页':b.l||'订位'}</a>`};

/* ---------- panel ---------- */
const ICON={grip:'<svg viewBox="0 0 12 18" aria-hidden="true" fill="currentColor"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>',more:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h12M4 14h12"/><circle cx="8" cy="6" r="2.2" fill="var(--panel)"/><circle cx="13" cy="14" r="2.2" fill="var(--panel)"/></svg>',x:'<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg>'};
const col=p=>`--c:var(--${p.c})`;
const problems=d=>S.days[d.id].filter(x=>{const c=check(place(x.id),dIdx(d.id),x.t);return c&&c.l==='bad'}).length+dayIssues(d.id).length;
const dayOpts=(cur,first)=>`<option value="">${first}</option>${cur?'':'<option value="auto">自动挑一天</option>'}`+DAYS.map(d=>`<option value="${d.id}"${d.id===cur?' disabled':''}>周${d.w} ${d.n}</option>`).join('');
function renderDays(){$('#days').innerHTML=`<button class="day" data-a="day" data-v="all" aria-pressed="${ui.day==='all'}"><b>总览</b></button>`+DAYS.map(d=>{const k=problems(d);return`<button class="day${k?' has':''}" data-a="day" data-v="${d.id}" data-drop="${d.id}" aria-pressed="${ui.day===d.id}" aria-label="12 月 ${d.n} 日 周${d.w}${k?`，${k} 处时间有问题`:''}"><b>${d.n}</b><span>周${d.w}</span></button>`}).join('')}
function renderTabs(){$('#tabs').innerHTML=[['plan','行程'],['pool','没排进去 '+pool().length],['tips','建议']].map(([k,t])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${ui.tab===k}">${t}</button>`).join('')}
function stopHTML(d,x,i,arr,lates){const p=place(x.id),c=check(p,dIdx(d.id),x.t),ed=ui.edit===x.id;
 const prev=i?arr[i-1]:null,late=prev&&mins(prev.t)!=null&&mins(x.t)!=null&&mins(x.t)<mins(prev.t);
 const h=p.c==='move'?'':hoursText(p,dIdx(d.id));
 return(prev?`<li class="leg">${legText(place(prev.id),p)}，<a href="${dir(place(prev.id),p)}" target="_blank" rel="noopener">看怎么走</a>，<a href="${goTo(p,dist(place(prev.id),p))}" target="_blank" rel="noopener">从现在位置导航</a></li>`:'')+
 `<li class="stop ${p.c}${ui.sel===p.id?' sel':''}" data-i="${i}" data-id="${p.id}" style="${col(p)}"><span class="grip" data-grip="${p.id}" title="拖动">${ICON.grip}</span><button class="main" data-a="sel" data-v="${p.id}">${thumb(p.id)}<span class="nm"><span class="num">${i+1}</span>${esc(p.n)}</span><span class="meta">${x.t?`${x.k?'固定':'约'} ${x.t} 到`:'没定时间'}${h&&h!=='未查'?`，营业 ${h}`:''}</span>${booked(p.id)?`<span class="flag ${booked(p.id,d.id)&&x.t===BOOK[p.id].t?'ok':'bad'}" style="display:block">${booked(p.id,d.id)&&x.t===BOOK[p.id].t?`已订位 ${BOOK[p.id].t}`:`订的是周${DAYS[dIdx(BOOK[p.id].d)].w} ${BOOK[p.id].t}，改时间要先联系店家`}</span>`:''}${c?`<span class="flag ${c.l}" style="display:block">${esc(c.s)}</span>`:''}${late?'<span class="flag warn" style="display:block">时间比上一站早</span>':lates.includes(p.id)?'<span class="flag warn" style="display:block">从上一站过来可能来不及</span>':''}</button><button class="more" data-a="edit" data-v="${p.id}" aria-expanded="${ed}" aria-label="调整 ${esc(p.n)}">${ICON.more}</button>${BOOK[p.id]&&!isFull(p.id)?`<div class="bkr">${bookBtn(p.id)}</div>`:''}${ed?`<div class="edit"><label>几点到<input type="time" value="${x.t}" data-time="${p.id}"></label>${x.k?`<button class="btn" data-a="free" data-v="${p.id}">不固定时间</button>`:''}<select data-move="${p.id}" aria-label="移到哪天">${dayOpts(d.id,'移到')}</select><button class="btn" data-a="up" data-v="${p.id}" ${i?'':'disabled'}>上移</button><button class="btn" data-a="down" data-v="${p.id}" ${i<arr.length-1?'':'disabled'}>下移</button><button class="btn del" data-a="out" data-v="${p.id}">移出这天</button></div>`:''}</li>`}
const PHONE=matchMedia('(max-width:820px)'),phone=()=>PHONE.matches;
function stopM(d,x,i,arr,lates,next,last){const p=place(x.id),c=check(p,dIdx(d.id),x.t),ed=ui.edit===x.id,prev=i?arr[i-1]:null,h=p.c==='move'?'':hoursText(p,dIdx(d.id)),bk=booked(p.id),good=bk&&booked(p.id,d.id)&&x.t===BOOK[p.id].t;
 const late=prev&&mins(prev.t)!=null&&mins(x.t)!=null&&mins(x.t)<mins(prev.t),fl=(l,t)=>`<span class="flag ${l}">${t}</span>`;
 return(prev?`<li class="leg"><a href="${dir(place(prev.id),p)}" target="_blank" rel="noopener">${legText(place(prev.id),p)}</a></li>`:'')+
 `<li class="stop ph ${p.c}${next?' nx':''}" data-i="${i}" data-id="${p.id}" style="${col(p)}"><div class="when"><b>${x.t||'未定'}</b>${x.k?'<small>固定</small>':''}<span class="grip" data-grip="${p.id}" title="拖动排序">${ICON.grip}</span></div><div class="what"><button class="main" data-a="sel" data-v="${p.id}">${next?'<span class="tag">下一站</span>':last?'<span class="tag old">上一站</span>':''}<span class="nm"><span class="num">${i+1}</span><span>${esc(p.n)}</span></span>${h&&h!=='未查'?`<span class="meta">营业 ${h}</span>`:''}${bk?fl(good?'ok':'bad',good?'已订位 '+BOOK[p.id].t:`订的是周${DAYS[dIdx(BOOK[p.id].d)].w} ${BOOK[p.id].t}，改时间要先联系店家`):''}${c?fl(c.l,esc(c.s)):''}${late?fl('warn','时间比上一站早'):lates.includes(p.id)?fl('warn','从上一站过来可能来不及'):''}</button>
 <div class="do"><a class="btn go${next?' pri':''}" href="${goTo(p,9)}" target="_blank" rel="noopener">${next?'导航过去':'导航'}</a><button class="btn" data-a="edit" data-v="${p.id}" aria-expanded="${ed}">${ed?'收起':'调整'}</button>${BOOK[p.id]&&!isFull(p.id)?bookBtn(p.id):''}</div>${thumb(p.id)?`<button class="pic" data-a="sel" data-v="${p.id}" tabindex="-1" aria-hidden="true">${thumb(p.id)}</button>`:''}${ed?`<div class="edit"><label>几点到<input type="time" value="${x.t}" data-time="${p.id}"></label>${x.k?`<button class="btn" data-a="free" data-v="${p.id}">不固定时间</button>`:''}<select data-move="${p.id}" aria-label="移到哪天">${dayOpts(d.id,'移到哪天')}</select><button class="btn" data-a="up" data-v="${p.id}" ${i?'':'disabled'}>上移</button><button class="btn" data-a="down" data-v="${p.id}" ${i<arr.length-1?'':'disabled'}>下移</button><button class="btn del" data-a="out" data-v="${p.id}">移出这天</button></div>`:''}</div></li>`}
function planM(d){const a=S.days[d.id],r=review(d.id),n=nextStop(d.id),nw=nowTW(),at=n?a.indexOf(n):a.length,hide=nw&&nw.day===d.id&&at>1?at-1:0,fold=hide&&!ui.past,lates=r.late||[],iss=dayIssues(d.id);
 return`<h2>${d.t}</h2>
 ${iss.map(o=>`<div class="flag bad">${o.s}</div>${o.late?'':`<div class="rowlinks">${suggest(d.id,o.a,o.b,o.meal).map(x=>`<button class="btn" data-a="add" data-v="${x.p.id}" data-day="${d.id}">加 ${esc(x.p.n)}</button>`).join('')}</div>`}`).join('')}
 <details class="info"${ui.info?' open':''}><summary>当天安排和整天导航</summary><p>${d.p}</p>${checkHTML(d,true)}</details>
 ${hide?`<button class="btn wide past" data-a="past" aria-expanded="${!fold}">${fold?`显示前面的 ${hide} 站`:`收起前面的 ${hide} 站`}</button>`:''}${fold?'':anchHTML(d)}<ol id="list"${fold?' class="cut"':''}>${a.map((x,i)=>fold&&i<hide?'':stopM(d,x,i,a,lates,n===x,hide&&i===at-1)).join('')}</ol>${anchHTML(d,true)}<button class="btn wide" data-a="newin" data-v="${d.id}">加新地点到这天</button>${nearHTML(d)}`}
function nearHTML(d){const di=dIdx(d.id),st=ahead(d.id).map(x=>place(x.id)).filter(p=>p.c!=='move');if(!st.length)return'';
 const c=pool().filter(p=>!p.dead&&!isFull(p.id)&&!(p.wk[di]&&!p.wk[di].length)).map(p=>{let b=1e9,w;st.forEach(s=>{const k=dist(s,p);if(k<b){b=k;w=s}});return{p,b,w}}).filter(o=>o.b<1.3).sort((a,b)=>a.b-b.b||(+b.p.r||0)-(+a.p.r||0)).slice(0,6);
 return c.length?`<section class="near"><h3>顺路还能加</h3><ul>${c.map(o=>phone()?piM(o.p,`离${esc(o.w.n)} ${dtext(o.b)}${o.p.wk[di]?`，营业 ${hoursText(o.p,di)}`:''}`,'',`<button class="btn" data-a="add" data-v="${o.p.id}" data-day="${d.id}">加到 ${d.n} 号</button>`):`<li class="pi ${o.p.c}" style="${col(o.p)}"><span class="grip" data-grip="${o.p.id}">${ICON.grip}</span><button class="main" data-a="sel" data-v="${o.p.id}">${thumb(o.p.id)}<span class="nm"><span class="dot"></span>${esc(o.p.n)}</span><span class="meta">离${esc(o.w.n)} ${dtext(o.b)}${o.p.wk[di]?`，营业 ${hoursText(o.p,di)}`:''}</span></button><button class="btn" data-a="add" data-v="${o.p.id}" data-day="${d.id}">加入</button></li>`).join('')}</ul></section>`:''}
function planHTML(){
 if(ui.day==='all')return`<p class="mut">12 月 24 到 29 日，台北四天，台南两天一夜。点一天看细节${phone()?'。':'，'}${phone()?'':'地图会飞过去。'}</p><ul>${DAYS.map(d=>{const a=S.days[d.id].filter(x=>place(x.id).c!=='move'),k=problems(d);return`<li class="ov"><button data-a="day" data-v="${d.id}"><span class="d">${d.n}<small>周${d.w}</small></span><span><b>${d.t}</b><em>${esc(a.slice(0,5).map(x=>place(x.id).n.split(/ |（/)[0]).join('、'))}${a.length>5?` 等 ${a.length} 处`:''}</em>${k?`<span class="flag bad">${k} 处要调整</span>`:''}</span></button></li>`}).join('')}</ul>`;
 const d=DAYS.find(x=>x.id===ui.day),a=S.days[d.id];
 if(phone()&&a.length)return planM(d);
 return`<h2>${d.t}</h2><p class="mut sm">${d.p}</p>${a.length?`${checkHTML(d)}${anchHTML(d)}<ol id="list">${(l=>a.map((x,i)=>stopHTML(d,x,i,a,l)).join(''))(review(d.id).late||[])}</ol>${anchHTML(d,true)}<p class="sm mut" style="margin-top:14px">时间是按路程、营业时间和大概停留多久估的。加进新地方会自动重排这天；自己拖动排序就照你的顺序，只重算时间。改过的到达时间会固定住。拖到上面的日期就换天。</p>`:`<div id="list" style="padding:24px 0"><p>这天还是空的。去「没排进去」里挑几个，拖到上面的 ${d.n} 号。</p><button class="btn" data-a="tab" data-v="pool">打开没排进去</button></div>`}${nearHTML(d)}`}
function match(p){const q=ui.q.trim().toLowerCase();return(ui.cat==='all'||p.c===ui.cat||(ui.cat==='tw'&&p.tag==='tw')||(ui.cat==='book'&&BOOK[p.id]&&!isFull(p.id))||(ui.cat==='eat'&&p.c==='night'))&&(ui.city==='all'||p.city===ui.city||(ui.city==='x'&&!['tp','tn'].includes(p.city)))&&(!q||(p.n+p.area+p.note).toLowerCase().includes(q))}
const ahead=d=>{const a=S.days[d]||[],n=nextStop(d);return n?a.slice(Math.max(0,a.indexOf(n)-1)):a}; // today: what is still to come
const nearDay=p=>{let b=1e9,w=null;for(const x of ahead(ui.day)){const s=place(x.id);if(s.c==='move')continue;const k=dist(s,p);if(k<b){b=k;w=s}}return{b,w}};
function piM(p,meta,flags,act){return`<li class="pi ${p.c}" style="${col(p)}"><button class="main" data-a="sel" data-v="${p.id}"><span class="nm"><span class="dot"></span>${esc(p.n)}</span><span class="meta">${meta}</span>${flags}</button><div class="do">${act}</div>${thumb(p.id)?`<button class="pic" data-a="sel" data-v="${p.id}" tabindex="-1" aria-hidden="true">${thumb(p.id)}</button>`:''}</li>`}
function poolItems(){const g={};pool().filter(match).forEach(p=>{const k=CITY[p.city]+(p.area!==CITY[p.city]?' '+p.area:'');(g[k]??=[]).push(p)});
 let ks=Object.keys(g);const D=phone()&&S.days[ui.day]&&S.days[ui.day].length?DAYS.find(d=>d.id===ui.day):null,far={};if(D){for(const k of ks){g[k].forEach(p=>far[p.id]=nearDay(p));g[k].sort((a,b)=>far[a.id].b-far[b.id].b)}ks.sort((a,b)=>far[g[a][0].id].b-far[g[b][0].id].b)}
 if(!ks.length)return'<p class="mut">没有符合的地方。换个词，或者把筛选改回「全部」。</p>';
 const cur=ui.day!=='all'?ui.day:null;
 return ks.map(k=>`<div class="gh"><span>${esc(k)}</span></div><ul>${g[k].map(p=>{const off=p.dead?'':[...WD].filter((_,i)=>p.wk[i]&&!p.wk[i].length).join('、');if(phone()){const o=far[p.id],shut=D&&p.wk[dIdx(D.id)]&&!p.wk[dIdx(D.id)].length;return piM(p,[p.r&&p.r+' 分',p.tag&&TAG[p.tag],off&&'周'+off+'休'].filter(Boolean).join('，')||CAT[p.c],(o&&o.w&&o.b<30?`<span class="meta" style="display:block">离${esc(o.w.n)} ${dtext(o.b)}</span>`:'')+(p.dead?'<span class="flag bad">暂停营业</span>':isFull(p.id)?'<span class="flag bad">线上订位已满</span>':'')+(p.note?`<span class="meta" style="display:block">${esc(p.note)}</span>`:''),(D&&!shut&&!p.dead?`<button class="btn" data-a="add" data-v="${p.id}" data-day="${D.id}">加到 ${D.n} 号</button>`:'')+`<select data-move="${p.id}" aria-label="把 ${esc(p.n)} 加到哪天">${dayOpts(null,D&&!shut&&!p.dead?'别的天':'加到')}</select>`)}return`<li class="pi ${p.c}" style="${col(p)}"><span class="grip" data-grip="${p.id}">${ICON.grip}</span><button class="main" data-a="sel" data-v="${p.id}">${thumb(p.id)}<span class="nm"><span class="dot"></span>${esc(p.n)}</span><span class="meta">${[p.r&&p.r+' 分',p.tag&&TAG[p.tag],off&&'周'+off+'休'].filter(Boolean).join('，')||CAT[p.c]}</span>${p.dead?'<span class="flag bad">暂停营业</span>':isFull(p.id)?'<span class="flag bad">线上订位已满</span>':''}${p.note?`<span class="meta" style="display:block">${esc(p.note)}</span>`:''}</button><select data-move="${p.id}" aria-label="把 ${esc(p.n)} 加到哪天">${dayOpts(null,'加到')}</select></li>`}).join('')}</ul>`).join('')}
const formMsg=f=>`${f.msg?`<p class="sm mut" style="margin:0">${esc(f.msg)} <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(f.q||'')}" target="_blank" rel="noopener">在 Google 地图找</a></p>`:''}${f.found?`<ul class="found">${f.found.map((r,i)=>`<li><button type="button" data-a="take" data-v="${i}"><b>${esc(r.n)}</b><span class="meta">${esc(r.a)}</span></button></li>`).join('')}</ul>`:''}`;
function formHTML(f){if(phone()&&!f.ll&&!f.man)return`<form class="form" id="form"><b>${f.stay?'住在哪里':'加新地点'}</b><label>店名、地址，或 Google 地图的分享链接<input name="q" id="fq" maxlength="600" enterkeyhint="search" value="${esc(f.q||'')}" placeholder="阜杭豆漿"></label><button type="button" class="btn pri big" data-a="find">${ui.finding?'在找':'查找'}</button>${formMsg(f)}<div class="act"><button type="button" class="btn" data-a="pick">在地图上选</button><button type="button" class="btn" data-a="byhand">自己填</button><button type="button" class="btn" data-a="noform">取消</button></div></form>`;const st=f.stay,opt=(v,t)=>`<option value="${v}"${f.day===v?' selected':''}>${t}</option>`;
 if(phone())return`<form class="form" id="form"><b>${st?'住在哪里':'加新地点'}</b><input type="hidden" name="q" value="${esc(f.q||'')}">${formMsg(f)}<label>名字<input name="n" required maxlength="60" value="${esc(f.n||'')}"></label>${f.ll&&!f.man?`<input type="hidden" name="ll" value="${esc(f.ll)}">`:`<label>位置（经纬度）<input name="ll" placeholder="也可以点下面在地图上选" value="${esc(f.ll||'')}"></label>`}${st?'<p class="sm mut" style="margin:0">这个网页是公开的，拿到链接的人都看得到，写个附近的地标就够用。</p>':`<label>放到哪天<select name="day">${opt('auto','自动挑最顺的一天')}${DAYS.map(d=>opt(d.id,`周${d.w} ${d.n}`)).join('')}${opt('none','先不排')}</select></label><label>类型<select name="c">${['eat','cafe','shop','temple','street','sight','night'].map(k=>`<option value="${k}"${f.c===k?' selected':''}>${CAT[k]}</option>`).join('')}</select></label><details class="info"><summary>补充营业时间和备注</summary><label>营业时间<span class="srch"><input type="time" name="h1" aria-label="开门" value="${esc(f.h1||'')}"><input type="time" name="h2" aria-label="关门" value="${esc(f.h2||'')}"></span></label><label>备注<input name="note" maxlength="300" value="${esc(f.note||'')}"></label></details>`}<button class="btn pri big">${st?'就住这里':'加进来'}</button><div class="act"><button type="button" class="btn" data-a="pick">在地图上选位置</button><button type="button" class="btn" data-a="again">重新搜</button><button type="button" class="btn" data-a="noform">取消</button></div></form>`;
 return`<form class="form" id="form"><b>${st?'住在哪里':'加新地点'}</b><label>店名、地址，或 Google 地图的分享链接<span class="srch"><input name="q" id="fq" maxlength="600" value="${esc(f.q||'')}" placeholder="阜杭豆漿"><button type="button" class="btn" data-a="find">${ui.finding?'在找':'查找'}</button></span></label>
 ${formMsg(f)}
 <label>名字<input name="n" required maxlength="60" value="${esc(f.n||'')}"></label><label>位置<input name="ll" placeholder="查找后自动填，也可以在地图上选" value="${esc(f.ll||'')}"></label>${st?'<p class="sm mut" style="margin:0">这个网页是公开的，拿到链接的人都看得到，写个附近的地标就够用。</p>':`<label>类型<select name="c">${['eat','cafe','shop','temple','street','sight','night'].map(k=>`<option value="${k}"${f.c===k?' selected':''}>${CAT[k]}</option>`).join('')}</select></label><label>营业时间（不知道就空着）<span class="srch"><input type="time" name="h1" aria-label="开门" value="${esc(f.h1||'')}"><input type="time" name="h2" aria-label="关门" value="${esc(f.h2||'')}"></span></label><label>备注<input name="note" maxlength="300" value="${esc(f.note||'')}"></label><label>放到哪天<select name="day">${opt('auto','自动挑最顺的一天')}${DAYS.map(d=>opt(d.id,`周${d.w} ${d.n}`)).join('')}${opt('none','先不排')}</select></label>`}<div class="act"><button class="btn pri">${st?'就住这里':'加进来'}</button><button type="button" class="btn" data-a="pick">${ui.pick?'在地图上点一下':'在地图上选'}</button><button type="button" class="btn" data-a="noform">取消</button></div></form>`}
/* place search: a Google Maps link goes through our own small service, a name goes to OpenStreetMap's index */
const fromURL=q=>{const m=/!3d(-?[\d.]+)!4d(-?[\d.]+)/.exec(q)||/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(q),n=/\/place\/([^/@?]+)/.exec(q);let t='';try{t=n?decodeURIComponent(n[1].replace(/\+/g,' ')):''}catch(e){}return m?{n:t,a:'',lat:+m[1],lng:+m[2]}:null};
let toTrad=null;async function trad(q){if(!toTrad)toTrad=await new Promise(ok=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/opencc-js@1.0.5/dist/umd/cn2t.js';s.onload=()=>{try{ok(OpenCC.Converter({from:'cn',to:'tw'}))}catch(e){ok(x=>x)}};s.onerror=()=>ok(x=>x);setTimeout(()=>ok(x=>x),6000);document.head.append(s)});return toTrad(q)}
const getJSON=u=>fetch(u,{signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const guess=(k,v)=>v==='cafe'?'cafe':v==='place_of_worship'?'temple':k==='shop'?'shop':/restaurant|fast_food|food_court|bar|pub|ice_cream/.test(v)?'eat':k==='tourism'||k==='historic'?'sight':'';
async function lookup(q){const link=/https?:\/\/\S+/.exec(q);
 if(link){const r=fromURL(link[0])||await getJSON(API+'&link='+encodeURIComponent(link[0]));if(r.lat)return[{n:r.n||'',a:r.n?'来自 Google 地图链接':'',lat:r.lat,lng:r.lng}];if(!r.n)return[];q=r.n}
 const t=await trad(q),out=[];
 try{(await getJSON('https://photon.komoot.io/api/?lang=default&limit=6&bbox=119.9,21.8,122.1,25.4&q='+encodeURIComponent(t))).features.forEach(f=>{const p=f.properties,[lng,lat]=f.geometry.coordinates;if(p.name)out.push({n:p.name,a:[p.city||p.county,p.district,p.street&&p.street+(p.housenumber?p.housenumber+'號':'')].filter(Boolean).join(' '),lat,lng,c:guess(p.osm_key,p.osm_value)})})}catch(e){}
 if(!out.length)(await getJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=tw&limit=5&accept-language=zh-TW&q='+encodeURIComponent(t))).forEach(r=>out.push({n:r.name||r.display_name.split(',')[0],a:r.display_name.split(', ').slice(1,5).join(' '),lat:+r.lat,lng:+r.lon,c:guess(r.category,r.type)}));
 return out}
function poolHTML(){const f=ui.form;if(f&&phone())return formHTML(f);return`<div class="filters"><input id="q" type="search" placeholder="搜店名或地区" aria-label="搜店名或地区" value="${esc(ui.q)}"><select id="fcity" aria-label="城市"><option value="all">所有城市</option><option value="tp">台北</option><option value="tn">台南</option><option value="x">其他城市</option></select></div><div class="filters">${[['all','全部'],['eat','吃的'],['shop','衣服'],['tw','台湾品牌'],['cafe','咖啡店'],['temple','寺庙'],['street','老街文创'],['sight','景点'],['book','能订位']].map(([k,t])=>`<button class="chip" data-a="cat" data-v="${k}" aria-pressed="${ui.cat===k}">${t}</button>`).join('')}</div>
 ${f?formHTML(f):'<button class="btn pri" data-a="form">加新地点</button>'}<div id="pitems">${poolItems()}</div>`}
const see=(a,t)=>`<button class="lk" data-a="area" data-v="${a}">${t||'在地图上看'}</button>`,one=(id,t)=>`<button class="lk" data-a="sel" data-v="${id}">${t||esc(place(id).n)}</button>`;
function tipsHTML(){const bk=(id,s)=>`<div class="tip"><b>${esc(place(id).n)}</b><p>${s}</p><div class="rowlinks">${bookBtn(id)}${one(id,'看详情')}</div></div>`;return`<h2>订位</h2><p class="mut">空位是 12 月 22 日按两个人查的，会变，以订位页为准。</p>
${bk('jijia','已订周五 17:00。长春路本店。')}
${bk('shaojiu','已订周六 19:30。')}
${bk('barmood2','周六燒鳩吃完想续摊可以来，就在旁边。查的时候 21:30 和 23:30 还有位。行程里没排，因为会很晚才回酒店。')}
${bk('barmood','24 到 26 号线上全满，只剩 27 号 23:00 和 28 号。行程里没排。')}
${bk('sanhu','周五 20:00 前已满。周一 18:00 到 20:00 还有位，想坐下来吃就用它换南機場那几家。')}
<div class="tip"><b>已满，没有排</b><p>万端 By 肝苦嘆呷郎：线上订位 12 月 24 日到 1 月 31 日全满。店家说可以当天 15:00 到 16:00 打电话问。</p>${one('wanduan','看详情')}</div>
<h2 style="margin-top:30px">寺庙</h2>
<div class="tip"><b>台北看三座</b><p>霞海城隍廟在周五上午的迪化街上，龍山寺排在周五晚上，保安宮放在最后一天早上，隔壁就是孔廟。行天宮和松山慈祐宮在备选里。</p><div class="rowlinks">${one('longshan')}${one('baoan')}</div></div>
<div class="tip"><b>台南都能走着看</b><p>孔廟、天壇、祀典武廟、大天后宮连成一条线，排在周日下午。安平開臺天后宮放在周一上午。</p>${see('old')}</div>
<h2 style="margin-top:30px">老街、文创和咖啡</h2>
<div class="tip"><b>台北</b><p>大稻埕配琢磨咖啡，赤峰街配北風社，富錦街配富錦樹，都已排进去。華山和興波咖啡没排，下雨时可以拿来换。</p><div class="rowlinks">${see('ddc','看大稻埕')}${see('fj','看富錦街')}${see('hs','看華山')}</div></div>
<div class="tip"><b>台南</b><p>府中街、窄門咖啡、林百貨、蝸牛巷，傍晚到神農街。窄門人多时，换成錫鼓或杏源珈琲，都在附近。</p><div class="rowlinks">${one('xiqu')}${one('xingyuan')}</div></div>
<h2 style="margin-top:30px">衣服</h2>
<div class="tip"><b>東區：街头和台湾潮牌最密</b><p>GOOPi、IONISM、INVINCIBLE、PHANTACi、plain-me 走路就能串完。大多 14:00 开、22:00 关。排在周六下午。</p>${see('east')}</div>
<div class="tip"><b>中山赤峰街和大稻埕：设计师小店</b><p>INF 和 House of Story Wear 最有台湾味，11:00 就开。赤峰街的店 13:00 到 14:00 开门。排在周五。</p>${see('zs')}</div>
<div class="tip"><b>西門町：年轻、便宜、杂</b><p>周五看完龍山寺顺路去，累了直接回酒店也行。</p>${see('xm')}</div>
<h2 style="margin-top:30px">出发前要处理</h2>
<div class="tip"><b>27 号台南、28 号台北的住宿</b><p>还没看到订单，先按台南國華街一带、台北西門一带算路程。定好后在当天行程里点「设位置」，出发和回去的时间会跟着重算。</p></div>
<div class="tip"><b>27 号去、28 号回的高铁</b><p>行程按 27 号 08:00 左右到台北車站、28 号 15:00 到高铁台南站算。25 到 27 号是三天连假，票可能会紧。余位还没查，先订好票，再定当天的时间。</p></div>
<p class="sm mut" style="margin-top:18px">营业时间来自 12 月 22 日前后查到的 Google 地图，节日可能临时改。写着「没查到」的，去之前再看一眼。楼高和路线弧线是示意，两站之间写的是直线距离。</p>`}
function render(){const b=$('#body'),ae=document.activeElement,key=ae&&b.contains(ae)?[ae.dataset.a,ae.dataset.v,ae.id]:null,st=b.scrollTop;
 const old={};b.querySelectorAll('.stop').forEach(e=>old[e.dataset.id]=e.getBoundingClientRect().top);
 document.body.dataset.view=ui.tab==='pool'&&ui.form?'form':ui.tab==='plan'&&ui.day==='all'?'all':ui.tab;renderDays();renderTabs();$('#undo').disabled=!hist.length;
 b.innerHTML=ui.tab==='plan'?planHTML():ui.tab==='pool'?poolHTML():tipsHTML();const fc=$('#fcity');if(fc)fc.value=ui.city;
 b.scrollTop=st;
 if(!calm())b.querySelectorAll('.stop').forEach(e=>{const o=old[e.dataset.id];if(o==null)return;const dy=o-e.getBoundingClientRect().top;if(Math.abs(dy)>3)e.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})});
 if(key){const t=key[2]?document.getElementById(key[2]):[...b.querySelectorAll('[data-a]')].find(e=>e.dataset.a===key[0]&&e.dataset.v===key[1]);if(t&&t!==document.activeElement){t.focus({preventScroll:true})}}
 renderCard();if(window.MAP)MAP.update()}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function renderCard(){const c=$('#card'),p=ui.sel&&place(ui.sel),fresh=p&&c.dataset.id!==p.id;c.style.transform='';layers();if(!p){c.classList.remove('on');c.dataset.id='';return}c.dataset.id=p.id;if(fresh)c.scrollTop=0;
 const d=dayOf(p.id),known=p.c!=='move'&&p.wk.some(w=>w!=null);
 c.innerHTML=`<button class="x" data-a="close" aria-label="关闭">${ICON.x}</button>${picURL(p.id,1)?`<figure><img src="${picURL(p.id,760,400)}" alt="${esc(p.n)}的照片" referrerpolicy="no-referrer"><figcaption>照片来自 Google 地图</figcaption></figure>`:''}<h2>${esc(p.n)}</h2><p class="sm mut">${esc([CAT[p.c],p.area,p.r&&p.r+' 分',p.price,p.tag&&TAG[p.tag]].filter(Boolean).join('，'))}</p>${booked(p.id)?`<p class="flag ok">已订位：周${DAYS[dIdx(BOOK[p.id].d)].w} ${BOOK[p.id].t}</p>`:isFull(p.id)?'<p class="flag bad">线上订位已满</p>':''}${p.note?`<p class="sm">${esc(p.note)}</p>`:''}${known?`<div class="hrs">${DAYS.map((x,i)=>`<div class="${p.wk[i]&&!p.wk[i].length?'off':''}${d&&d.id===x.id?' cur':''}"><b>周${x.w}</b>${p.wk[i]==null?'未查':p.wk[i].length?p.wk[i].map(s=>s.replace('-','<br>')).join('<br>'):'休'}</div>`).join('')}</div>`:p.c==='move'?'':`<p class="sm flag warn">${esc(p.part?'营业时间'+p.part:'营业时间没查')}</p>`}
 <div class="act">${bookBtn(p.id,true)}${p.c==='move'?'':`<select data-move="${p.id}" aria-label="加到哪天">${dayOpts(d&&d.id,d?`在周${d.w}，移到`:'加到哪天')}</select>`}<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit" href="${gm(p)}" target="_blank" rel="noopener">Google 地图</a>${phone()&&!ui.map?`<button class="btn" data-a="onmap" data-v="${p.id}">在地图上看</button>`:''}<a class="btn first" href="${goTo(p,9)}" target="_blank" rel="noopener">导航过去</a>${d&&p.c!=='move'?`<button class="btn del" data-a="out" data-v="${p.id}">移出</button>`:''}${p.mine?`<button class="btn del" data-a="kill" data-v="${p.id}">删掉</button>`:''}</div>`;c.classList.add('on')}
let tt;function toast(s,u){const t=$('#toast');t.innerHTML=`<span>${esc(s)}</span>${u?'<button data-a="undo">撤销</button>':''}`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),4200)}

/* ---------- phone: the map is a drawer on the right, details are a sheet from below ---------- */
let pushed=false,skip=0;
function layers(){const ph=phone(),m=ph&&!!ui.map,open=ph&&(m||!!ui.sel);document.body.classList.toggle('mapon',m);document.body.classList.toggle('shade',open);
 const h=$('#pull');h.setAttribute('aria-expanded',m);h.setAttribute('aria-label',m?'收起地图':'拉出地图');h.querySelector('span').textContent=m?'收起':'地图';$('#map').inert=ph&&!m;
 if(open&&!pushed){pushed=true;history.pushState({layer:1},'')}else if(!open&&pushed){pushed=false;skip++;history.back()}}
addEventListener('popstate',()=>{if(skip){skip--;return}if(!pushed)return;pushed=false;if(ui.sel)ui.sel=null;else{ui.map=false;ui.pick=null}render()});
let mapJob=null;
function loadMap(){if(!mapJob&&$('#load')){$('#load').textContent='正在搭 3D 地图';$('#gl').style.display=''}return mapJob??=(async()=>{const lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';s.onload=ok;s.onerror=no;document.body.append(s)});
 const[g]=await Promise.all([fetch('geo.json').then(r=>{if(!r.ok)throw Error('geo '+r.status);return r.json()}),lib]);buildMap(g);if(ui.pick)MAP.pick(true);if(ui.sel)MAP.focus(ui.sel)})().catch(e=>{console.error(e);mapJob=null;noMap()})}
function openMap(){if(!phone())return;ui.map=true;layers();loadMap();if(window.MAP)MAP.update()}
function shutMap(){ui.map=false;if(ui.pick){ui.pick=null;if(window.MAP)MAP.pick(false)}render()}
const mapOff=()=>phone()&&!ui.map;
function arrange(){const c=$('#card');(phone()?document.body:$('#map')).append(c);if(!phone())loadMap()}
PHONE.addEventListener('change',()=>{ui.map=false;arrange();render()});
{const h=$('#pull'),m=$('#map');let g=null;
 h.addEventListener('pointerdown',e=>{g={x:e.clientX,w:m.offsetWidth,open:!!ui.map,dx:0,on:false};h.setPointerCapture(e.pointerId)});
 h.addEventListener('pointermove',e=>{if(!g)return;g.dx=e.clientX-g.x;if(!g.on&&Math.abs(g.dx)<6)return;g.on=true;m.style.transition='none';m.style.transform=`translateX(${Math.max(0,Math.min(g.w,(g.open?0:g.w)+g.dx))}px)`});
 const end=ok=>{if(!g)return;const q=g;g=null;m.style.transition='';m.style.transform='';if(!ok||!q.on)return;h.dataset.skip='1';setTimeout(()=>delete h.dataset.skip,80);if(!q.open&&q.dx<-50)openMap();else if(q.open&&q.dx>50)shutMap()};
 h.addEventListener('pointerup',()=>end(true));h.addEventListener('pointercancel',()=>end(false));
 h.addEventListener('click',()=>{if(h.dataset.skip)return;ui.map?shutMap():openMap()});
 $('#shade').addEventListener('click',()=>{ui.map=false;ui.sel=null;shutMap()});
 const c=$('#card');let t=null;c.addEventListener('touchstart',e=>{t=phone()&&c.scrollTop<=0&&e.touches.length===1&&!e.target.closest('select')?{y:e.touches[0].clientY,x:e.touches[0].clientX,d:0}:null},{passive:true});
 c.addEventListener('touchmove',e=>{if(!t)return;t.d=e.touches[0].clientY-t.y;if(t.d<0||(!t.on&&Math.abs(e.touches[0].clientX-t.x)>t.d)){if(!t.on)t=null;return}if(t.d>8){t.on=true;if(e.cancelable)e.preventDefault();c.style.transition='none';c.style.transform=`translateY(${t.d}px)`}},{passive:false});
 const te=()=>{if(!t)return;const q=t;t=null;c.style.transition='';if(q.on&&q.d>90)A.close();else c.style.transform=''};c.addEventListener('touchend',te);c.addEventListener('touchcancel',te)}

/* ---------- editing ---------- */
function moveTo(id,day,at,from){if(at==null)return putIn(id,day);const p=place(id);commit(()=>{let x={id,t:''};const s0=from||(dayOf(id)||{}).id;if(s0){const a=S.days[s0],i=a.findIndex(y=>y.id===id);if(i>=0){if(s0===day){x=a[i];if(at>i)at--}a.splice(i,1)}}S.days[day].splice(at,0,x);retime(day)},src(day,p));ui.edit=null}
const src=(day,p)=>{const d=DAYS.find(x=>x.id===day);const off=p.wk&&p.wk[dIdx(day)]&&!p.wk[dIdx(day)].length;return`${p.n} 放到周${d.w}${off?'，但那天休息':''}`};
function shift(id,by){const d=ui.day,a=S.days[d],i=a.findIndex(x=>x.id===id),j=i+by;if(i<0||j<0||j>=a.length)return;commit(()=>{const[x]=a.splice(i,1);a.splice(j,0,x);retime(d)})}
const AREA={east:[25.0425,121.5505,1.7],zs:[25.0538,121.5205,1.1],ddc:[25.0555,121.5098,1.6],fj:[25.0600,121.5570,1.3],xm:[25.0450,121.5060,1.5],xz:[25.0483,121.4580,1],hs:[25.0440,121.5290,1.2],old:[22.9930,120.2010,1.9],ap:[23.0010,120.1640,1.9]};
function copyText(){return'台湾六日 12/24–12/29\n\n'+DAYS.map(d=>`周${d.w} 12/${d.n}  ${d.t}\n`+S.days[d.id].map((x,i)=>`${i+1}. ${x.t||'--:--'} ${place(x.id).n}`).join('\n')).join('\n\n')}
const A={
 day(v){if(v!==ui.day)ui.past=false;ui.pos={};ui.day=v;ui.tab='plan';ui.edit=null;ui.sel=null;$('#body').scrollTop=0;render();if(window.MAP)MAP.day(v)},
 tab(v){const b=$('#body'),p=ui.pos??={};if(ui.tab===v)p[v]=0;else p[ui.tab]=b.scrollTop;ui.tab=v;if(v!=='pool'&&phone())ui.form=false;render();b.scrollTop=p[v]||0},
 sel(v){ui.sel=v;render();if(window.MAP)MAP.focus(v)},
 edit(v){ui.edit=ui.edit===v?null:v;render()},
 up(v){shift(v,-1)},down(v){shift(v,1)},
 out(v){const d=ui.tab==='plan'&&S.days[ui.day]&&S.days[ui.day].some(x=>x.id===v)?ui.day:(dayOf(v)||{}).id;if(!d)return;ui.edit=null;commit(()=>{S.days[d]=S.days[d].filter(x=>x.id!==v)},place(v).n+' 移出了行程')},
 add(v,e){putIn(v,e.dataset.day)},
 opt(){const d=ui.day,b=review(d).trav;let m='';commit(()=>{tidyDay(d);const c=Math.round(b-review(d).trav);m=c>2?`重新排好了，路上少约 ${c} 分钟`:'重新排好了，路程差不多'});toast(m,true)},
 free(v){commit(()=>{delete S.days[ui.day].find(x=>x.id===v).k;retime(ui.day)},'时间不再固定')},
 newin(v){ui.sel=null;ui.tab='pool';ui.form={day:v};$('#body').scrollTop=0;render();$('#fq').focus()},
 stay(v){ui.sel=null;ui.tab='pool';ui.form={stay:v};$('#body').scrollTop=0;render();$('#fq').focus()},
 async find(){grab();const f=ui.form;if(!f.q||!f.q.trim()||ui.finding)return;ui.finding=true;f.found=null;f.msg='';render();let r=[],err=false;try{r=await lookup(f.q.trim())}catch(e){err=true}ui.finding=false;if(ui.form!==f){if(!ui.form)return;grab()}
  r=r.filter(x=>x.lat>21.5&&x.lat<25.8&&x.lng>119&&x.lng<122.6);const g=ui.form;if(r.length===1)A.take(0,null,r);else{g.found=r.length?r:null;g.msg=r.length?'选一个。都不是的话，':err?'搜索暂时连不上。':'没找到。换个写法，或者打开 Google 地图找到它，点「分享」复制链接，贴到上面再查找。';render()}},
 take(v,e,l){if(!l)grab();const r=(l||ui.form.found)[+v];Object.assign(ui.form,{n:r.n||ui.form.n,ll:r.lat.toFixed(5)+', '+r.lng.toFixed(5),found:null,msg:r.n?'找到了：'+r.n+'。':'位置找到了，填个名字。'});if(r.c)ui.form.c=r.c;render();if(window.MAP)MAP.fly(r.lat,r.lng,1.2)},
 menu(){const t=$('#tools');t.classList.toggle('open');$('#menu').setAttribute('aria-expanded',t.classList.contains('open'))},
 past(){ui.past=!ui.past;render()},
 onmap(v){openMap();render();if(window.MAP)MAP.focus(v)},
 undo,close(){ui.sel=null;render()},
 again(){grab();Object.assign(ui.form,{ll:'',man:0,msg:'',found:null});render();$('#fq').focus()},
 byhand(){grab();ui.form.man=1;if(!ui.form.n)ui.form.n=ui.form.q||'';render()},
 cat(v){ui.cat=v;render()},form(){ui.form={};render();$('#fq').focus()},noform(){ui.form=false;ui.pick=null;render();if(window.MAP)MAP.pick(false)},
 pick(){grab();ui.pick=true;render();if(window.MAP)MAP.pick(true);if(phone()){openMap();toast('在地图上点一下店的位置')}},
 kill(v){ui.sel=null;commit(()=>{for(const d in S.days)S.days[d]=S.days[d].filter(x=>x.id!==v);delete S.custom[v]},'已删掉')},
 reset(v,b){if(!b.dataset.sure){const t=b.innerHTML;b.dataset.sure='1';b.textContent='确定还原？';toast('所有人的行程都会换回最初建议。再点一次确认');setTimeout(()=>{delete b.dataset.sure;b.innerHTML=t},4200);return}$('#tools').classList.remove('open');commit(()=>{S.days=seed().days},'所有人的行程都回到最初建议，自己加的地方还在')},
 async area(v){const a=AREA[v];if(phone()){openMap();await mapJob}if(window.MAP)MAP.fly(a[0],a[1],a[2])},
 fly(v){if(window.MAP)MAP.home(v)},zoom(v){if(window.MAP)MAP.zoom(+v)},tilt(){if(window.MAP)MAP.tilt()},
 async share(){const u=location.href.split(/[?#]/)[0];try{await navigator.clipboard.writeText(u);toast('链接已复制，对方打开就能看和改')}catch(e){showText('长按下面的链接复制。',u)}},
 async copy(){try{await navigator.clipboard.writeText(copyText());toast('行程已复制')}catch(e){showText('长按下面的文字复制。',copyText())}}};
function showText(s,t){const b=$('#body');b.innerHTML='<p></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;user-select:all"></pre>';b.querySelector('p').textContent=s;b.querySelector('pre').textContent=t}
function grab(){const f=$('#form');if(f)ui.form={...ui.form,...Object.fromEntries(new FormData(f))}}
document.addEventListener('click',e=>{if(!e.target.closest('#menu,[data-a=reset]'))$('#tools').classList.remove('open');const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(justDragged){return}(A[b.dataset.a]||(()=>{}))(b.dataset.v,b)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.move&&t.value){const same=ui.tab==='plan'&&S.days[ui.day]&&S.days[ui.day].some(x=>x.id===t.dataset.move);moveTo(t.dataset.move,t.value,null,same?ui.day:undefined)}else if(t.dataset.time){const id=t.dataset.time,v=t.value;commit(()=>{const x=S.days[ui.day].find(x=>x.id===id);x.t=v;if(v)x.k=1;else delete x.k;retime(ui.day)},v?'到达时间固定在 '+v+'，后面的跟着重算':'')}else if(t.id==='fcity'){ui.city=t.value;$('#pitems').innerHTML=poolItems();if(window.MAP)MAP.update()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;$('#pitems').innerHTML=poolItems();if(window.MAP)MAP.update()}});
document.addEventListener('toggle',e=>{if(e.target.className==='route')ui.route=e.target.open;if(e.target.className==='info'&&!e.target.closest('form'))ui.info=e.target.open},true);
document.addEventListener('submit',e=>{e.preventDefault();grab();if(!ui.form.ll&&ui.form.q&&!ui.form.man){A.find();return}const f=ui.form,m=/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(f.ll)||/(-?\d+\.\d+)\s*[,，]\s*(-?\d+\.\d+)/.exec(f.ll||'');
 if(!m||+m[1]<21.5||+m[1]>25.8||+m[2]<119||+m[2]>122.6){toast('还缺位置。在地图上点一下，或粘贴台湾境内的经纬度');return}
 const at={lat:+m[1],lng:+m[2]};
 if(f.stay){ui.form=false;ui.pick=null;if(window.MAP)MAP.pick(false);const day=f.stay==='htn'?'d27':'d28';commit(()=>{S.custom[STAYS[f.stay]]={n:f.n,c:'eat',...at,note:'',h:''};S=clean(S);for(const d of DAYS)if(ENDS[d.id].includes(f.stay)||S.days[d.id].some(x=>x.id===f.stay))retime(d.id)},'住宿位置改好了，相关几天的时间也重算了');A.day(day);return}
 const id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),h=f.h1&&f.h2?f.h1+'-'+f.h2:'';ui.form=false;ui.pick=null;if(window.MAP)MAP.pick(false);
 S.custom[id]={n:f.n,c:f.c,...at,note:f.note,h};S=clean(S);
 if(f.day==='none'){delete S.custom[id];commit(()=>{S.custom[id]={n:f.n,c:f.c,...at,note:f.note,h}},f.n+' 加进来了，在「没排进去」里');addPhoto(id);A.sel(id);return}
 const p=S.custom[id];delete S.custom[id];const keep=commit;S.custom[id]=p;putIn(id,f.day||'auto');const d=dayOf(id);if(d){A.day(d.id);const li=$(`#list li[data-id="${id}"]`);if(li)li.scrollIntoView({block:'center'})}addPhoto(id)});
async function addPhoto(id){const c=S.custom[id];if(!c||c.p)return;try{const r=await getJSON(API+'&photo='+encodeURIComponent(c.n)+'&at='+c.lat+','+c.lng);if(r.p&&S.custom[id]){S.custom[id].p=r.p;saveLocal();render();sync()}}catch(e){}}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fq'){e.preventDefault();A.find();return}if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();undo()}if(e.key==='Escape'){if(drag)endDrag(null);else if(ui.pick)A.noform();else if(ui.sel)A.close();else if(ui.map)shutMap()}});

/* ---------- drag: same code for mouse and touch ---------- */
let drag=null,justDragged=false;
document.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-grip]');if(!g||e.button)return;e.preventDefault();const li=g.closest('li');drag={id:g.dataset.grip,li,x:e.clientX,y:e.clientY,pid:e.pointerId,on:false,from:li.classList.contains('stop')?ui.day:null}});
document.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;
 if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;drag.on=true;document.body.classList.add('drag');drag.li.classList.add('dragging');drag.g=document.createElement('div');drag.g.className='ghost';drag.g.textContent=place(drag.id).n;document.body.append(drag.g)}
 drag.g.style.left=e.clientX+12+'px';drag.g.style.top=e.clientY-22+'px';drag.cx=e.clientX;drag.cy=e.clientY;aim();
 const b=$('#body'),r=b.getBoundingClientRect();clearInterval(drag.sc);const v=e.clientY>r.bottom-46?9:e.clientY<r.top+36&&e.clientY>r.top-6?-9:0;if(v)drag.sc=setInterval(()=>{b.scrollTop+=v;aim()},16)});
function aim(){const el=document.elementFromPoint(drag.cx,drag.cy);document.querySelectorAll('.day.over').forEach(x=>x.classList.remove('over'));document.querySelectorAll('.insert').forEach(x=>x.remove());drag.to=null;if(!el)return;
 const d=el.closest('[data-drop]');if(d){d.classList.add('over');drag.to={day:d.dataset.drop};return}
 const L=$('#list');if(ui.tab!=='plan'||ui.day==='all'||!L||!el.closest('#body'))return;
 const st=[...L.querySelectorAll('.stop')];const lr=L.getBoundingClientRect();if(!st.length){drag.to={day:ui.day,at:0};return}if(drag.cy>lr.bottom+20)return;
 let at=+st[st.length-1].dataset.i+1,k=null;for(const e of st){const r=e.getBoundingClientRect();if(drag.cy<r.top+r.height/2){k=e;at=+e.dataset.i;break}}
 const m=document.createElement('li');m.className='insert';k?k.before(m):L.append(m);drag.to={day:ui.day,at}}
function endDrag(ok){const d=drag;drag=null;if(!d)return;clearInterval(d.sc);document.body.classList.remove('drag');d.li.classList.remove('dragging');d.g&&d.g.remove();document.querySelectorAll('.day.over').forEach(x=>x.classList.remove('over'));document.querySelectorAll('.insert').forEach(x=>x.remove());
 if(d.on){justDragged=true;setTimeout(()=>justDragged=false,60)}
 if(ok&&d.on&&d.to){const a=S.days[d.to.day],i=a.findIndex(x=>x.id===d.id);if(d.from===d.to.day&&(d.to.at==null||d.to.at===i||d.to.at===i+1))return;moveTo(d.id,d.to.day,d.to.at??null,d.from||undefined)}}
document.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.pid)endDrag(true)});document.addEventListener('pointercancel',()=>{if(drag)endDrag(null)});

/* ---------- start ---------- */
function start(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.days){const old={days:{},custom:{}};for(const d in PLAN0)old.days[d]=PLAN0[d].split(',').map(x=>{const[id,t]=x.split(' ');return{id,t:t||''}});
 const was=s.base&&s.base.days?s.base:old;if(same(was.days,old.days)){const now=seed(),keep=snapState();S=clean(merge(old,{days:s.days,custom:s.custom||{}},{days:now.days,custom:{}}));for(const d of DAYS)if(!same(S.days[d.id],keep.days[d.id]))retime(d.id)}else{S=clean(s);base=was}}}catch(e){console.error(e)}
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 $('#legend').innerHTML=['eat','cafe','shop','temple','street','night','sight'].map(k=>`<span class="${k}" style="--c:var(--${k})"><i class="dot"></i>${CAT[k]}</span>`).join('');
 const n=nowTW();let today=n&&n.day;if(n)ui.day=n.day;arrange();render();syncText();sync();
 const tick=()=>{const n=nowTW();if(!n||document.hidden||drag||editing()||ui.form||ui.edit||ui.sel||ui.map||ui.tab!=='plan')return;if(n.day!==today){today=n.day;A.day(today)}else render()};setInterval(tick,60000);document.addEventListener('visibilitychange',tick);
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
function noMap(){if($('#load'))$('#load').textContent='3D 地图没能打开，行程照样能看能改。检查网络后重新打开地图或刷新。';$('#gl').style.display='none'}
