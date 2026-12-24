// The only data in an open challenge is public course setup and a stroke target.
// Private room links, usernames and ranked Daily tickets never enter this codec.
export function challengeCode({kind,tees,seed,turn,level,sky,total}){
 return ['v1',kind,tees.map(h=>h.key).join('~'),seed,turn,level,sky,total].join('.');
}
export function readChallenge(code,catalog){
 if(typeof code!=='string'||code.length>150)return;
 const fields=code.split('.');
 if(fields.length!==8)return;
 const [version,kind,keys,seed,turn,level,sky,total]=fields;
 if(version!=='v1'||!['daily','one','mix','round'].includes(kind))return;
 const tees=keys.split('~').map(key=>catalog.get(key));
 if(tees.some(t=>!t)||tees.length!==(kind==='mix'?3:1))return;
 if(kind==='mix'){
  if(new Set(tees.map(t=>t.course.id)).size!==3)return;
 }else if(tees[0].extra)return;
 if(seed==='mix'){if(kind!=='mix')return}
 else if(!/^20\d\d-\d\d-\d\d$/.test(seed)||!Number.isFinite(Date.parse(seed))||
         new Date(seed).toISOString().slice(0,10)!==seed)return;
 if(!/^\d{1,7}$/.test(turn)||! /^[012]$/.test(level)||! /^[0-3]$/.test(sky)||! /^[1-9]\d{0,4}$/.test(total))return;
 if(kind==='daily'&&(level!=='1'||turn!=='0'||sky!=='1'))return;
 const count=kind==='round'?tees[0].course.holes.length-tees[0].index:tees.length;
 if(+total<count||+total>9999*count)return;
 return {kind,tees,seed,turn:+turn,level:+level,sky:+sky,total:+total,count};
}
export function victory(total,target){
 const d=target-total;
 return d===0?'Tied at '+total+' strokes':d>0?'You won by '+d:'You finished '+(-d)+' behind';
}
export function prizeList(players){
 const prizes=[];
 for(const [title,k,low,unit] of [
  ['Shot of the match','shot',false,' yd'],['Longest drive','drive',false,' yd'],
  ['Closest approach','approach',true,' ft'],['Longest putt','longPutt',false,' ft'],
  ['Worst driver','wreck',false,' wrecks'],['Biggest choke','choke',false,' ft miss']
 ]){
  const rows=players.filter(p=>Number.isFinite(p.stats?.[k])&&(low?p.stats[k]<10000:p.stats[k]>0));
  if(!rows.length)continue;
  const value=(low?Math.min:Math.max)(...rows.map(p=>p.stats[k]));
  const who=rows.filter(p=>p.stats[k]===value).map(p=>p.name).join(' & ');
  if(k==='shot'&&value<1)continue;
  const n=+(k==='choke'?6-value:value).toFixed(1);
  prizes.push({title,who,detail:k==='wreck'&&n===1?'1 wreck':n+unit});
 }
 return prizes;
}
