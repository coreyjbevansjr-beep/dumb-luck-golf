import {builds,skills,tiers,stops,finalIndex,total,overall,skillRating,levelFor,rankText,over,
 skillPoints,current,cardIndex,seasonDone,promoted,newPlayer,eventAt,result,standings,history,advanceSeason,upgrade,score,load} from './grind.js?v=grind333';

const icons=[
 'M4 19 18 5m-9 0h9v9M3 12l6-6m3 15 6-6',
 'M12 3v4m0 10v4M3 12h4m10 0h4M12 4a8 8 0 1 0 .01 0M12 11v2m-1-1h2',
 'M2 19h20M4 16Q8 1 20 7m-5-4 5 4-4 4M3 16q4-4 10 0',
 'M12 16V3l8 3-8 4M8 15c-7 1-7 5 4 5s11-4 4-5'
];
const svg=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
const detail=(k,n)=>[
 '+'+n*2+' yd carry with driver and 3 wood',
 '+'+(n*3)+'% perfect window on full shots and chips',
 'Recover '+n*3+'% of lost power in sand and rough',
 '+'+n*4+'% perfect window on putts'
][k];
const action=(id,label,attrs='')=>'<button type="button" data-do="'+id+'" '+attrs+'>'+label+'</button>';
const ticks=n=>'<span class="grTicks" aria-hidden="true"><i style="width:'+n*10+'%"></i></span>';
const division=(year,s)=>tiers[s.tier]+' circuit · Season '+year;
const scorePos=r=>(r.tied?'T':'')+rankText(r.you.rank);
const shield=n=>'<div class="grShield"><b>'+n+'</b><small>OVR</small></div>';
const capIds=['script_rally','script_laurel'];
const rewards=['Rally','Laurel'];
const getKey=()=>{
 // Keep this save local. Signing in must never replace another golfer's season.
 const who=JSON.parse(localStorage.getItem('dlg_auth_v2')||'null')?.user?.id;
 return 'dlg3d_grind_v1:'+(who||'guest');
};
const duplicate='Your save changed in another window. Reopen Grind to load the latest scores.';
const storeError='Could not save. Allow browser storage or free up space and retry.';

