// Course distances are in yards. Judge a putt by its starting distance,
// so a long bogey save still gets the whole gallery on its feet.
const longPutt=yards=>Math.round(yards*30)>=250;
export function galleryCue({putt, yards, made, left, lip, score}) {
 const feet=Math.round(yards*30)/10;
 if(!made){
  if(putt)return lip||(feet>=4&&left<=.25)?'groan':null;
  if(yards<6||left>=6)return null;
  if(left<=1&&yards>=25)return 'cheer';
  return left<3?'applause':'polite';
 }
 if(putt){
  if(longPutt(yards))return 'roar';
  if(feet>=15||score<=-2)return 'cheer';
  return feet>=5||score<0?'applause':'polite';
 }
 return yards>=10||score<=-2?'roar':'cheer';
}

// Stereo excerpts in seconds, separated by 100 ms of silence in gallery.mp3.
const takes={
 claps:[0,3.3],front:[3.4,3.6],fans:[7.1,4.7],
 standA:[11.9,4.6],standB:[16.6,4.6],missA:[21.3,1.9],missB:[23.3,1.9],build:[25.3,5]
};
export function galleryAudio(mix){
 let buffer,loading,retryAt=0,active;
 let roarB=Math.random()<.5,missB=Math.random()<.5;
 function prepare(){
  const ctx=mix.ctx;
  if(mix.muted||!ctx?.decodeAudioData||buffer||loading||Date.now()<retryAt)return loading;
  loading=fetch(new URL('./audio/gallery.mp3?v=313',import.meta.url))
   .then(r=>{if(!r.ok)throw Error('Gallery unavailable');return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes))
   .then(b=>{if(b.duration<30.3)throw Error('Incomplete gallery');buffer=b})
   .catch(()=>{retryAt=Date.now()+30000})
   .finally(()=>{loading=null});
  return loading;
 }
 // One non-looping crowd bed per long putt. Only the moving ball drives
 // the level, so a near miss sounds just as promising as a make.
 let rise,spent=false;
 function endApproach(fade=.028){
  if(!rise)return;
  const {source,level}=rise,now=level.context.currentTime;
  rise=null;
  level.gain.setTargetAtTime(0,now,fade);
  source.stop(now+5*fade);
 }
 function approach(yards,left,party=false){
  if((spent&&!rise)||!longPutt(yards)||!Number.isFinite(left))return;
  const c=mix.ctx;
  if(!buffer||mix.muted||!mix.master||c?.state!=='running'){endApproach();return}
  if(rise&&left>rise.nearest+.045){endApproach(.13);return}
  if(left>=6)return;
  if(!rise){
   const source=c.createBufferSource(),level=c.createGain();
   source.buffer=buffer;
   level.gain.value=0;
   source.connect(level);level.connect(mix.master);
   source.onended=()=>{
    source.disconnect();level.disconnect();
    if(rise?.source===source)rise=null;
   };
   rise={source,level,nearest:left};
   spent=true;
   const [offset,length]=takes.build,slip=Math.random()*.64;
   source.start(c.currentTime,offset+slip,length-slip);
  }
  rise.nearest=Math.min(rise.nearest,left);
  const near=1-left/6;
  const volume=(.055*near+.15*near*near)*(party?.58:1);
  rise.level.gain.setTargetAtTime(volume,c.currentTime,.055);
 }
 function quiet(){
  endApproach();spent=false;
  if(!active)return;
  const {bus,sources}=active,now=bus.context.currentTime;
  active=null;
  bus.gain.setTargetAtTime(0,now,.032);
  for(const source of sources)source.stop(now+.15);
 }
 function react(shot,party=false){
  endApproach();
  const cue=galleryCue(shot);
  if(!cue)return null;
  const huge=cue==='roar'&&Math.round(shot.yards*30)>=400;
  const length={polite:1.12,applause:2.12,cheer:2.98,roar:huge?4.5:3.85,groan:1.6}[cue];
  const reaction={cue,length};
  const c=mix.ctx;
  if(!buffer||mix.muted||!mix.master||c?.state!=='running')return reaction;
  quiet();
  // The shot has finished bouncing. Let the liner ring before the crowd peaks.
  const start=c.currentTime+.025,bus=c.createGain(),sources=new Set();
  bus.gain.value=party?.58:1;
  bus.connect(mix.master);
  active={bus,sources};
  function layer(name,delay,gain,attack,fade){
   const [offset,span]=takes[name],at=start+delay;
   const source=c.createBufferSource(),level=c.createGain();
   const rate=.981+Math.random()*.038;
   const duration=Math.min(length-delay,(span-.04)/rate);
   const slip=Math.random()*Math.min(.75,span-.03-duration*rate);
   source.buffer=buffer;source.playbackRate.value=rate;
   source.connect(level);level.connect(bus);
   level.gain.setValueAtTime(0,at);
   level.gain.linearRampToValueAtTime(gain,at+attack);
   level.gain.setValueAtTime(gain,at+duration-fade);
   level.gain.linearRampToValueAtTime(0,at+duration);
   sources.add(source);
   source.onended=()=>{
    source.disconnect();level.disconnect();sources.delete(source);
    if(!sources.size){bus.disconnect();if(active?.bus===bus)active=null}
   };
   source.start(at,offset+slip,duration*rate);
  }
  if(cue==='groan'){
   missB=!missB;
   layer(missB?'missB':'missA',0,.139,.12,.76);
  }else if(cue==='polite'){
   layer('claps',.04,.085,.13,.51);
  }else if(cue==='applause'){
   layer('front',.02,.143,.13,.89);
   layer('claps',.15,.09,.21,.72);
  }else if(cue==='cheer'){
   layer('fans',0,.221,.14,1.24);
   layer('claps',.11,.105,.24,1.12);
  }else{
   // The nearest voices break first, then the crowd behind them responds.
   roarB=!roarB;
   layer(roarB?'standB':'standA',0,huge?.51:.39,.105,1.73);
   layer('fans',.115,.24,.26,1.44);
   layer('claps',.27,.104,.26,1.14);
  }
  return reaction;
 }
 return {prepare,approach,endApproach,react,quiet};
}
