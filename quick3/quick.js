// Extra tees stay out of the regulation courses, ranked rotation and regular party codes.
// Distances in these profiles are measured from the tee, in yards.
const extras = [
 {id:'unfairgrounds',name:'Double Take',par:3,yardage:174,wind:2,theme:'dusk',
  tip:'Thread two spinning rings above the lagoon. Aim between their centers.',
  teeY:19,greenY:7,land:[[16,'fair',19],[43,'water',3],[131,'fair',3]],drop:38,
  rides:[['halo',63,-4,36,20,8,5],['halo',109,4,32,19,-6.5,4]]},
 {id:'unfairgrounds',name:'Ricochet Run',par:4,yardage:318,wind:-2,theme:'day',
  tip:'Split the bumpers and lay up before the water. Time the three rising gates.',
  teeY:13,greenY:9,land:[[17,'fair',13],[105,'fair',7],[148,'fair',13],[194,'water',3],[266,'fair',3]],drop:188,
  bumpers:[[67,-9,3,28],[82,8,3.5,31],[119,-6,3.6,27],[145,12,3,24]],
  rides:[['slots',232,0,27,18,6,3]]},
 {id:'coralcliffs',name:'Tide Turner',par:3,yardage:156,wind:3,theme:'day',
  tip:'Play from the cliff over a paddle wheel. Water waits behind the green.',
  teeY:35,greenY:6,land:[[14,'fair',35],[39,'water',3],[118,'fair',3]],drop:33,island:true,
  movers:[{kind:'waterwheel',x:95,w:46,hBot:0,hTop:47,radius:23,hub:25,period:7.2,phase:.2,amp:19}]},
 {id:'afterhours',name:'Neon Narrows',par:4,yardage:273,wind:-2,theme:'night',
  tip:'Two rooftop gaps. Stop on the middle roof or risk it all for the green.',
  teeY:25,greenY:11,land:[[16,'fair',25],[41,'water',3],[96,'fair',3],[132,'fair',9],[164,'fair',11],[188,'water',3],[234,'fair',3]],drop:36},
 {id:'highroller',name:'Last Call Bell',par:3,yardage:143,wind:-1,theme:'dusk',
  tip:'Catch the gap under the brass bell. Carry the sand to reach the high shelf.',
  teeY:13,greenY:18,land:[[17,'fair',13],[46,'fair',6],[69,'sand',5],[96,'fair',5],[109,'fair',13]],
  movers:[{kind:'bell',x:88,w:16,hBot:0,hTop:62,anchor:51,rope:25,radius:8,period:5.4,phase:.4,amp:24}]}
];

function bonusHole(h,number){
 const cup=h.yardage+12,len=cup+74,end=h.greenY;
 const pts=[[0,'tee',h.teeY],...h.land.map(([d,t,y])=>[d+12,t,y]),[cup-25,'green',end],
   [cup+25,'rough',end],...(h.island?[[cup+34,'water',3],[cup+64,'rough',3]]:[]),[len,'end',end]];
 const source={...h,quickOnly:true,number,tee:12,cup,len,pts,deco:[],movers:h.movers||[],drop:h.drop+12,
   rides:h.rides?.map(([kind,d,x,y,r,period,n])=>({kind,z:-d,x,y,r,period,n}))};
 return {source,name:h.name,par:h.par,len:h.yardage,tee:[0,0],cup:[0,-h.yardage],gr:{cx:0,cz:-h.yardage,rx:14,rz:24}};
}

export function featuredHoles(courses,title){
 let tile=0;
 return courses.flatMap(base=>{
  const bonus=extras.filter(e=>e.id===base.id).map((h,i)=>bonusHole(h,base.holes.length+i+1));
  const expanded={...base,holes:base.holes.concat(bonus)};
  const rows=Math.ceil(expanded.holes.length/3);
  return expanded.holes.map((hole,index)=>{
   const {source,par,len}=hole,extra=!!source.quickOnly;
   const course=extra?expanded:base;
   const thumb=tile++;
   const key=base.id+'-'+(index+1);
   const wild=extra||base.id==='unfairgrounds'||!!source.movers?.some(m=>m.kind!=='slide');
   return {key,course,index,par,len,extra,wild,name:title(hole.name),
     location:title(base.name.replace(/^DUMB LUCK /,'')),
     thumb:'url(quick3/deck.webp) '+(thumb%10*100/9)+'% '+(Math.floor(thumb/10)*100/9)+'% / 1000% 1000%',
     tip:source.tip||'',art:'url(quick3/'+base.id+'.webp) '+(index%3*50)+'% '+(Math.floor(index/3)*100/(rows-1))+'% / 300% '+rows*100+'%'};
  });
 });
}

