const DAYS=[
 {id:'d24',n:24,w:'四',city:'tp',t:'落地，先吃宵夜',p:'晚上到，进市区要一阵子。寧夏夜市离酒店近，方家雞肉飯 23:00 收，到得早就先吃它。'},
 {id:'d25',n:25,w:'五',city:'tp',t:'大稻埕老街、中山逛店、雞家莊',p:'上午大稻埕的庙、老洋楼和设计师店都开了，下午走到中山赤峰街，离雞家莊很近。吃完去看夜里的龍山寺，再到旁边西門町。'},
 {id:'d26',n:26,w:'六',city:'tp',t:'富錦街、松菸、東區，晚上燒鳩',p:'東区的店大多 14:00 才开，所以中午先逛富錦街和松菸。東區走完就到燒鳩，不用再换地方。18:30 后留了空，可以回店里再试穿。'},
 {id:'d27',n:27,w:'日',city:'tn',t:'台南古城：小吃、古庙、老街',p:'葉家周日 14:00 收、周一休，所以第一家就吃它。孔廟 17:00 关，武廟和大天后宮开到 21:00。傍晚走到神農街，鬍鬚忠就在旁边。'},
 {id:'d28',n:28,w:'一',city:'tn',t:'安平半天，晚上回台北',p:'周一休息的店多，这几家都开。大约 15:00 北上，海王烤魚 21:00 就收，先吃它。最后的 Bar Mood 想去要先订 23:00。'},
 {id:'d29',n:29,w:'二',city:'tp',t:'面线、保安宮，然后去机场',p:'保安宮和孔廟就在隔壁，看完最晚中午前从台北車站去机场。'}];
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
const place=id=>BASE[id]||S.custom[id];
const allPlaces=()=>[...Object.values(BASE),...Object.values(S.custom)];
const dayOf=id=>DAYS.find(d=>S.days[d.id].some(x=>x.id===id));
const dIdx=id=>DAYS.findIndex(d=>d.id===id);
const pool=()=>allPlaces().filter(p=>p.c!=='move'&&!dayOf(p.id));

function clean(s){ // keep only what the page understands, whatever a stored copy holds
 const out={days:{},custom:{}},seen=new Set();
 for(const k in s.custom||{}){const c=s.custom[k];if(c&&/^u[a-z0-9]+$/.test(k)&&isFinite(c.lat)&&isFinite(c.lng)&&!BASE[k])out.custom[k]={id:k,n:String(c.n||'未命名').slice(0,60),c:CAT[c.c]?c.c:'eat',city:CITY[c.city]?c.city:(c.lat<24?'tn':'tp'),area:'自己加的',lat:+c.lat,lng:+c.lng,r:'',wk:Array(6).fill(null),part:'',note:String(c.note||'').slice(0,300),price:'',tag:'',mine:true}}
 for(const d of DAYS){const a=Array.isArray(s.days&&s.days[d.id])?s.days[d.id]:[];const here=new Set();out.days[d.id]=a.filter(x=>{if(!x||!(BASE[x.id]||out.custom[x.id])||here.has(x.id))return false;const mv=(BASE[x.id]||{}).c==='move';if(!mv&&seen.has(x.id))return false;seen.add(x.id);here.add(x.id);return true}).map(x=>({id:x.id,t:mins(x.t)!=null?x.t:''}))}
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

/* ---------- saving: this device, plus the page's shared data when signed in ---------- */
const KEY='tw6-v2';let db=null,remote={},ready=false,waiting={},online='wait';
const snapState=()=>JSON.parse(JSON.stringify({days:S.days,custom:S.custom}));
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(snapState()))}catch(e){}}
function syncText(){const e=$('#sync');if(!e)return;e.textContent=online==='wait'?'正在读取上次的改动':online==='on'?'改动自动保存，换手机打开也在':online==='ro'?'你可以看，改动只留在这台设备':'改动存在这台设备。要换设备，点「分享」'}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const lean=c=>({n:c.n,c:c.c,city:c.city,lat:c.lat,lng:c.lng,note:c.note||''});
function put(path,val){ // one write at a time per document
 const w=waiting[path]??={busy:false,next:undefined};w.next={val};if(w.busy)return;
 (async()=>{w.busy=true;while(w.next){const v=w.next.val;w.next=undefined;try{const r=db.doc(path);v===null?await r.delete():await r.set(v)}catch(e){if(online==='on'){online='ro';syncText();toast('没有存上，改动先留在这台设备')}w.next=undefined}}w.busy=false})()}
