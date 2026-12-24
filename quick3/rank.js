// Quick Match only. Never put access tokens, room keys, names or player styles in the outbox.
export function rankStore(config, session, refresh, finish) {
 const owner=()=>session()?.user?.id||'guest';
 const prefix='dlg3.rank.v1.';
 const cache=id=>prefix+'total.'+id;
 const pending=id=>prefix+'pending.'+id+'.';
 const memory=new Map(), jobs=new Map();
 function read(key){
  try{return JSON.parse(localStorage.getItem(key))||memory.get(key)}catch{return memory.get(key)}
 }
 function save(key,data){
  try{localStorage.setItem(key,JSON.stringify(data));memory.delete(key);return true}
  catch{memory.set(key,data);return false}
 }
 const snapshot=(id=owner())=>({xp:read(cache(id))?.xp||0,label:id==='guest'?'Guest · This device':'3D Rank'});
 async function rpc(id,args){
  let user=session()?.user;
  if(user?.id!==id)throw Error('Account changed');
  if(user.expires_at<Date.now()/1000+35){await refresh();user=session()?.user}
  if(user?.id!==id||!user.access_token)throw Error('Sign in again');
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),9000);
  try{
   const res=await fetch(config.supabaseUrl+'/rest/v1/rpc/dlg3d_rank',{
    method:'POST',headers:{apikey:config.supabaseAnonKey,Authorization:'Bearer '+user.access_token,'Content-Type':'application/json'},
    body:JSON.stringify(args),cache:'no-store',signal:abort.signal
   });
   if(!res.ok)throw Error('Rank unavailable');
   const data=await res.json();
   if(!Number.isSafeInteger(data?.xp)||data.xp<0)throw Error('Invalid rank');
   return data;
  }finally{clearTimeout(timer)}
 }
 function serialize(id,fn){
  const run=()=>navigator.locks?navigator.locks.request(prefix+id,fn):fn();
  const job=(jobs.get(id)||Promise.resolve()).then(run,run);
  jobs.set(id,job.catch(()=>{}));return job;
 }
 async function sync(id,key){
  const item=read(key);if(!item)return;
  await rpc(id,{...item.start,p_action:'start'});
  const data=await rpc(id,{...item.start,...item.result,p_action:'finish'});
  if(!Number.isInteger(data.change))throw Error('Missing result');
  save(cache(id),{xp:data.xp});
  memory.delete(key);
  try{localStorage.removeItem(key)}catch{}
  return data;
 }
 function keys(id){
  let list=[...memory.keys()];
  try{list.push(...Object.keys(localStorage))}catch{}
  return [...new Set(list.filter(k=>k.startsWith(pending(id))))].sort();
 }
 function load(){
  const id=owner();if(id==='guest')return Promise.resolve(snapshot(id));
  return serialize(id,async()=>{
   try{
    for(const k of keys(id))await sync(id,k);
    const {xp}=await rpc(id,{p_action:'read'});save(cache(id),{xp});
    return snapshot(id);
   }catch{return {...snapshot(id),label:'3D Rank · Sync pending'}}
  });
 }
 function begin(holes,cpu){
  const id=owner(),start={p_ticket:crypto.randomUUID(),p_holes:holes,p_cpu:cpu};
  if(id!=='guest')serialize(id,()=>rpc(id,{...start,p_action:'start'})).catch(()=>{});
  return {id,start};
 }
 function submit(ticket,result,outcome){
  if(ticket.promise)return ticket.promise;
  const {id,start}=ticket;
  if(id==='guest')return ticket.promise=serialize(id,()=>{
   const before=snapshot(id).xp,xp=finish(before,start.p_holes,outcome);
   const ok=save(cache(id),{xp});
   return {xp,change:xp-before,label:ok?'This device':'This session only'};
  });
  const key=pending(id)+Date.now()+'.'+start.p_ticket;
  const durable=save(key,{start,result});
  return ticket.promise=serialize(id,async()=>{
   try{
    for(const k of keys(id))if(k<key)await sync(id,k);
    return (await sync(id,key))||snapshot(id);
   }catch{return {pending:true,durable}}
  });
 }
 const retry=()=>{if(owner()!=='guest'&&keys(owner()).length)load()};
 window.addEventListener('online',retry);
 window.addEventListener('storage',e=>{if(e.key==='dlg_auth_v2')retry()});
 retry();
 return {snapshot,load,begin,submit,owner};
}
