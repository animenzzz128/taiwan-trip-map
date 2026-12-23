// Three-way merge of a trip: what I changed since `base`, applied on top of what the others have now.
(function(g){
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function day(base,mine,theirs){
 if(same(base,mine)||same(mine,theirs))return theirs;if(same(base,theirs))return mine;
 const B=new Map(base.map(x=>[x.id,x])),M=new Map(mine.map(x=>[x.id,x])),has=(l,id)=>l.some(x=>x.id===id);
 let out=theirs.filter(x=>!B.has(x.id)||M.has(x.id)).map(x=>{const b=B.get(x.id),m=M.get(x.id);return m&&(!b||m.t!==b.t)?{id:x.id,t:m.t}:x});
 const put=(list,src,x)=>{let at=0;for(let i=src.findIndex(y=>y.id===x.id)-1;i>=0;i--){const k=list.findIndex(y=>y.id===src[i].id);if(k>=0){at=k+1;break}}list.splice(at,0,x)};
 mine.forEach(x=>{if(!B.has(x.id)&&!has(out,x.id))put(out,mine,x)});
 if(!same(base.filter(x=>M.has(x.id)).map(x=>x.id),mine.filter(x=>B.has(x.id)).map(x=>x.id))){ // I reordered: my order wins
  const now=out;out=mine.filter(x=>has(now,x.id)).map(x=>now.find(y=>y.id===x.id));now.forEach(x=>{if(!has(out,x.id))put(out,now,x)})}
 return out}
function merge(base,mine,theirs){const o={days:{},custom:{}};
 for(const d in theirs.days)o.days[d]=day(base.days[d]||[],mine.days[d]||[],theirs.days[d]);
 for(const k of new Set([...Object.keys(mine.custom),...Object.keys(theirs.custom)].sort())){const v=same(base.custom[k],mine.custom[k])?theirs.custom[k]:mine.custom[k];if(v)o.custom[k]=v}
 return o}
if(typeof module!=='undefined')module.exports={merge,same};else g.TRIP={merge,same}})(typeof self!=='undefined'?self:this);