// Draw the wildcard first, then a different par and a third course. Randomize
// the order so a moving obstacle or a long drive can open a round too.
export function dealThree(pool,recent=[],shown=[]){
 const available=pool.filter(h=>!recent.includes(h.key)&&!shown.includes(h.key));
 const draw=a=>a[Math.floor(Math.random()*a.length)];
 const wild=available.filter(h=>h.wild),bonus=wild.filter(h=>h.extra);
 const featureNew=bonus.length&&(!recent.length||Math.random()<.40);
 const first=draw(featureNew?bonus:wild.length?wild:available);
 const other=available.filter(h=>h.course.id!==first.course.id);
 const different=other.filter(h=>(h.par===3)!==(first.par===3));
 const second=draw(different.length?different:other);
 const options=other.filter(h=>h.course.id!==second.course.id);
 const short=options.filter(h=>h.par<5);
 const third=draw((first.par===5||second.par===5)&&short.length?short:options);
 const holes=[first,second,third];
 for(let i=2;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [holes[i],holes[j]]=[holes[j],holes[i]];
 }
 return holes;
}

const shuffleIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-4m4-5c1-2 2-3 4-3h3m-3-3 3 3-3 3"/></svg>';
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';

export function quickPicker(courses,title,click,start,group){
  const pool=featuredHoles(courses,title);
  const storage='dlg3d_quick3_recent';
  // Store only local hole IDs. Four rounds out of rotation, plus the last two previews.
  let recent=[],shown=[];
  try{
    const saved=JSON.parse(localStorage.getItem(storage));
    if(Array.isArray(saved))recent=saved.filter(k=>typeof k==='string').slice(-12);
  }catch{}
  function remember(holes){
    recent=recent.concat(holes.map(h=>h.key)).slice(-12);
    try{localStorage.setItem(storage,JSON.stringify(recent))}catch{}
  }
  const open=document.getElementById('quickOpen'),panel=document.getElementById('quickPicker');
  open.innerHTML='<span class="qDeck" aria-hidden="true"></span><span class="qLabel"><b>Quick 3</b><small>3 random holes</small></span><span class="qGo">'+arrow+'</span>';
  panel.innerHTML=`
    <header><div class="qOverline">3 courses · Solo or with friends</div>
    <h2 id="qTitle">Quick 3</h2><div id="qFacts"></div>
    <button type="button" id="qClose" aria-label="Close Quick 3"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
    <ol id="qLineup" aria-live="polite" aria-atomic="true"></ol>
    <footer><button type="button" id="qShuffle">${shuffleIcon} Shuffle</button>
    <button type="button" id="qPlay">Play solo</button>
    <button type="button" id="qFriends">With friends ${arrow}</button></footer>`;
  const get=id=>panel.querySelector('#'+id);
  let lineup;
  function deal(){
    lineup=dealThree(pool,recent,shown);
    shown=shown.concat(lineup.map(h=>h.key)).slice(-6);
    open.querySelector('.qDeck').innerHTML=lineup.map(h=>`<i style="background:${h.thumb}"></i>`).join('');
    get('qFacts').textContent='Par '+lineup.reduce((s,h)=>s+h.par,0)+'  ·  '+lineup.reduce((s,h)=>s+h.len,0)+' yd';
    get('qLineup').innerHTML=lineup.map((h,i)=>`
      <li style="--slot:${i}">
        <div class="qArt"><i aria-hidden="true" style="background:${h.art}"></i>
          <b class="qIndex">0${i+1}</b>${h.extra?'<b class="qWild">NEW</b>':''}</div>
        <div class="qText"><div>${h.location}</div><h3>${h.name}</h3>
          <small>${h.extra?'Bonus':'Hole '+(h.index+1)} · Par ${h.par} · ${h.len} yd</small>
          ${h.tip?`<p>${h.tip}</p>`:''}</div>
      </li>`).join('');
  }
  function show(){
    click();
    panel.showModal();
  }
  open.onclick=()=>show();
  get('qClose').onclick=()=>panel.close();
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
  };
  get('qShuffle').onclick=()=>{click();deal()};
  get('qPlay').onclick=()=>{
    if(start(lineup)){remember(lineup);panel.close();deal()}
  };
  deal();
  get('qFriends').onclick=()=>{click();panel.close();group()};
  return {show,pool,current:()=>lineup,deal,played(holes){remember(holes);deal()}};

}

export function quickCard(el,mix,scores,relative){
  const total=scores.reduce((sum,n)=>sum+n,0);
  const par=mix.holes.slice(0,scores.length).reduce((sum,h)=>sum+h.par,0);
  const done=scores.length===mix.holes.length;
  el.innerHTML=`<div class="qTotal"><b>${mix.match?'Quick Match':'Quick 3'} · ${done?'Final':scores.length+' of '+mix.holes.length}</b><strong>${total} strokes · ${relative(total-par)}</strong></div>`+
    mix.holes.map((h,i)=>`
      <div class="qScoreRow${i===mix.index?' qCurrent':''}">
        <i aria-hidden="true" style="background:${h.art}"></i>
        <div><b>${h.name}</b><small>${h.location} · Par ${h.par}</small></div>
        <strong>${scores[i]??(i===mix.index+1?'Up next':'–')}</strong>
      </div>`).join('');
}