export function createGrind({pool,play,look,wear,unlock,click,name,gearIcon}){
 const root=document.getElementById('grindPanel');
 const main=root.querySelector('main'),foot=root.querySelector('footer'),message=root.querySelector('[role=status]');
 let p=null,raw,key,pick=0,tab='event',pending=null;
 function say(text){message.textContent=text}
 function write(next,slot=key,expected=raw){
  if(!slot||slot!==getKey()||localStorage.getItem(slot)!==expected)throw Error(duplicate);
  const data=JSON.stringify(next);
  localStorage.setItem(slot,data);
  p=next;key=slot;raw=data;
 }
 function edit(fn){
  const next=p?JSON.parse(raw):newPlayer(pick);
  if(fn&&!fn(next))return;
  write(next);render(false);
 }
 function grant(player){
  const log=history(player,pool);
  if(log.wins)unlock(capIds[0]);
  if(log.titles)unlock(capIds[1]);
 }
 function open(){
  say('');tab='event';pending=null;pick=0;
  try{
   key=getKey();raw=localStorage.getItem(key);p=load(raw,pool);
   if(p)grant(p);
   render();
  }catch(e){
   main.replaceChildren();foot.replaceChildren();
   say(e.message.includes('career save')?e.message:storeError);
  }
 }
 function start(){
  if(raw!==localStorage.getItem(key)||key!==getKey())throw Error(duplicate);
  const s=current(p),year=p.seasons.length,index=cardIndex(s);
  if(seasonDone(p))return;
  const ev=eventAt(year,index,pool);
  play({year,index,ev,level:levelFor(s.tier),skills:[...p.skills],scores:[...(s.cards[index]||[])],key,raw});
 }
 function render(reset=true){
  const scroll=main.scrollTop;
  const player=p||newPlayer(pick),year=player.seasons.length,s=current(player),k=cardIndex(s),ev=eventAt(year,k,pool);
  const count=skillPoints(player),done=seasonDone(player),rank=standings(s,year,pool);
  const pos=rank.find(r=>!r.id),card=s.cards[k]||[],max=overall(player)===99;
  const field=result(year,s.tier,k,card,pool);
  const gained=player.xp%100;
  let html='<header>'+shield(overall(player))+'<div><small>'+division(year,s)+'</small><h3 id="grName"></h3><span>'+builds[player.build][0]+' · '+(max?'Max rating':count+' skill '+(count===1?'point':'points'))+'</span></div>'+action('gear','Edit look')+'</header>';
  let cta='',note='Saves on this device · Grind stats only';
  if(!p){
   html+='<h2>Choose your game</h2><p>Start at 63 OVR. Play three-hole events and earn skill points to build your golfer up to 99.</p><div class="grBuilds">';
   builds.forEach(([title,stats,tip],i)=>{
    html+=action('pick'+i,svg([1,0,2,3][i])+'<span><b>'+title+'</b><em>'+tip+'</em></span><i></i>','aria-pressed="'+(pick===i)+'"');
   });
   html+='</div><div class="grNumbers">'+skills.map((n,i)=>'<div><small>'+n+'</small><b>'+skillRating(builds[pick][1][i])+'</b>'+ticks(builds[pick][1][i])+'</div>').join('')+'</div>';
   cta=action('create','Start career <span>→</span>');
  }else{
   html+='<div class="grXP"><div><i style="width:'+(max?100:gained)+'%"></i></div><span>'+(max?p.xp+' XP':gained+' / 100 XP')+'</span></div>';
   html+='<nav aria-label="Grind career">'+[['event','Play'],['stats','Skills'+(count?' +'+count:'')],['tour','Season'],['record','Trophies']].map(([id,n])=>action(id,n,'aria-pressed="'+(tab===id)+'"')).join('')+'</nav>';
   const advance=promoted(s.tier,pos.rank);
   if(tab==='event'){
    const first=ev.tees[0],next=ev.tees[Math.min(2,card.length)];
    const title=done?pos.rank===1?'Circuit champion':rankText(pos.rank)+' overall':ev.name;
    const subtitle=done?pos.value+' tour points · '+(advance?'Promoted to '+tiers[s.tier]:tiers[s.tier]+' circuit'):first.location+' · Par '+ev.par+' · '+['Casual','Pro','Tour'][levelFor(s.tier)];
    html+='<article><i style="background:'+next.art+'"></i><div><small>'+(done?'Season '+year+' complete':'Event '+(k+1)+' / '+stops.length+(ev.double?' · Double points':''))+'</small><h2>'+title+'</h2><span>'+subtitle+'</span></div></article>';
    if(!done){
     html+='<div class="grHoles">'+ev.tees.map((h,i)=>'<div class="'+(i===card.length?'up':'')+'"><small>Hole '+(h.index+1)+' · Par '+h.par+'</small><b>'+h.name+'</b><em>'+(card[i]?over(card[i]-h.par)+' · Posted':h.len+' yd')+'</em></div>').join('')+'</div>';
     html+='<div class="grMatch">'+svg(1)+'<div><b>Match or beat '+field.rival.name+'</b><em>Simulated rival · '+(card.length?'You '+over(field.you.value)+' / Rival '+over(field.rival.value):'Lowest score over three holes')+'</em></div><strong>+25 XP</strong></div>';
     html+='<p>'+ (s.cards.some(c=>c.length===3)?rankText(pos.rank)+' in points · '+pos.value+' pts. ':'')+(s.tier<3?'Finish the season in the top three to reach '+tiers[s.tier+1]+'.':'Lead the standings to win the Tour title.')+'</p>';
    }else{
     html+='<h2>'+ (advance?'Next stop · '+tiers[s.tier+1]:pos.rank===1?'Defend your title':'Another run at the title')+'</h2><p>Your ratings, skill points and trophies carry forward. A fresh set of tees awaits.</p>';
    }
   }else if(tab==='stats'){
    const locked=card.length>0&&!done;
    html+='<div class="grLabel"><b>'+ (max?'Fully upgraded':count+' available')+'</b><span>100 XP per point</span></div>';
    html+=skills.map((label,i)=>{
     const n=p.skills[i],can=count&&n<10&&!locked;
     return '<div class="grSkill"><strong>'+skillRating(n)+'</strong><div><b>'+label+'</b>'+ticks(n)+'<em>'+detail(i,n)+'</em></div>'+action('plus'+i,n===10?'Max':'+','aria-label="Upgrade '+label+'" '+(can?'':'disabled'))+'</div>';
    }).join('');
    if(pending!=null){
     const i=pending;
     cta=action('cancel','Cancel')+action('apply','Spend 1 point');
     note=skills[i]+' · '+detail(i,p.skills[i]+1);
    }else html+='<p>'+(locked?'Finish this event to spend your points.':'Each hole earns 20 XP. Par or better adds 10–30 XP. Finish all three holes for another 40 XP, plus bonuses for winning and matching your rival.')+'</p>';
   }else if(tab==='tour'){
    html+='<div class="grLabel"><b>Season standings</b><span>Tour points</span></div>';
    html+=rank.map(r=>'<div class="grLine '+(!r.id?'up':'')+'"><i>'+(r.value?r.rank:'–')+'</i><b>'+r.name+'</b><span>'+r.value+'</span></div>').join('');
    html+='<p>Simulated field · Ties share the higher place. Earn 100 / 75 / 55 / 40 / 25 / 15 points by finish. Double points in the Open.</p>';
    html+='<div class="grLabel"><b>Schedule</b><span>Season '+year+'</span></div>';
    stops.forEach(([title],i)=>{
     const c=s.cards[i],r=c?.length===3?result(year,s.tier,i,c,pool):null;
     html+='<div class="grLine '+(k===i&&!done?'up':'')+'"><i>0'+(i+1)+'</i><b>'+title+'</b><span>'+(r?scorePos(r)+' · '+over(r.you.value):k===i?'Next':'—')+'</span></div>';
    });
   }else{
    const h=history(p,pool);
    html+='<div class="grNumbers">'+[[h.events,'Events'],[h.wins,'Wins'],[h.titles,'Titles'],[h.best==null?'—':over(h.best),'Best round']].map(([n,t])=>'<div><small>'+t+'</small><b>'+n+'</b></div>').join('')+'</div>';
    html+='<div class="grLabel"><b>Locker rewards</b><span>Script caps</span></div>';
    capIds.forEach((id,i)=>{
     const got=i?h.titles:h.wins;
     html+='<div class="grMatch">'+gearIcon(id)+'<div><b>DLG '+rewards[i]+'</b><em>'+(i?'Win a circuit title':'Win an event')+'</em></div>'+(got?action('wear'+i,'Wear'):'<small>Locked</small>')+'</div>';
    });
    html+='<div class="grLabel"><b>Grind record</b><span>'+p.xp+' XP</span></div>';
    for(const [label,value] of [['Holes finished',h.holes],['Pars',h.pars],['Birdies or better',h.birdies],['Aces',h.aces]])html+='<div class="grLine"><b>'+label+'</b><span>'+value+'</span></div>';
    p.seasons.forEach((a,i)=>{
     if(a.cards[finalIndex]?.length===3)html+='<div class="grLine"><b>'+division(i+1,a)+'</b><span>'+rankText(standings(a,i+1,pool).find(r=>!r.id).rank)+'</span></div>';
    });
   }
   if(!cta)cta=done?action('season','Begin season '+(year+1)+' <span>→</span>'):action('play',(card.length?'Resume event · '+(card.length+1)+' of 3':'Tee off · 3 holes')+' <span>→</span>');
  }
  main.innerHTML=html;main.querySelector('#grName').textContent=name();
  foot.innerHTML='<small>'+note+'</small><div>'+cta+'</div>';
  main.scrollTop=reset?0:scroll;
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
  const id=b.dataset.do;
  click();say('');
  try{
   if(id==='gear')return look();
   if(id.startsWith('pick')){pick=Number(id.at(-1));render(false);main.querySelector('[data-do="'+id+'"]').focus({preventScroll:true});return}
   if(id==='create'){edit();main.scrollTop=0;return}
   if(id==='play')return start();
   if(id==='season'){tab='event';edit(v=>advanceSeason(v,pool));main.scrollTop=0;return}
   if(id.startsWith('wear')){wear(capIds[Number(id.at(-1))]);say('Cap equipped');return}
   if(id.startsWith('plus')){pending=Number(id.at(-1));render(false);return}
   if(id==='apply'){const i=pending;pending=null;edit(v=>upgrade(v,i));say(skills[i]+' upgraded to '+skillRating(p.skills[i]));return}
   if(id==='cancel'){pending=null;render(false);return}
   tab=id;pending=null;render();
  }catch(err){say(err.message===duplicate?duplicate:storeError)}
 });
 function post(run,slot,n){
  if(run.results?.[slot])return run.results[slot];
  const next=JSON.parse(run.raw);
  const r=score(next,pool,run.year,run.index,slot,n);
  if(!r)return {error:duplicate};
  try{write(next,run.key,run.raw)}
  catch(e){return {error:e.message===duplicate?duplicate:storeError}}
  run.raw=raw;(run.results??=[])[slot]=r;
  if(r.done)grant(next);
  return r;
 }
 return {open,post};
}
