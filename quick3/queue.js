// Discovery never sends names, invite links, results or a shared room secret.
const hex=a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join('');
export const lengths=[1,3,9,18];
export function search(total,connect,progress,found){
 if(!lengths.includes(total))throw RangeError('Match length');
 const topic='realtime:dlg-quick-pairs-v1-'+total,me=hex(crypto.getRandomValues(new Uint8Array(12)));
 const end=Date.now()+30000;
 let keys,pub,peer,ready=false,socket,ref=1,stopped=false,last=0,confirming=false,retry=0;
 function send(type,to){
  if(!ready||socket?.readyState!==1)return;
  socket.send(JSON.stringify({topic,event:'broadcast',join_ref:'1',ref:String(++ref),
   payload:{type:'broadcast',event:'pair',payload:{from:me,type,to,pub}}}));
 }
 function stop(){
  if(stopped)return;
  stopped=true;clearInterval(timer);clearTimeout(retry);
  if(!confirming)send('left',peer?.id);
  ready=false;socket?.close();
 }
 function tick(){
  if(stopped)return;
  const now=Date.now(),left=Math.max(0,Math.ceil((end-now)/1000));
  if(peer&&now-peer.when>2700)peer=null;
  progress(left,!!peer);
  if(!left&&!confirming&&(!peer||now>=end+2700)){stop();found(null);return}
  if(now-last<500||confirming)return;
  last=now;
  if(peer)send(me<peer.id?'offer':'accept',peer.id);
  else send('find');
 }
 async function pair(other){
  if(stopped||confirming||!peer||peer.id!==other.id)return;
  confirming=true;
  try{
   const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(other.pub),s=>s.charCodeAt(0)),{name:'ECDH',namedCurve:'P-256'},false,[]);
   const bytes=await crypto.subtle.deriveBits({name:'ECDH',public:key},keys.privateKey,256);
   if(stopped)return;
   const token=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).slice(0,32);
   if(stopped)return;
   if(me<other.id)send('go',other.id);
   stop();found({id:me,other:other.id,leader:me<other.id?me:other.id,token});
  }catch{confirming=false;peer=null}
 }
 function hear(data){
  if(stopped||confirming||typeof data!=='string'||data.length>1400)return;
  let msg;try{msg=JSON.parse(data)}catch{return}
  if(msg?.topic!==topic)return;
  if(msg.event==='phx_reply'&&msg.ref==='1'){
   if(msg.payload?.status!=='ok'){socket.close();return}
   ready=true;last=0;tick();return;
  }
  if(!ready||msg.event!=='broadcast'||msg.payload?.event!=='pair')return;
  const {from,type,to,pub:key}=msg.payload.payload||{};
  if(typeof from!=='string'||!/^[a-f0-9]{24}$/.test(from)||from===me||to&&to!==me||
     typeof key!=='string'||!/^[A-Za-z0-9+/]{87}=$/.test(key))return;
  if(peer&&(from!==peer.id||key!==peer.pub))return;
  if(type==='left'){peer=null;last=0;return}
  if(type==='find'&&me<from&&!peer){
   peer={id:from,pub:key,when:Date.now()};send('offer',from);
  }else if(to===me&&type==='offer'&&me>from){
   peer??={id:from,pub:key,when:Date.now()};send('accept',from);
  }else if(to===me&&peer&&(type==='accept'&&me<from||type==='go'&&me>from))pair(peer);
 }
 function join(){
  if(stopped)return;
  try{
   const s=socket=connect();
   s.onopen=()=>s.send(JSON.stringify({topic,event:'phx_join',ref:'1',join_ref:'1',payload:{config:{broadcast:{self:false,ack:false},presence:{enabled:false},postgres_changes:[],private:false}}}));
   s.onmessage=e=>hear(e.data);
   s.onclose=()=>{ready=false;if(!stopped)retry=setTimeout(join,1150)};
  }catch{if(!stopped)retry=setTimeout(join,1500)}
 }
 const timer=setInterval(tick,100);
 tick();
 (async()=>{
  keys=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
  pub=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('raw',keys.publicKey))));
  join();
 })().catch(()=>{}); // A disconnected search still gets a local opponent.
 return stop;
}

// Both ends choose the exact same tees without sharing any stored preferences.
export function draw(pool,total,token){
 let seed=parseInt(token.slice(0,8),16);
 function choose(list){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return list[Math.floor(seed/4294967296)]}
 if(total===1)return [choose(pool.filter(t=>t.par===3))];
 if(total===3){
  const lineup=[];
  while(lineup.length<3)lineup.push(choose(pool.filter(t=>!lineup.some(x=>x.course.id===t.course.id)&&
   (lineup.length!==2||lineup.some(h=>h.wild)||t.wild))));
  return lineup;
 }
 const base=pool.filter(h=>!h.extra&&h.index===0&&h.course.holes.length>=total);
 const course=choose(base).course;
 const first=total===9&&course.holes.length>=18?choose([0,9]):0;
 return pool.filter(h=>!h.extra&&h.course.id===course.id&&h.index>=first&&h.index<first+total);
}
