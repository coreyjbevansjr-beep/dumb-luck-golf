// The dry hit has two components: filtered noise for the attack and
// short, inharmonic resonances for the club face, ball or cup liner.
// Each voice is rendered once per audio context, never in a frame loop.
// Noise rows: offset, length, Hz, Q, gain, optional attack (seconds).
// Resonator rows: Hz, seconds to decay ~52 dB, gain.
const voices={
 air:[[[0,.26,330,.73,1,.095],[.028,.193,695,.81,.84,.078],[.062,.124,1840,.82,.36,.049],[.111,.177,485,.81,.52,.008]]],
 driver:[[[0,.018,4060,1.2,1,.0002],[0,.049,1520,1,.91],[.001,.095,505,2.8,1.3],[.004,.19,285,2.1,.57],[.021,.18,1460,1.3,.18,.009]],
  [[2810,.159,.34],[3471,.115,.26],[4123,.069,.16],[2730,.096,.15],[1728,.049,.29],[772,.043,.27],[332,.085,.36]]],
 wood:[[[0,.024,2610,1.2,.8,.00025],[.001,.057,1100,1,.93],[.001,.116,424,2,1.45],[.008,.16,242,2.2,.74]],
  [[2183,.103,.30],[3047,.091,.21],[1290,.047,.27],[513,.066,.43]]],
 iron:[[[0,.018,3420,.91,1,.00025],[0,.038,1770,1,.95],[.001,.082,604,2.3,1.13],[.004,.133,276,1.2,.84]],
  [[3660,.035,.23],[2242,.048,.42],[1317,.034,.31],[677,.057,.32],[367,.076,.29]]],
 wedge:[[[0,.014,4370,.92,1,.0002],[0,.042,1980,1.25,.93],[.001,.092,785,2.1,1.06],[.009,.118,344,1.7,.72]],
  [[3941,.031,.31],[2738,.042,.37],[1663,.031,.33],[804,.039,.29]]],
 heel:[[[0,.016,3200,.82,1],[.001,.043,880,1.3,.81],[.003,.09,452,2,.57]],
  [[2453,.114,.48],[4031,.061,.34],[1195,.047,.33]]],
 putt:[[[0,.014,2290,1.4,.57,.0003],[0,.037,909,2.2,1],[.001,.068,412,2,.87]],
  [[1725,.023,.19],[974,.033,.38],[558,.044,.29]]],
 grass:[[[0,.09,280,1.5,1.1,.004],[.003,.129,720,.73,.8,.013],[.011,.145,2270,.8,.37,.014],[.036,.12,1650,.9,.18,.011]]],
 sand:[[[0,.14,232,1,.95,.002],[.003,.18,755,.72,1,.014],[.013,.218,2700,.71,.65,.022],[.038,.245,4890,1,.34,.029],[.089,.179,1440,1,.19,.013]]],
 green:[[[0,.054,680,1.36,.56],[.002,.091,299,1.95,1.41],[.005,.107,162,1.31,.84]],[[354,.053,.28],[196,.096,.28]]],
 hard:[[[0,.031,2140,1.18,.64],[.001,.063,655,2.7,1],[.002,.086,310,1,.61]],[[950,.041,.39],[535,.058,.21]]],
 pole:[[[0,.02,3180,1.2,.74],[.001,.047,1190,2.1,.78],[.002,.114,476,2.9,.57]],
  [[1162,.173,.43],[1891,.115,.25],[3573,.052,.15],[529,.123,.27]]],
 rim:[[[0,.012,3560,1.13,.87,.0002],[0,.029,1820,2.3,.98],[.002,.065,801,3.3,.65]],
  [[2110,.036,.22],[1281,.068,.41],[735,.076,.29]]],
 liner:[[[0,.019,2400,1.17,.73],[.001,.043,1090,1.6,1.1],[.003,.088,530,2.5,1.11],[.007,.126,290,2,.69]],
  [[1520,.047,.21],[889,.096,.45],[478,.116,.49],[307,.123,.36]]]
};
const unit=x=>Math.min(1,Math.max(0,x));
// Bake a few diffuse, progressively darker reflections into the hit.
// No delay nodes are left running on the course.
function reflect(ctx,buffer,level){
 const sr=ctx.sampleRate,dry=buffer.getChannelData(0);
 const out=ctx.createBuffer(1,dry.length+Math.ceil(sr*.25),sr),a=out.getChannelData(0);
 a.set(dry);
 for(const [time,gain,damp] of [[.018,.17,.72],[.031,-.14,.66],[.047,.11,.6],[.066,.108,.48],[.081,-.09,.45],[.103,.081,.4],[.124,.063,.38],[.149,-.044,.36],[.185,.032,.31],[.224,-.02,.27]]){
  const offset=Math.round(time*sr);
  let value=0;
  for(let i=0;i<dry.length;i++){
   value+=damp*(dry[i]-value);
   a[offset+i]+=value*gain*level;
  }
 }
 return out;
}
const space={driver:1,wood:.92,iron:.63,wedge:.49,heel:.54,pole:.34,rim:.25,liner:.42};
function render(ctx,texture,name){
 const [bands,modes=[]]=voices[name];
 const b=texture(ctx,bands,.8);
 if(!modes.length)return b;
 const a=b.getChannelData(0),sr=b.sampleRate;
 for(const [hz,tail,amp] of modes){
  const n=Math.min(a.length,Math.round(sr*tail)),w=2*Math.PI*hz/sr;
  const decay=Math.exp(-6/n),coef=2*Math.cos(w)*decay,loss=decay*decay;
  let last=0,now=amp*Math.sin(w);
  for(let i=0;i<n;i++){
   a[i]+=now*Math.min(1,i/(sr*.00045),(n-i)/24);
   const next=coef*now-loss*last;
   last=now;now=next;
  }
 }
 let peak=.00001;
 for(let i=0;i<a.length;i++)peak=Math.max(peak,Math.abs(a[i]));
 for(let i=0;i<a.length;i++)a[i]/=peak;
 return space[name]?reflect(ctx,b,space[name]):b;
}