function push(){saveLocal();if(!db||!ready||online!=='on')return;
 for(const d of DAYS)if(!same(remote['days/'+d.id],S.days[d.id])){remote['days/'+d.id]=JSON.parse(JSON.stringify(S.days[d.id]));put('days/'+d.id,{items:S.days[d.id]})}
 for(const k in S.custom)if(!same(remote['places/'+k],lean(S.custom[k]))){remote['places/'+k]=lean(S.custom[k]);put('places/'+k,lean(S.custom[k]))}
 for(const k in remote)if(k.startsWith('places/')&&remote[k]&&!S.custom[k.slice(7)]){remote[k]=undefined;put(k,null)}}
function commit(fn,msg){hist.push(snapState());if(hist.length>60)hist.shift();fn();S=clean(S);push();render();if(msg)toast(msg,true)}
function undo(){const p=hist.pop();if(!p)return;S=clean(p);push();render();toast('已撤销')}
async function connect(){
 try{db=window.claude&&claude.use?await claude.use('db'):null}catch(e){db=null}
 if(!db){online='off';syncText();return}
 const got={},timer=setTimeout(()=>{if(!ready){online='off';syncText()}},10000);
 const apply=()=>{if(!got.days||!got.places)return;clearTimeout(timer);const before=snapState(),first=!ready;
  const days={};for(const d of DAYS)days[d.id]=got.days[d.id]||(first?seed().days[d.id]:S.days[d.id]);
  for(const p in waiting)if(waiting[p].busy)return; // our own newer edit is still on its way
  const n=clean({days,custom:got.places});
  for(const d of DAYS)remote['days/'+d.id]=got.days[d.id]?JSON.parse(JSON.stringify(n.days[d.id])):undefined;
  for(const k in remote)if(k.startsWith('places/')&&!n.custom[k.slice(7)])delete remote[k];
  for(const k in n.custom)remote['places/'+k]=lean(n.custom[k]);
  ready=true;online='on';syncText();
  if(!same(before.days,n.days)||!same(Object.keys(before.custom),Object.keys(n.custom))){
   if(first&&hist.length){hist.push(before);toast('已载入上次保存的行程，撤销可以找回刚才的改动',true)}
   S=n;saveLocal();render()}};
 const fail=()=>{clearTimeout(timer);if(!ready){online='off';syncText()}};
 const sub=(c,f)=>{try{db.collection(c).onSnapshot(s=>{if(s.metadata&&s.metadata.fromCache)return;const o={};s.docs.forEach(d=>{const v=d.data();o[d.id]=f?v:(v&&v.items)});got[c]=o;apply()},fail)}catch(e){fail()}};
 sub('days',false);sub('places',true);
}

