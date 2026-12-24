// Regulation scores never include a playoff stroke. Distances are whole inches.
export const WATER=-1, OUT=-2, LEFT=-3;
export function leaders(rows,contest){
 if(contest)return contest.finished&&contest.winners.length>1?contest.winners.slice():[];
 if(rows.length<2||!rows.every(u=>u.finished))return [];
 const best=Math.min(...rows.map(u=>u.sum));
 const tied=rows.filter(u=>u.sum===best);
 return tied.length<2?[]:tied.sort((a,b)=>a.id.localeCompare(b.id)).map(u=>u.id);
}
export function measure(f,pin){
 if(f.end==='water')return WATER;
 if(f.end==='out')return OUT;
 if(f.end==='holed')return 0;
 if(f.end!=='rest'||f.path.length<6)return;
 return Math.max(1,Math.round(36*Math.hypot(f.path.at(-3)/1000-pin.x,f.path.at(-1)/1000-pin.z)));
}
export function formatMark(mark){
 if(mark===undefined)return 'To play';
 if(mark===WATER)return 'Water';
 if(mark===OUT)return 'Out of bounds';
 if(mark===LEFT)return 'Left match';
 if(!mark)return 'Hole in one';
 return Math.floor(mark/12)+'′ '+mark%12+'″';
}
export function winners({ids,marks}){
 if(marks.length!==ids.length)return [];
 const best=Math.min(...marks.filter(v=>v>=0));
 return ids.filter((id,i)=>marks[i]===best);
}
export function validUpdate(msg,prior){
 const ids=msg?.ids,marks=msg?.marks;
 return Array.isArray(ids)&&ids.length>=2&&ids.length<=4&&new Set(ids).size===ids.length&&
 ids.every(id=>typeof id==='string'&&/^[0-9a-f]{24}$/.test(id))&&
 Array.isArray(marks)&&marks.length<=ids.length&&marks.every(v=>Number.isInteger(v)&&v>=LEFT&&v<=100000)&&
 (!prior||ids.join()===prior.ids.join()&&prior.marks.every((v,i)=>v===marks[i]));
}
export function compare(p,a,b){
 if(!p||p.marks.length!==p.ids.length||!p.ids.includes(a)||!p.ids.includes(b))return 0;
 const dist=id=>{const value=p.marks[p.ids.indexOf(id)];return value<0?Infinity:value};
 return Math.sign(dist(a)-dist(b))||0;
}
