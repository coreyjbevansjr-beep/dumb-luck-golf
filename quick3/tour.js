export const ranks=[
 ['Rookie',0,'#d79562'],['Club',250,'#b7cee1'],['Contender',750,'#ffd069'],
 ['Pro',1500,'#8addb3'],['Champion',3000,'#aab8ff'],['Legend',5000,'#ffab72']
];
export function tier(xp){return ranks.filter(r=>r[1]<=xp).length-1}
export function stakes(n){return [n*25,-n*15]}
export function finish(xp,n,outcome){return Math.max(0,xp+(outcome===0?0:stakes(n)[outcome>0?0:1]))}
const numeral=['I','II','III','IV','V','VI'];
export function tour(ui,go,exit,xp=0){
 let total=3,mode='pick';
 ui.innerHTML=`
 <div class="qmBanner"><div class="qmLabel">Dumb Luck Golf &nbsp;/&nbsp; <span id="qmScope"></span></div>
 <button type="button" id="qmClose" aria-label="Close match setup">×</button>
 <h2>Quick Match</h2><div class="qmIntro">Head-to-head stroke play</div></div>
 <div class="qmBody">
 <section class="qmRank">
 <svg aria-hidden="true" viewBox="0 0 80 86"><path d="M40 2 73 14V48Q72 66 40 84Q8 66 7 48V14Z" fill="currentColor"/>
 <path d="M40 7 68 17V48Q66 64 40 78Q14 64 12 48V17Z" fill="#0a332d" stroke="#463322" stroke-width="1.5"/>
 <path d="M40 12 63 20V48Q61 60 40 73Q19 60 17 48V20Z" stroke="currentColor" stroke-width="1.5" fill="none"/>
 <path d="M30 23c-9 20 6 29 10 29s19-9 10-29M26 24l8-2m12 0 8 2" fill="none" stroke-linecap="round" stroke-width="5" stroke="currentColor"/>
 <path d="m42 24 1 8 6 4-7 1-4 9-1-9-6-3 7-2Z" fill="currentColor"/>
 <text x="40" y="65" fill="currentColor" font-family="Georgia" font-weight="bold" font-size="13" text-anchor="middle"></text></svg>
 <div><div class="qmSpread"><strong id="qmTitle"></strong><b id="qmXP"></b></div>
 <div class="qmBar"><i></i></div><span id="qmGoal"></span></div>
 </section>
 <div id="qmSetup">
 <div class="qmSpread"><div class="qmLabel">Holes</div><button id="qmRankLink">Explore ranks ↗</button></div>
 <div id="qmSizes" role="group" aria-label="Match length"></div>
 <div id="qmRoute"></div>
 <div id="qmStakes"></div>
 <div id="qmMode">
 <label class="qmLabel" for="qmName">Your display name</label>
 <input id="qmName" maxlength="14" placeholder="Golfer" autocomplete="off" spellcheck="false">
 <button class="qmPrimary" id="qmFind">Find a match <span>→</span></button>
 <p>We search for another player for 30 seconds. If the queue is empty, a computer golfer fills the spot. Both count toward Rank XP. Each hole caps at par +5. Ties go to a one-shot playoff.</p>
 </div>
 <div id="qmRanks" hidden>
 <div id="qmSteps"></div>
 <button class="qmPrimary" id="qmBack">Back to match setup</button>
 <p>Rank starts at 0 XP. Losses can drop you a tier. Unresolved ties are worth zero. Classic XP and gear stay separate.</p>
 </div></div>
 <div id="qmPending" hidden><div id="qmTime"></div><h3 role="status"></h3><p></p>
 <button id="qmStop">Cancel search</button></div>
 </div>`;
 const get=k=>ui.querySelector('#qm'+k);
 const sizes=[1,3,9,18],labels=['One par 3 · Lowest score wins','Quick 3 · Three different courses','Nine consecutive holes · One course','Full round · One course'];
 const rank=v=>{
  const i=tier(v),[name,base,color]=ranks[i],next=ranks[i+1];
  get('Title').textContent=name;get('XP').textContent=v.toLocaleString()+' XP';
  ui.querySelector('svg').style.color=color;ui.querySelector('svg text').textContent=numeral[i];
  get('Goal').textContent=next?(next[1]-v).toLocaleString()+' XP to '+next[0]:'Top tier reached';
  ui.querySelector('.qmBar i').style.width=(next?100*(v-base)/(next[1]-base):100)+'%';
  get('Steps').replaceChildren(...ranks.map(([label,n,c],idx)=>{
   const el=document.createElement('div');el.classList.toggle('rankNow',idx===i);
   el.innerHTML='<i style="color:'+c+'">'+numeral[idx]+'</i> '+label+'<span>'+n.toLocaleString()+' XP</span>';
   return el;
  }));
 };
 const pick=n=>{
  total=n;
  for(const b of get('Sizes').children)b.setAttribute('aria-pressed',String(+b.textContent===n));
  get('Route').textContent=labels[sizes.indexOf(n)];
  const [win,loss]=stakes(n);
  get('Stakes').innerHTML='<span>WIN <b>+'+win+' XP</b></span><span>LOSS <b>−'+(-loss)+' XP</b></span>';
 };
 for(const n of sizes){
  const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-label',n+(n>1?' holes':' hole'));b.onclick=()=>pick(n);get('Sizes').append(b)
 }
 function set(modeName){
  mode=modeName;get('Setup').hidden=mode==='wait';get('Pending').hidden=mode!=='wait';
  get('Mode').hidden=mode!=='pick';get('Ranks').hidden=mode!=='rank';
  get('RankLink').hidden=mode==='rank';get('Close').hidden=mode==='wait';
  get('Stop').disabled=false;rank(xp);ui.scrollTop=0;
 }
 get('RankLink').onclick=()=>set('rank');
 get('Back').onclick=()=>set('pick');
 get('Find').onclick=()=>{if(mode==='pick')go(total,get('Name').value)};
 get('Close').onclick=()=>exit(false);get('Stop').onclick=()=>exit(true);
 pick(total);set('pick');
 function update({xp:amount,label}){xp=amount;rank(xp);get('Scope').textContent=label}
 return {update,open(name,state){update(state);get('Name').value=name;set('pick');if(!ui.open)ui.showModal()},
  reset(){set('pick')},
  wait(s,pairing,joining=false){
   if(mode!=='wait')set('wait');
   const time=joining?'✓':String(s).padStart(2,'0');
   if(get('Time').textContent===time&&get('Time').dataset.link===String(pairing))return;
   get('Time').textContent=time;get('Time').dataset.link=String(pairing);
   get('Pending').querySelector('h3').textContent=joining?'Preparing the tee…':pairing?'Connecting…':'Finding a golfer…';
   get('Pending').querySelector('p').textContent=total+(total===1?' hole':' holes')+'   ·   +'+stakes(total)[0]+' XP for a win';
   get('Stop').disabled=joining;
  }};
}
