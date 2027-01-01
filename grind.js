// The season is stored as scorecards. Derive results, XP and points from those
// cards so a re-opened hole or a repeated finish cannot award anything twice.
export const builds = [
 ['Shotmaker', [1,3,0,0], 'Shape approaches with a wider strike window.'],
 ['Long hitter', [3,1,0,0], 'Carry the driver and 3 wood farther.'],
 ['Scrambler', [0,0,3,1], 'Get more distance out of sand and rough.'],
 ['Closer', [0,0,1,3], 'Find the sweet spot on more putts.']
];
export const skills = ['Driving','Ball striking','Recovery','Putting'];
export const tiers = ['Rookie','Club','Regional','Tour'];
export const field = ['You','Jules Park','Milo Reyes','Jo Brooks','Luca West','Sam Ellis'];
export const stops = [
 ['Monday Qualifier','countryclub',[1,2,4],[7,5,9]],
 ['Coastal Classic','coralcliffs',[1,2,4],[5,6,9]],
 ['City Invitational','concretejungle',[1,6,9],[2,5,8]],
 ['The High Stakes','highroller',[2,4,9],[1,3,7]],
 ['Pines Invitational','magnoliapines',[1,2,4],[6,8,9]],
 ['Dumb Luck Open','magnoliapines',[16,17,18],[10,12,15]]
];
export const finalIndex=stops.length-1;
export const total=a=>a.reduce((n,v)=>n+v,0);
export const overall=p=>59+total(p.skills);
export const skillRating=n=>59+4*n;
export const levelFor=tier=>[0,1,1,2][tier];
export const rankText=n=>['—','1st','2nd','3rd','4th','5th','6th'][n]||'—';
export const over=n=>n===0?'E':n>0?'+'+n:String(n);
export const skillPoints=p=>Math.max(0,Math.min(36,Math.floor(p.xp/100))-(total(p.skills)-4));
export const current=p=>p.seasons[p.seasons.length-1];
export const seasonDone=p=>current(p).cards[finalIndex]?.length===3;
export const cardIndex=s=>Math.min(s.cards.filter(c=>c.length===3).length,finalIndex);
export const promoted=(tier,rank)=>rank<=3&&tier<tiers.length-1;
export function newPlayer(build){
 return {v:1,build,skills:[...builds[build][1]],xp:0,seasons:[{tier:0,cards:[]}]};
}
export function eventAt(year,index,pool){
 const [name,id,first,second]=stops[index];
 const tees=(year%2?first:second).map(n=>pool.get(id+'-'+n));
 if(tees.some(t=>!t))throw Error('Missing course for '+name);
 return {name,id,tees,par:total(tees.map(h=>h.par)),double:index===finalIndex};
}
// Each season, rival and hole has a stable simulated score even after reloading.
function rivalHole(year,tier,index,rival,hole){
 let x=(year*10007+index*101+rival*7+hole)>>>0;
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 const v=((x^(x>>>16))>>>0)/4294967296+.105*tier+.022*(3-rival);
 return v<.09?2:v<.48?1:v<.88?0:v<1.22?-1:-2;
}
function rank(rows,descending=false){
 const sign=descending?-1:1;
 rows.sort((a,b)=>sign*(a.value-b.value)||a.id-b.id);
 rows.forEach((r,i)=>r.rank=i&&rows[i-1].value===r.value?rows[i-1].rank:i+1);
 return rows;
}
export function result(year,tier,index,card,pool){
 const ev=eventAt(year,index,pool),target=1+((index+year-1)%5);
 const diffs=card.map((n,i)=>n-ev.tees[i].par);
 const rows=rank(field.map((name,id)=>({name,id,value:id?
  total(card.map((_,h)=>rivalHole(year,tier,index,id,h))):total(diffs)})));
 const you=rows.find(r=>!r.id),rival=rows.find(r=>r.id===target);
 const tied=rows.filter(r=>r.value===you.value).length>1;
 const done=card.length===3,beat=you.value<=rival.value;
 const points=place=>done?[0,100,75,55,40,25,15][place]*(ev.double?2:1):0;
 const holeXP=diffs.map(n=>20+(n<=-2?30:n<0?20:n===0?10:0));
 const bonus=done?40+(beat?25:0)+(you.rank===1?25:0):0;
 return {ev,done,rows,you,tied,rival,beat,points,holeXP,bonus,xp:total(holeXP)+bonus};
}
export function standings(s,year,pool){
 const rows=field.map((name,id)=>({id,name,value:0}));
 s.cards.forEach((card,index)=>{
  if(card.length!==3)return;
  const r=result(year,s.tier,index,card,pool);
  for(const row of r.rows)rows[row.id].value+=r.points(row.rank);
 });
 return rank(rows,true);
}
export function history(p,pool){
 let holes=0,pars=0,birdies=0,aces=0,events=0,wins=0,titles=0,best=null,xp=0;
 for(const [i,s] of p.seasons.entries()){
  s.cards.forEach((c,j)=>{
   const r=result(i+1,s.tier,j,c,pool);
   xp+=r.xp;
   c.forEach((n,h)=>{
    holes++;if(n===1)aces++;
    if(n===r.ev.tees[h].par)pars++;
    if(n<r.ev.tees[h].par)birdies++;
   });
   if(!r.done)return;
   events++;if(r.you.rank===1)wins++;
   best=best===null?r.you.value:Math.min(best,r.you.value);
  });
  if(s.cards[finalIndex]?.length===3&&standings(s,i+1,pool).find(r=>!r.id).rank===1)titles++;
 }
 return {holes,pars,birdies,aces,events,wins,titles,best,xp};
}
export function advanceSeason(p,pool){
 if(!seasonDone(p))return false;
 const s=current(p),rank=standings(s,p.seasons.length,pool).find(r=>!r.id).rank;
 p.seasons.push({tier:s.tier+Number(promoted(s.tier,rank)),cards:[]});
 return true;
}
export function upgrade(p,k){
 if(!Number.isInteger(k)||k<0||k>=4||!skillPoints(p)||p.skills[k]>=10)return false;
 if(current(p).cards.some(c=>c.length!==3))return false;
 p.skills[k]++;return true;
}
export function score(p,pool,year,index,slot,strokes){
 const s=current(p),c=s.cards[index]||[];
 if(year!==p.seasons.length||index!==cardIndex(s)||slot!==c.length||slot>=3||
    !Number.isSafeInteger(strokes)||strokes<1||strokes>999)return null;
 const before=skillPoints(p);
 c.push(strokes);s.cards[index]=c;
 const r=result(year,s.tier,index,c,pool);
 r.gained=r.holeXP[slot]+r.bonus;p.xp+=r.gained;
 r.earned=skillPoints(p)-before;
 return r;
}
export function load(raw,pool){
 if(raw==null)return null;
 const p=JSON.parse(raw);
 const fail=()=>{throw Error('This career save could not be read. It has been left untouched.')};
 if(p?.v!==1||!Number.isInteger(p.build)||!builds[p.build]||!Array.isArray(p.skills)||
    p.skills.length!==4||p.skills.some((v,i)=>!Number.isInteger(v)||v<builds[p.build][1][i]||v>10)||
    !Array.isArray(p.seasons)||!p.seasons.length)fail();
 for(const [i,s] of p.seasons.entries()){
  if(!Number.isInteger(s?.tier)||!tiers[s.tier]||!Array.isArray(s.cards)||s.cards.length>stops.length||
     (i<p.seasons.length-1&&s.cards.length!==stops.length))fail();
  for(const [j,c] of s.cards.entries()){
   const last=i===p.seasons.length-1&&j===s.cards.length-1;
   if(!Array.isArray(c)||c.length<(last?1:3)||c.length>3||
      c.some(n=>!Number.isInteger(n)||n<1||n>999))fail();
  }
 }
 if(history(p,pool).xp!==p.xp||total(p.skills)-4>Math.floor(p.xp/100))fail();
 return p;
}