/* ---------- booking and share link ---------- */
const booked=(id,day)=>{const b=BOOK[id];return b&&b.d&&(!day||b.d===day)?b:null};
const isFull=id=>!!(BOOK[id]&&BOOK[id].full);
const bookBtn=(id,big)=>{const b=BOOK[id];if(!b)return'';const c='btn bk'+(big?' pri':'');if(b.full)return big?`<a class="btn bk" href="tel:${b.tel}">打电话问当天空位</a>`:'';if(!b.u)return`<a class="${c}" href="tel:${b.tel}">电话订位</a>`;return`<a class="${c}" href="${b.u}" target="_blank" rel="noopener">${b.d?'店家订位页':b.l||'订位'}</a>`};
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function shareURL(){const o={d:DAYS.map(d=>S.days[d.id].map(x=>[x.id,x.t]))};if(Object.keys(S.custom).length)o.c=S.custom;return location.href.split('#')[0]+'#p='+enc(o)}
function fromLink(){const m=/^#p=([\w-]+)$/.exec(location.hash);if(!m)return false;try{const o=dec(m[1]),days={};DAYS.forEach((d,i)=>days[d.id]=(o.d[i]||[]).map(([id,t])=>({id,t})));const n=clean({days,custom:o.c||{}}),before=snapState();history.replaceState(null,'',location.pathname+location.search);if(!same(before,n)){hist.push(before);S=n;saveLocal();return true}}catch(e){toast('这个链接里的行程读不出来')}return false}

/* ---------- panel ---------- */
const ICON={grip:'<svg viewBox="0 0 12 18" aria-hidden="true" fill="currentColor"><circle cx="3" cy="3" r="1.6"/><circle cx="9" cy="3" r="1.6"/><circle cx="3" cy="9" r="1.6"/><circle cx="9" cy="9" r="1.6"/><circle cx="3" cy="15" r="1.6"/><circle cx="9" cy="15" r="1.6"/></svg>',more:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h12M4 14h12"/><circle cx="8" cy="6" r="2.2" fill="var(--panel)"/><circle cx="13" cy="14" r="2.2" fill="var(--panel)"/></svg>',x:'<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 3l12 12M15 3L3 15"/></svg>'};
const col=p=>`--c:var(--${p.c})`;
const problems=d=>S.days[d.id].filter(x=>{const c=check(place(x.id),dIdx(d.id),x.t);return c&&c.l==='bad'}).length;
const dayOpts=(cur,first)=>`<option value="">${first}</option>`+DAYS.map(d=>`<option value="${d.id}"${d.id===cur?' disabled':''}>周${d.w} ${d.n}</option>`).join('');
function renderDays(){$('#days').innerHTML=`<button class="day" data-a="day" data-v="all" aria-pressed="${ui.day==='all'}"><b>总览</b></button>`+DAYS.map(d=>{const k=problems(d);return`<button class="day${k?' has':''}" data-a="day" data-v="${d.id}" data-drop="${d.id}" aria-pressed="${ui.day===d.id}" aria-label="12 月 ${d.n} 日 周${d.w}${k?`，${k} 处时间有问题`:''}"><b>${d.n}</b><span>周${d.w}</span></button>`}).join('')}
function renderTabs(){$('#tabs').innerHTML=[['plan','行程'],['pool','没排进去 '+pool().length],['tips','建议']].map(([k,t])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${ui.tab===k}">${t}</button>`).join('')}
function stopHTML(d,x,i,arr){const p=place(x.id),c=check(p,dIdx(d.id),x.t),ed=ui.edit===x.id;
 const prev=i?arr[i-1]:null,late=prev&&mins(prev.t)!=null&&mins(x.t)!=null&&mins(x.t)<mins(prev.t);
 const h=p.c==='move'?'':hoursText(p,dIdx(d.id));
 return(prev?`<li class="leg">直线 ${dtext(dist(place(prev.id),p))}，<a href="${dir(place(prev.id),p)}" target="_blank" rel="noopener">看怎么走</a></li>`:'')+
 `<li class="stop ${p.c}${ui.sel===p.id?' sel':''}" data-i="${i}" data-id="${p.id}" style="${col(p)}"><span class="grip" data-grip="${p.id}" title="拖动">${ICON.grip}</span><button class="main" data-a="sel" data-v="${p.id}"><span class="nm"><span class="num">${i+1}</span>${esc(p.n)}</span><span class="meta">${x.t?`约 ${x.t} 到`:'没定时间'}${h&&h!=='未查'?`，营业 ${h}`:''}</span>${booked(p.id)?`<span class="flag ${booked(p.id,d.id)&&x.t===BOOK[p.id].t?'ok':'bad'}" style="display:block">${booked(p.id,d.id)&&x.t===BOOK[p.id].t?`已订位 ${BOOK[p.id].t}`:`订的是周${DAYS[dIdx(BOOK[p.id].d)].w} ${BOOK[p.id].t}，改时间要先联系店家`}</span>`:''}${c?`<span class="flag ${c.l}" style="display:block">${esc(c.s)}</span>`:''}${late?'<span class="flag warn" style="display:block">时间比上一站早</span>':''}</button><button class="more" data-a="edit" data-v="${p.id}" aria-expanded="${ed}" aria-label="调整 ${esc(p.n)}">${ICON.more}</button>${BOOK[p.id]&&!isFull(p.id)?`<div class="bkr">${bookBtn(p.id)}</div>`:''}${ed?`<div class="edit"><label>几点到<input type="time" value="${x.t}" data-time="${p.id}"></label><select data-move="${p.id}" aria-label="移到哪天">${dayOpts(d.id,'移到')}</select><button class="btn" data-a="up" data-v="${p.id}" ${i?'':'disabled'}>上移</button><button class="btn" data-a="down" data-v="${p.id}" ${i<arr.length-1?'':'disabled'}>下移</button><button class="btn del" data-a="out" data-v="${p.id}">移出这天</button></div>`:''}</li>`}
function nearHTML(d){const di=dIdx(d.id),st=S.days[d.id].map(x=>place(x.id)).filter(p=>p.c!=='move');if(!st.length)return'';
 const c=pool().filter(p=>!p.dead&&!isFull(p.id)&&!(p.wk[di]&&!p.wk[di].length)).map(p=>{let b=1e9,w;st.forEach(s=>{const k=dist(s,p);if(k<b){b=k;w=s}});return{p,b,w}}).filter(o=>o.b<1.3).sort((a,b)=>a.b-b.b||(+b.p.r||0)-(+a.p.r||0)).slice(0,6);
 return c.length?`<section class="near"><h3>顺路还能加</h3><ul>${c.map(o=>`<li class="pi ${o.p.c}" style="${col(o.p)}"><span class="grip" data-grip="${o.p.id}">${ICON.grip}</span><button class="main" data-a="sel" data-v="${o.p.id}"><span class="nm"><span class="dot"></span>${esc(o.p.n)}</span><span class="meta">离${esc(o.w.n)} ${dtext(o.b)}${o.p.wk[di]?`，营业 ${hoursText(o.p,di)}`:''}</span></button><button class="btn" data-a="add" data-v="${o.p.id}" data-day="${d.id}">加入</button></li>`).join('')}</ul></section>`:''}
function planHTML(){
 if(ui.day==='all')return`<p class="mut">12 月 24 到 29 日，台北四天，台南两天一夜。点一天看细节，地图会飞过去。</p><ul>${DAYS.map(d=>{const a=S.days[d.id].filter(x=>place(x.id).c!=='move'),k=problems(d);return`<li class="ov"><button data-a="day" data-v="${d.id}"><span class="d">${d.n}<small>周${d.w}</small></span><span><b>${d.t}</b><em>${esc(a.slice(0,5).map(x=>place(x.id).n.split(/ |（/)[0]).join('、'))}${a.length>5?` 等 ${a.length} 处`:''}</em>${k?`<span class="flag bad">${k} 处时间有问题</span>`:''}</span></button></li>`}).join('')}</ul>`;
 const d=DAYS.find(x=>x.id===ui.day),a=S.days[d.id];
 return`<h2>${d.t}</h2><p class="mut sm">${d.p}</p>${a.length?`<ol id="list">${a.map((x,i)=>stopHTML(d,x,i,a)).join('')}</ol><p class="sm mut" style="margin-top:14px">到达时间和先后是建议，按自己的节奏改。按住左边的点拖动排序，拖到上面的日期就换天。</p>`:`<div id="list" style="padding:24px 0"><p>这天还是空的。去「没排进去」里挑几个，拖到上面的 ${d.n} 号。</p><button class="btn" data-a="tab" data-v="pool">打开没排进去</button></div>`}${nearHTML(d)}`}
function match(p){const q=ui.q.trim().toLowerCase();return(ui.cat==='all'||p.c===ui.cat||(ui.cat==='tw'&&p.tag==='tw')||(ui.cat==='book'&&BOOK[p.id]&&!isFull(p.id))||(ui.cat==='eat'&&p.c==='night'))&&(ui.city==='all'||p.city===ui.city||(ui.city==='x'&&!['tp','tn'].includes(p.city)))&&(!q||(p.n+p.area+p.note).toLowerCase().includes(q))}
function poolItems(){const g={};pool().filter(match).forEach(p=>{const k=CITY[p.city]+(p.area!==CITY[p.city]?' '+p.area:'');(g[k]??=[]).push(p)});
 const ks=Object.keys(g);if(!ks.length)return'<p class="mut">没有符合的地方。换个词，或者把筛选改回「全部」。</p>';
 const cur=ui.day!=='all'?ui.day:null;
 return ks.map(k=>`<div class="gh"><span>${esc(k)}</span></div><ul>${g[k].map(p=>{const off=p.dead?'':[...WD].filter((_,i)=>p.wk[i]&&!p.wk[i].length).join('、');return`<li class="pi ${p.c}" style="${col(p)}"><span class="grip" data-grip="${p.id}">${ICON.grip}</span><button class="main" data-a="sel" data-v="${p.id}"><span class="nm"><span class="dot"></span>${esc(p.n)}</span><span class="meta">${[p.r&&p.r+' 分',p.tag&&TAG[p.tag],off&&'周'+off+'休'].filter(Boolean).join('，')||CAT[p.c]}</span>${p.dead?'<span class="flag bad">暂停营业</span>':isFull(p.id)?'<span class="flag bad">线上订位已满</span>':''}${p.note?`<span class="meta" style="display:block">${esc(p.note)}</span>`:''}</button><select data-move="${p.id}" aria-label="把 ${esc(p.n)} 加到哪天">${dayOpts(null,'加到')}</select></li>`}).join('')}</ul>`).join('')}
function poolHTML(){const f=ui.form;return`<div class="filters"><input id="q" type="search" placeholder="搜店名或地区" aria-label="搜店名或地区" value="${esc(ui.q)}"><select id="fcity" aria-label="城市"><option value="all">所有城市</option><option value="tp">台北</option><option value="tn">台南</option><option value="x">其他城市</option></select></div><div class="filters">${[['all','全部'],['eat','吃的'],['shop','衣服'],['tw','台湾品牌'],['cafe','咖啡店'],['temple','寺庙'],['street','老街文创'],['sight','景点'],['book','能订位']].map(([k,t])=>`<button class="chip" data-a="cat" data-v="${k}" aria-pressed="${ui.cat===k}">${t}</button>`).join('')}</div>
 ${f?`<form class="form" id="form"><label>名字<input name="n" required maxlength="60" value="${esc(f.n||'')}"></label><label>类型<select name="c">${['eat','cafe','shop','temple','street','sight','night'].map(k=>`<option value="${k}"${f.c===k?' selected':''}>${CAT[k]}</option>`).join('')}</select></label><label>位置<input name="ll" placeholder="25.0421, 121.5510" value="${esc(f.ll||'')}"></label><p class="sm mut" style="margin:0">可以粘贴经纬度或带 @ 坐标的 Google 地图长链接，也可以直接在地图上点。</p><label>备注<input name="note" maxlength="300" value="${esc(f.note||'')}"></label><div class="act"><button type="button" class="btn" data-a="pick">${ui.pick?'在地图上点一下':'在地图上选'}</button><button class="btn pri">加进来</button><button type="button" class="btn" data-a="noform">取消</button></div></form>`:'<button class="btn" data-a="form">加一个自己找到的地方</button>'}<div id="pitems">${poolItems()}</div>`}
const see=(a,t)=>`<button class="lk" data-a="area" data-v="${a}">${t||'在地图上看'}</button>`,one=(id,t)=>`<button class="lk" data-a="sel" data-v="${id}">${t||esc(place(id).n)}</button>`;
function tipsHTML(){const bk=(id,s)=>`<div class="tip"><b>${esc(place(id).n)}</b><p>${s}</p><div class="rowlinks">${bookBtn(id)}${one(id,'看详情')}</div></div>`;return`<h2>订位</h2><p class="mut">空位是 12 月 22 日按两个人查的，会变，以订位页为准。</p>
${bk('jijia','已订周五 17:00。雞家莊有两家，排的是能线上订位的長春路本店，另一家六條店在 700 米内，出门前对一下订位讯息。')}
${bk('shaojiu','已订周六 20:30。')}
${bk('barmood2','周六燒鳩吃完就在旁边。查的时候 21:30 和 23:30 还有位，排的是 23:30。')}
${bk('barmood','24 到 26 号线上全满，所以改排周一 23:00。')}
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
<div class="tip"><b>27 号台南、28 号台北的住宿</b><p>28 号建议住西門或台北車站，第二天去吃阿宗、去机场都近。</p></div>
<div class="tip"><b>27 号去、28 号回的高铁</b><p>25 到 27 号是三天连假，票可能会紧。余位还没查，先订好票，再定当天的时间。</p></div>
<p class="sm mut" style="margin-top:18px">营业时间来自 12 月 22 日前后查到的 Google 地图，节日可能临时改。写着「没查到」的，去之前再看一眼。楼高和路线弧线是示意，两站之间写的是直线距离。</p>`}
function render(){const b=$('#body'),ae=document.activeElement,key=ae&&b.contains(ae)?[ae.dataset.a,ae.dataset.v,ae.id]:null,st=b.scrollTop;
 const old={};b.querySelectorAll('.stop').forEach(e=>old[e.dataset.id]=e.getBoundingClientRect().top);
 renderDays();renderTabs();$('#undo').disabled=!hist.length;
 b.innerHTML=ui.tab==='plan'?planHTML():ui.tab==='pool'?poolHTML():tipsHTML();const fc=$('#fcity');if(fc)fc.value=ui.city;
 b.scrollTop=st;
 if(!calm())b.querySelectorAll('.stop').forEach(e=>{const o=old[e.dataset.id];if(o==null)return;const dy=o-e.getBoundingClientRect().top;if(Math.abs(dy)>3)e.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})});
 if(key){const t=key[2]?document.getElementById(key[2]):[...b.querySelectorAll('[data-a]')].find(e=>e.dataset.a===key[0]&&e.dataset.v===key[1]);if(t&&t!==document.activeElement){t.focus({preventScroll:true})}}
 renderCard();if(window.MAP)MAP.update()}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function renderCard(){const c=$('#card'),p=ui.sel&&place(ui.sel);if(!p){c.classList.remove('on');return}
 const d=dayOf(p.id),known=p.c!=='move'&&p.wk.some(w=>w!=null);
 c.innerHTML=`<button class="x" data-a="close" aria-label="关闭">${ICON.x}</button><h2>${esc(p.n)}</h2><p class="sm mut">${esc([CAT[p.c],p.area,p.r&&p.r+' 分',p.price,p.tag&&TAG[p.tag]].filter(Boolean).join('，'))}</p>${booked(p.id)?`<p class="flag ok">已订位：周${DAYS[dIdx(BOOK[p.id].d)].w} ${BOOK[p.id].t}</p>`:isFull(p.id)?'<p class="flag bad">线上订位已满</p>':''}${p.note?`<p class="sm">${esc(p.note)}</p>`:''}${known?`<div class="hrs">${DAYS.map((x,i)=>`<div class="${p.wk[i]&&!p.wk[i].length?'off':''}${d&&d.id===x.id?' cur':''}"><b>周${x.w}</b>${p.wk[i]==null?'未查':p.wk[i].length?p.wk[i].map(s=>s.replace('-','<br>')).join('<br>'):'休'}</div>`).join('')}</div>`:p.c==='move'?'':`<p class="sm flag warn">${esc(p.part?'营业时间'+p.part:'营业时间没查')}</p>`}
 <div class="act">${bookBtn(p.id,true)}${p.c==='move'?'':`<select data-move="${p.id}" aria-label="加到哪天">${dayOpts(d&&d.id,d?`在周${d.w}，移到`:'加到哪天')}</select>`}<a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:inherit" href="${gm(p)}" target="_blank" rel="noopener">Google 地图</a>${d&&p.c!=='move'?`<button class="btn del" data-a="out" data-v="${p.id}">移出</button>`:''}${p.mine?`<button class="btn del" data-a="kill" data-v="${p.id}">删掉</button>`:''}</div>`;c.classList.add('on')}
let tt;function toast(s,u){const t=$('#toast');t.innerHTML=`<span>${esc(s)}</span>${u?'<button data-a="undo">撤销</button>':''}`;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),4200)}