// Full swing takes begin with a 120 ms downswing. Impact waits for contact.
// Each WAV has embedded credits and a matching .txt file.
const slots={DR:0,'3W':1,'5I':2,'7I':2,'9I':2,PW:3,SW:3,LW:3};
const lead=.12;
export function golfAudio(mix,texture){
 let owner,bank;
 const pureKit={url:'./audio/pure-shots.wav?v=309',span:.625,count:4};
 const regularKit={url:'./audio/regular-shots.wav?v=310',span:.32,count:8};
 const puttingKit={url:'./audio/putting.wav?v=311',span:.16,count:10};
 // Load and retry independently. Never queue late strikes on slow connections.
 function loadKit(kit){
  const c=mix.ctx;
  if(kit.buffer||kit.pending||Date.now()<kit.retryAt)return kit.pending;
  kit.pending=fetch(new URL(kit.url,import.meta.url))
   .then(r=>{if(!r.ok)throw Error('Strike audio unavailable');return r.arrayBuffer()})
   .then(bytes=>c.decodeAudioData(bytes))
   .then(b=>{
    if(Math.abs(b.duration-kit.count*kit.span)>.001)throw Error('Incomplete strike audio');
    kit.buffer=b;
   })
   .catch(()=>{kit.retryAt=Date.now()+30000})
   .finally(()=>{kit.pending=null});
  return kit.pending;
 }
 function prepareShots(){
  if(!mix.ctx?.decodeAudioData||mix.muted||(pureKit.buffer&&regularKit.buffer&&puttingKit.buffer))return;
  return Promise.all([loadKit(pureKit),loadKit(regularKit),loadKit(puttingKit)]);
 }
 function take(kit,slot,gain,delay=0,start=0,duration=kit.span){
  const c=mix.ctx;
  if(!kit.buffer||mix.muted||!c||!mix.master)return false;
  const src=c.createBufferSource(),volume=c.createGain();
  src.buffer=kit.buffer;
  volume.gain.value=gain;
  src.connect(volume);volume.connect(mix.master);
  src.onended=()=>{src.disconnect();volume.disconnect()};
  src.start(c.currentTime+delay,slot*kit.span+start,duration);
  return true;
 }
 function recorded(club,p,pre,weight,pure,miss){
  const slot=slots[club];
  if(slot==null)return false;
  const kit=pure&&!miss?pureKit:regularKit;
  // The second four regular takes are off-center strikes in the same club order.
  return take(kit,slot+(miss?4:0),1.11*(.18+.82*p)*weight,0,pre?0:lead,pre?lead:kit.span-lead);
 }
 function play(name,gain,pitch=1,delay=0){
  const c=mix.ctx;
  if(!c||mix.muted||!mix.master||gain<=0)return;
  if(owner!==c){owner=c;bank=Object.create(null)}
  const buffer=bank[name]??=render(c,texture,name);
  const source=c.createBufferSource(),volume=c.createGain();
  source.buffer=buffer;
  source.playbackRate.value=pitch*(.982+.036*Math.random());
  volume.gain.value=gain;
  source.connect(volume);volume.connect(mix.master);
  source.onended=()=>{source.disconnect();volume.disconnect()};
  source.start(c.currentTime+delay);
 }
 return {
  prepareShots,
  swish(power,club,pure=false,miss=''){
   const p=Math.sqrt(unit(power)),wood=club==='DR'||club==='3W';
   if(recorded(club,p,true,1,pure,miss))return;
   play('air',(.008+.12*p)*(wood?1:.74),.88+.16*p);
  },
  hit(club,power,lie,miss='',pure=false){
   const p=Math.sqrt(unit(power));
   if(club==='PT'){
    const tap=power<.22?0:power<.56?1:2;
    if(!take(puttingKit,tap,.135+.31*p))play('putt',.1+.23*p,.9+.16*p);
    return;
   }
   const sand=lie==='bunker',rough=lie==='rough',wood=club==='DR'||club==='3W';
   const fault=miss&&miss!=='EDGE';
   const name=miss==='SHANK'?'heel':club==='DR'?'driver':wood?'wood':club.endsWith('I')?'iron':'wedge';
   const clean=pure&&!miss;
   const weight=sand?.51:rough?.81:1;
   const sampled=miss!=='SHANK'&&recorded(club,p,false,weight*(fault?.8:1),clean,miss);
   if(!sampled){
    const strength=(.14+.51*p)*weight*(clean?1.06:fault?.8:1);
    play(name,strength,.89+.11*p+(clean?.027:0));
   }
   if(sand)play('sand',.22+.32*p,.91+.11*p);
   else if(rough||(!sampled&&!wood&&lie==='fairway'))play('grass',(rough?.33:.16)*p,rough?.88:1.07,.004);
  },
  land(lie,speed){
   if(lie==='water')return; // Water entry already owns a splash.
   const k=.27+.73*unit(speed/18);
   if(lie==='bunker')play('sand',.29*k,.82);
   else if(lie==='hardpan'||lie==='cliff')play('hard',.2*k);
   else if(lie==='rough')play('grass',.18*k,.81);
   else{
    const green=lie==='green';
    play('green',.19*k,green?1.06:.85);
    if(!green)play('grass',.105*k,1.22,.002);
   }
  },
  pin(k=.65){play('pole',.14+.19*unit(k),.95+.08*unit(k))},
  cup(drop={},rate=1,elapsed=0){
   const {wall=.081,base=.207,bounce=.085,energy=.55,contact=.8}=drop;
   // Stretch only the gaps in slow motion. Retain the pitch of each knock.
   const at=t=>Math.max(0,t-elapsed)/Math.max(.45,rate);
   if(puttingKit.buffer){
    // The ball can fall cleanly without ever touching the side of the cup.
    if(contact>.08){
     const glance=contact>.85;
     take(puttingKit,glance?4:3,(glance?.205:.36)*contact,at(wall));
    }
    const floor=energy<.29?5:energy<.67?6:7;
    take(puttingKit,floor,.52+.074*energy,at(base));
    take(puttingKit,8,.278+.053*energy,at(base+bounce));
    take(puttingKit,9,.15+.032*energy,at(base+bounce*1.54));
    return;
   }
   if(contact>.08)play('rim',.29*contact,1+.06*energy,at(wall));
   play('liner',.46+.07*energy,1-.045*energy,at(base));
   play('rim',.145+.055*energy,.82,at(base+bounce));
   play('liner',.094,1.14,at(base+bounce*1.54));
  }
 };
}