/* ---------- editing ---------- */
function slot(day,id){ // where a newcomer fits best: after its nearest neighbour
 const a=S.days[day],p=place(id);let b=1e9,k=a.length;a.forEach((x,i)=>{const q=place(x.id);if(q.c==='move')return;const e=dist(q,p);if(e<b){b=e;k=i+1}});return k}
function moveTo(id,day,at,from){const p=place(id);commit(()=>{let t='';const src=from||(dayOf(id)||{}).id;if(src){const a=S.days[src],i=a.findIndex(x=>x.id===id);if(i>=0){if(src===day){t=a[i].t;if(at!=null&&at>i)at--}a.splice(i,1)}}S.days[day].splice(at??slot(day,id),0,{id,t})},src(day,p));ui.edit=null}
const src=(day,p)=>{const d=DAYS.find(x=>x.id===day);const off=p.wk&&p.wk[dIdx(day)]&&!p.wk[dIdx(day)].length;return`${p.n} 放到周${d.w}${off?'，但那天休息':''}`};
function shift(id,by){const d=ui.day,a=S.days[d],i=a.findIndex(x=>x.id===id),j=i+by;if(i<0||j<0||j>=a.length)return;commit(()=>{const[x]=a.splice(i,1);a.splice(j,0,x)})}
const AREA={east:[25.0425,121.5505,1.7],zs:[25.0538,121.5205,1.1],ddc:[25.0555,121.5098,1.6],fj:[25.0600,121.5570,1.3],xm:[25.0450,121.5060,1.5],xz:[25.0483,121.4580,1],hs:[25.0440,121.5290,1.2],old:[22.9930,120.2010,1.9],ap:[23.0010,120.1640,1.9]};
function copyText(){return'台湾六日 12/24–12/29\n\n'+DAYS.map(d=>`周${d.w} 12/${d.n}  ${d.t}\n`+S.days[d.id].map((x,i)=>`${i+1}. ${x.t||'--:--'} ${place(x.id).n}`).join('\n')).join('\n\n')}
const A={
 day(v){ui.day=v;ui.tab='plan';ui.edit=null;ui.sel=null;$('#body').scrollTop=0;render();if(window.MAP)MAP.day(v)},
 tab(v){ui.tab=v;$('#body').scrollTop=0;render()},
 sel(v){ui.sel=v;render();if(window.MAP)MAP.focus(v)},
 edit(v){ui.edit=ui.edit===v?null:v;render()},
 up(v){shift(v,-1)},down(v){shift(v,1)},
 out(v){const d=ui.tab==='plan'&&S.days[ui.day]&&S.days[ui.day].some(x=>x.id===v)?ui.day:(dayOf(v)||{}).id;if(!d)return;ui.edit=null;commit(()=>{S.days[d]=S.days[d].filter(x=>x.id!==v)},place(v).n+' 移出了行程')},
 add(v,e){moveTo(v,e.dataset.day)},
 undo,close(){ui.sel=null;render()},
 cat(v){ui.cat=v;render()},form(){ui.form={};render();const i=$('#form input');i&&i.focus()},noform(){ui.form=false;ui.pick=null;render();if(window.MAP)MAP.pick(false)},
 pick(){grab();ui.pick=true;render();if(window.MAP)MAP.pick(true)},
 kill(v){ui.sel=null;commit(()=>{for(const d in S.days)S.days[d]=S.days[d].filter(x=>x.id!==v);delete S.custom[v]},'已删掉')},
 reset(){commit(()=>{S.days=seed().days},'每天的安排回到最初建议，自己加的地方还在')},
 area(v){const a=AREA[v];if(window.MAP)MAP.fly(a[0],a[1],a[2]);if(innerWidth<=820)$('#body').scrollTop=0},
 fly(v){if(window.MAP)MAP.home(v)},zoom(v){if(window.MAP)MAP.zoom(+v)},tilt(){if(window.MAP)MAP.tilt()},
 async share(){const u=shareURL();try{await navigator.clipboard.writeText(u);toast('链接已复制，用手机打开就是现在这份行程')}catch(e){showText('长按下面的链接复制。',u)}},
 async copy(){try{await navigator.clipboard.writeText(copyText());toast('行程已复制')}catch(e){showText('长按下面的文字复制。',copyText())}}};
function showText(s,t){const b=$('#body');b.innerHTML='<p></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;user-select:all"></pre>';b.querySelector('p').textContent=s;b.querySelector('pre').textContent=t}
function grab(){const f=$('#form');if(f)ui.form=Object.fromEntries(new FormData(f))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(justDragged){return}(A[b.dataset.a]||(()=>{}))(b.dataset.v,b)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.move&&t.value){const same=ui.tab==='plan'&&S.days[ui.day]&&S.days[ui.day].some(x=>x.id===t.dataset.move);moveTo(t.dataset.move,t.value,null,same?ui.day:undefined)}else if(t.dataset.time){const id=t.dataset.time,v=t.value;commit(()=>{S.days[ui.day].find(x=>x.id===id).t=v})}else if(t.id==='fcity'){ui.city=t.value;$('#pitems').innerHTML=poolItems();if(window.MAP)MAP.update()}});
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;$('#pitems').innerHTML=poolItems();if(window.MAP)MAP.update()}});
document.addEventListener('submit',e=>{e.preventDefault();grab();const f=ui.form,m=/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(f.ll)||/(-?\d+\.\d+)\s*[,，]\s*(-?\d+\.\d+)/.exec(f.ll||'');
 if(!m||+m[1]<21.5||+m[1]>25.8||+m[2]<119||+m[2]>122.6){toast('还缺位置。在地图上点一下，或粘贴台湾境内的经纬度');return}
 const id='u'+Date.now().toString(36);ui.form=false;ui.pick=null;if(window.MAP)MAP.pick(false);
 commit(()=>{S.custom[id]={n:f.n,c:f.c,lat:+m[1],lng:+m[2],note:f.note}},f.n+' 加进来了，在「没排进去」里');A.sel(id)});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();undo()}if(e.key==='Escape'){if(drag)endDrag(null);else if(ui.pick)A.noform();else if(ui.sel)A.close()}});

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
 let at=st.length;for(let i=0;i<st.length;i++){const r=st[i].getBoundingClientRect();if(drag.cy<r.top+r.height/2){at=i;break}}
 const m=document.createElement('li');m.className='insert';at<st.length?st[at].before(m):L.append(m);drag.to={day:ui.day,at}}
function endDrag(ok){const d=drag;drag=null;if(!d)return;clearInterval(d.sc);document.body.classList.remove('drag');d.li.classList.remove('dragging');d.g&&d.g.remove();document.querySelectorAll('.day.over').forEach(x=>x.classList.remove('over'));document.querySelectorAll('.insert').forEach(x=>x.remove());
 if(d.on){justDragged=true;setTimeout(()=>justDragged=false,60)}
 if(ok&&d.on&&d.to){const a=S.days[d.to.day],i=a.findIndex(x=>x.id===d.id);if(d.from===d.to.day&&(d.to.at==null||d.to.at===i||d.to.at===i+1))return;moveTo(d.id,d.to.day,d.to.at??null,d.from||undefined)}}
document.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.pid)endDrag(true)});document.addEventListener('pointercancel',()=>{if(drag)endDrag(null)});

/* ---------- start ---------- */
function start(h){if(h&&h.S){S=clean(h.S);Object.assign(ui,h.ui||{});ui.pick=null}else try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.days)S=clean(s)}catch(e){}
 const linked=fromLink();
 $('#legend').innerHTML=['eat','cafe','shop','temple','street','night','sight'].map(k=>`<span class="${k}" style="--c:var(--${k})"><i class="dot"></i>${CAT[k]}</span>`).join('');
 render();syncText();connect();if(linked)toast('已打开链接里的行程',true);
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';const lib=new Promise((ok,no)=>{s.onload=ok;s.onerror=no});document.body.append(s);
 Promise.all([fetch('geo.json').then(r=>{if(!r.ok)throw Error('geo '+r.status);return r.json()}),lib]).then(([g])=>buildMap(g)).catch(e=>{console.error(e);noMap()})}
function noMap(){$('#load').textContent='3D 地图没能打开，左边的行程照样能看能改。换个浏览器或刷新再试。';$('#gl').style.display='none'}
try{window.claude?.hot?.snapshot?.(()=>({S:snapState(),ui:{day:ui.day,tab:ui.tab,sel:ui.sel}}))}catch(e){}
