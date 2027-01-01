// IDs are stable across game, test page, local locker and crew packets.
export const items=[
 ['script_rally','DLG Rally','head','exclusive','#9c331f','#fff3c5'],
 ['script_laurel','DLG Laurel','head','exclusive','#073f34','#ffcf4e'],
 ['script_onyx','DLG Onyx','head','exclusive','#202126','#ff7627'],
 ['script_pine','DLG Pine','head','exclusive','#103f33','#fff1d3'],
 ['script_bone','DLG Bone','head','exclusive','#efe5cf','#174639'],
 ['script_wine','DLG Merlot','head','exclusive','#702439','#ffdfad'],
 ['script_ice','DLG Ice','head','exclusive','#b8d7ea','#152d4d'],
 ['script_navy','DLG Midnight','head','exclusive','#172640','#ff8336'],
 ['saddle_86','Saddle 86','feet','exclusive','#fff8e7','#271f21'],
 ['range_run','Range Runner','feet','exclusive','#d2d9dd','#152742'],
 ['moss_moc','Moss Moc','feet','exclusive','#586147','#cc955e'],
 // Preserve the existing torso key in lockers and network packets.
 ['field_zip','LUCKY BREAK','torso','exclusive','#701d32','#fff1d3'],
 ['bird_polo','BIRDIE POLO','torso','exclusive','#efe1b5','#1f5a41'],
 ['cypress_polo','CYPRESS POLO','torso','exclusive','#232328','#eeebdd'],
 ['field_visor','FIELD VISOR','head','exclusive','#edddaf','#ebddae'],
 ['tour_low','TOUR LOWS','feet','exclusive','#faf8f1','#cfcbc3'],
 ['carbon_low','TWO TONE LOWS','feet','exclusive','#f9f8f6','#222328'],
 ['varsity_tee','LUCKY 18 JERSEY','torso','exclusive','#133c34','#f6d08b'],
 ['night_tee','NIGHT SHIFT TEE','torso','exclusive','#242433','#e47748'],
 ['bone_tee','CLUB SCRIPT TEE','torso','exclusive','#ebddc2','#215244'],
 ['canvas_bucket','SANDSTONE BUCKET','head','exclusive','#dcc7a1','#1c473d'],
 ['ink_bucket','INK BUCKET','head','exclusive','#262635','#e9c194'],
 ['pine_bucket','PINE BUCKET','head','exclusive','#143d34','#f7d482'],
 ['block_90','SMOKE 96','face','exclusive','#191a21','#517971'],
 ['ice_90','ICE WRAP','face','exclusive','#f2e7cb','#335280'],
 ['amber_90','AMBER 92','face','exclusive','#532817','#e7823f'],
 ['gum_low','PINE COURTS','feet','exclusive','#e9e5d6','#134838'],
 ['ink_low','ASPHALT LOWS','feet','exclusive','#242632','#e7a265'],
 ['bone_low','BONE RUNNERS','feet','exclusive','#f1e9db','#a59483'],
 ['break_cap','BREAK CAP','head','exclusive','#f6ebd4','#701d32'],
 ['break_low','CHERRY LOWS','feet','exclusive','#faf0de','#701d32']
];
export const cuts={
 field_zip:{topFit:2,pantFit:2},bird_polo:{topFit:0,pantFit:2},cypress_polo:{topFit:1,pantFit:1},
 varsity_tee:{topFit:2,pantFit:2},night_tee:{topFit:2,pantFit:1},bone_tee:{topFit:1,pantFit:2}
};
export const looks=[
 ['Lucky Break','field_zip','break_cap',null,12,0],
 ['Birdie','bird_polo','field_visor',null,11,0],
 ['Cypress','cypress_polo','camo_hat',null,12,0],
 ['Varsity','varsity_tee','camo_hat','block_90',2,0],
 ['Night Shift','night_tee','ink_bucket','ice_90',4,1],
 ['Clubhouse 92','bone_tee','pine_bucket','amber_90',0,0]
];
export const trim={'Lucky Break':['break_low'],Birdie:['tour_low'],Cypress:['carbon_low'],'Varsity':['gum_low'],'Night Shift':['ink_low'],'Clubhouse 92':['bone_low']};
export const tees=Object.fromEntries(items.filter(r=>r[0].endsWith('_tee')).map(([id,,,,body,cuff])=>[id,{body,cuff,collar:body,sleeve:body,custom:true,tee:true}]));
const script=()=>new Path2D(document.querySelector('#dlgScript path').getAttribute('d'));
export function shirtPrint(id,kit,back,art,crest){
 return art(448,576,(x,path,spot)=>{
  const varsity=id==='varsity_tee',bone=id==='bone_tee',cream=kit.ink||'#fdf0d0';
  const ink=kit.cuff;
  x.fillStyle=kit.body;x.fillRect(0,0,448,576);
  if(back){x.translate(448,0);x.scale(-1,1)}
  const type=(t,y,h,color,max=302)=>{
   x.textAlign='center';x.font='1000 '+h+'px Arial, sans-serif';x.fillStyle=color;x.fillText(t,224,y,max);
  };
  function mark(u,v,w,c){
   x.save();x.translate(u,v);x.scale(w/624,w/624);x.fillStyle=c;x.fill(script());x.restore();
  }
  if(varsity){
   type(back?'LUCKY':'DUMB LUCK',161,back?42:39,cream,272);
   x.lineJoin='round';x.lineWidth=13;
   for(const d of ['M143 213 L179 186 H204 V382 H160 V240 L143 250Z','M240 186H306L327 207V256L304 278L327 296V361L305 382H240L216 361V296L238 278L216 256V207ZM258 222V261H285V222ZM258 298V346H285V298Z']){
    path(cream,d,kit.body,15);path(kit.body,d,ink,8);path(cream,d,kit.body,4);
   }
   type('G  O  L  F',425,20,ink);
   for(const side of [-1,1]){x.fillStyle=ink;x.fillRect(224+side*86-26,416,52,3)}
  }else if(back){
   if(bone){
    crest(x,224,147,.076,ink);mark(74,190,302,ink);
    type('G  O  L  F    C  L  U  B',440,16,ink);
   }else{
    // A sunset behind a striped fairway on the back print.
    x.save();x.beginPath();x.arc(224,269,135,0,Math.PI*2);x.clip();
    const sunset=x.createLinearGradient(0,137,0,351);
    sunset.addColorStop(0,'#fcd790');sunset.addColorStop(.6,'#f27147');sunset.addColorStop(1,'#c15172');
    x.fillStyle=sunset;x.fillRect(80,130,288,290);spot(227,248,50,cream);
    path('#332937','M74 249L134 215L196 267L262 244L325 206L372 227V430H74Z');
    path('#7bb3a6','M60 251Q225 310 378 248V432H60Z');
    path('#24363a','M100 406Q106 353 218 316Q266 295 205 284Q345 301 256 334Q189 356 191 420Z');
    for(let y=272;y<406;y+=17){x.fillStyle=kit.body;x.fillRect(80,y,297,2.8)}
    path(cream,'M224 304V205L280 221L228 237V304Z');x.restore();
    type('NIGHT SHIFT',145,35,cream,267);type('D U M B   L U C K   G O L F',450,17,cream);
   }
  }else if(bone){
   mark(95,167,258,ink);type('G   O   L   F',372,17,ink);
  }else{
   crest(x,139,184,.095,ink);
   x.save();x.translate(-85,0);type('D L G',230,14,cream);x.restore();
  }
  x.setLineDash([3,2]);path(null,'M1 553H447 M1 558H447 M18 60 Q64 159 24 299 M430 60 Q384 159 424 299','#fff8ea4a',1.6);
  if(!back){x.fillStyle=bone?'#20493d':cream;x.fillRect(80,517,43,21);crest(x,101,527,.027,kit.body)}
  for(let i=0;i<576;i+=3){x.fillStyle=i%2?'#ffffff06':'#00000008';x.fillRect(0,i,448,1)}
 });
}

// Keep the cloth design attached to each knee and cuff as the rig flexes.
// Texture wraps from inseam to inseam. The sides share a mirrored pattern.
export function twill(art,baggy,dress,track=false,draped=false){
 return art(dress?768:384,640,(x,path,spot)=>{
  x.fillStyle='#faf8f2';x.fillRect(0,0,384,640);
  for(let j=-640;j<384;j+=5)path(null,'M'+j+' 0l640 640','#0000000a',1.6);
  path(null,'M192 0 V640','#0000003d',3);
  if(!draped)path(null,'M58 600 H325 M58 605 H325','#0000004d',5);
  x.setLineDash([4,3]);path(null,'M188 0V640M196 0V640'+(draped?'M0 635H384':'M0 598H384M0 604H384'),'#ffffffc0',2);x.setLineDash([]);
  path(null,'M184 178L118 84 M257 109H345V180L302 193L257 180Z','#12121248',4);
  x.setLineDash([4,2]);path(null,'M181 178L115 85 M261 116H341V177L302 188L261 177Z','#ffffffe5',2);x.setLineDash([]);
  if(track){
   // Double satin stripe follows the outside of the leg in the UV map.
   path(null,'M192 77V640','#13172196',37);
   path(null,'M186 77V640 M198 77V640','#fff',7);
   path(null,'M124 114L175 211','#33374499',9);
   path(null,'M124 114L175 211','#fafafa',3);
  }
  if(dress){
   // Twin front pleats taper away down the thigh. Outside calf script.
   for(const i of [79,105]){
    path('#00000023','M'+i+' 0l6 169 6 -169Z');
    path('#ffffff6c','M'+(i+13)+' 0l-1 139 7 -139Z');
   }
   path(null,'M0 630H384','#00000024',3);
   // The pocket and pleats mirror, but the lettering must read forward
   // from both sides. Pack both legs onto a single material.
   x.drawImage(x.canvas,0,0,384,640,384,0,384,640);
   for(let i=0;i<2;i++){
    x.save();x.translate(197+i*384,527);x.scale(i?-1:1,1);
    x.rotate(-Math.PI/2);x.scale(.161,.142);x.translate(-312,-195);
    x.fillStyle='#2b2822';x.fill(script());x.restore();
   }
  }else if(baggy){
   path('#00000047','M128 211H255L258 323L242 338H142L127 324Z');
   path('#edeae4','M131 210H252L249 317L237 330H145L132 319Z');
   path('#d3d1cc','M176 232H208L205 329H180Z');
   path('#fbfaf4','M181 232H203V329H181Z');
   path('#00000047','M126 216H255V244L191 257L126 243Z');
   path('#f6f4ef','M125 206H256V235L191 249L125 235Z');
   x.setLineDash([4,2]);path(null,'M130 210H250V232L191 244L130 232Z M138 242V316L148 324H235L244 315V241','#99958c',1.8);
   for(const u of [146,233])spot(u,225,4,'#62605c');
  }
 });
}

export function shoes(art,a,b,wing,id){
 return art(448,176,(x,path,spot)=>{
  x.fillStyle=a;x.fillRect(0,0,448,176);
  if(id==='tour_low'||id==='carbon_low'){
   const dark=id==='carbon_low';
   path('#eeece5','M0 27H116L145 147L192 163H0Z');
   path(b,'M0 0H128L139 54L102 60L78 35H0ZM44 157L119 67L176 53L117 137L142 157Z');
   path(dark?'#37373b':'#dddcd6','M154 144L220 41L240 44L208 138ZM218 141L267 47L278 62L264 139Z');
   path(null,'M0 55H78L95 73L66 115M316 152Q320 90 449 123M0 149H448','#b8b9b7',3);
   x.setLineDash([3,3]);path(null,'M0 49H87L102 71L67 127M322 154Q325 98 449 131M0 145H448','#8e9296',1.6);
   for(let i=0;i<9;i++)for(let j=0;j<3;j++)spot(344+i*12,68+j*13+i*1.5,2.3,'#acaaa6');
   return;
  }
  path('#00000020','M0 14H104L177 112L304 31L340 64L290 152H0Z');
  path(b,'M0 0H104L117 53L96 92L140 151H0Z');
  path(a,'M0 58H84L89 83H0Z');
  path(b,'M75 146L155 99L278 47L292 66L203 130L159 151H109Z');
  path('#00000042','M205 145L302 67L328 98L299 151Z');
  path(b,'M257 151L331 85Q351 118 448 107V157Z');
  path('#ffffff90','M114 137L242 76L199 104L143 136Z');
  path('#12171b','M0 159H448V176H0Z');
  x.setLineDash([4,3]);path(null,'M0 150H448M0 145H448M0 64H76L80 78H0 M278 137L330 94Q380 123 448 114', '#fff9e6c4',2);
  for(let j=0;j<7;j++)spot(195+j*16,24+j*6,4,'#1b2027');
  for(let j=0;j<(wing?18:8);j++)spot(363+j*6,93-j%2*8,2.3,'#25232177');
 });
}

// Dimensions in head space. Shape each model around the same nose and
// ear anchors. All parts use vertex colours so they batch with the head.
// The locker icon and mesh share the same lens outline. Coordinates are
// millimetres from the bridge, horizontal and vertical radii, edge width,
// cheek wrap, upsweep, and the taper at the bottom near the nose.
const frameCuts={
 dlg_shades:      [59,48,27,.94,3.35,2.45,3.8,.081],
 block_90:        [60,50,27,.80,4.30,2.65,3.4,.090],
 amber_90:        [59,48,26,1.04,4.00,2.50,4.6,.018],
 ice_90:          [60,51,24,1.12,3.00,3.13,6.8,.042],
 clubhouse_shades:[60,51,25,.99,3.20,3.18,7.2,.112],
 tour_shades:     [59,49,25,1.07,2.95,3.00,5.7,.035],
 streak_shades:   [60,52,22,1.16,2.80,3.12,6.3,.070],
 icon_shades:     [59,47,32,.97,2.45,2.07,3.5,.109],
 copper_shades:   [56,41,38,1,  2.55,1.97, .7,.018],
 tide_shades:     [57,44,32,.98,3.20,2.19,2.5,.064],
 ski_shades:      [0,116,36,.86,4.4, 3.16,3.9,.064],
 race_shades:     [0,114,30,.94,3.3, 3.36,7.1,.087]
};
function frameShape(id){
 const [center,width,height,power,edge,arc,sweep,taper]=frameCuts[id]||frameCuts.dlg_shades;
 const w=width*.001,h=height*.001,cx=center*.001,shield=!cx,bevel=edge*.001;
 const pow=x=>Math.sign(x)*Math.abs(x)**power;
 function contour(u,v){
  const bottom=Math.max(0,-v);
  const span=u*(1-taper*bottom);
  const z=cx+w*(span+(!shield?.052*bottom*(1-u*u):0));
  const notch=shield?.022*Math.exp(-((z/.023)**2))*bottom:0;
  const lift=sweep*.001*(shield?u*u:u);
  // A subtly flatter brow, fuller lower arc and a swept outer corner.
  const y=h*v*(v>0?1-.09*v*(1-u*u):1)+lift+notch-.001;
  return [z,y];
 }
 return {cx,w,h,power,bevel,arc,pow,shield,contour};
}
export function frameIcon(id,rim,tint){
 const {pow,shield,contour}=frameShape(id);
 let art=shield?'':'<path d="M19 23 Q24 19 29 23" stroke="'+rim+'" stroke-width="2.2" fill="none"/>';
 for(const side of shield?[1]:[-1,1]){
  let d='';
  for(let i=0;i<56;i++){
   const a=i*Math.PI/28,[z,y]=contour(pow(Math.cos(a)),pow(Math.sin(a)));
   d+=(i?'L':'M')+(24+side*188*z).toFixed(2)+' '+(24-222*y).toFixed(2);
  }
  art+='<path d="'+d+'Z" stroke="'+rim+'" fill="'+tint+'" stroke-width="2.2"/>';
  const x=shield?12:24+side*11;
  art+='<path d="M'+(x-4)+' 23q2 -2 5 -2" stroke="#fff" stroke-opacity=".78" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
 }
 return art;
}
export function frames(id,parent,{THREE,mesh,egg},rim,glass){
 const {cx,w,h,power,bevel,arc,pow,shield,contour}=frameShape(id);
 const round=id==='copper_shades'||id==='tide_shades';
 const amber=id==='amber_90',chunky=amber||id==='block_90';
 const gold=chunky||round||id==='dlg_shades'||id==='icon_shades';
 const frame=new THREE.Color(rim),lens=new THREE.Color(glass);
 const metal=gold?0xe5bd78:0xc5d5dc,edge=new THREE.Color(metal);
 const sky=new THREE.Color(id==='race_shades'?0xffb63b:amber?0xffdda2:0xc6e6ee);
 const depth=z=>.142-arc*z*z;
 function at(u,v,yoff,side){
  const [z,y]=contour(u,v);
  return [depth(z)+y*.075+yoff,y,z*side];
 }
 const move=(base,n)=>base.clone().multiplyScalar(n);
 
 const metalRim=id==='dlg_shades'||id==='icon_shades';
 // Roll a polished front lip into a darker inner rim and an opaque back.
 for(const side of shield?[1]:[-1,1]){
  const pts=[],colors=[],ix=[];
  function point(xyz,c){pts.push(...xyz);colors.push(c.r,c.g,c.b)}
  function quad(a,b,c,d){
   if(side>0)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d);
  }
  const base=shield?72:44;
  const rimProfile=[
   [0,-.003,.48],[0,.002,.8],[.23,.0036,1.22],[.74,.0036,1],[1,.001,1.18],
   [1,round?-.003:-.006,.71],[.86,round?-.004:-.007,.42],[0,-.005,.56],[0,-.003,.48]
  ];
  for(const [j,[r,d,k]] of rimProfile.entries()){
   for(let i=0;i<base;i++){
    const a=2*Math.PI*i/base;
    const u=pow(Math.cos(a))*(1-(1-r)*bevel/w),v=pow(Math.sin(a))*(1-(1-r)*bevel/h);
    const c=move(metalRim&&v>.5&&j===2?edge:frame,k);
    if(j===2||j===4)c.lerp(sky,(j===2?.033:.065)*Math.max(0,v));
    point(at(u,v,d,side),c);
    if(j){
     const l=j*base+i,n=j*base+(i+1)%base;
     quad(l-base,n-base,l,n);
    }
   }
  }
  // Sample the tint across horizontal strips. A continuous horizon and
  // a faint sky reflection avoid the radial spikes of a triangle fan.
  const cuts=[-1,-.88,-.68,-.36,-.12,.015,.06,.23,.44,.62,.77,.89,1];
  const cols=shield?36:16;
  for(const [j,v] of cuts.entries()){
   const span=Math.max(0,1-Math.abs(v)**(2/power))**(power/2);
   for(let i=0;i<=cols;i++){
    const u=span*(2*i/cols-1),k=pts.length/3;
    const y=v;
    const c=move(lens,(amber?.44:1)*(.18+.17*(1-v)+.37*(1-v*v)));
    if(v>.02)c.lerp(sky,(shield?.62:round?.17:.19)*(.5+.5*Math.sin(Math.PI*v)));
    const shine=Math.max(0,1-Math.abs(u*side-.47*y+.47)/.215);
    c.lerp(sky,shine*shine*Math.max(0,1-2.3*Math.abs(v-.47))*.45);
    point(at(u*(1-(bevel-.0014)/w),y*(1-(bevel-.0014)/h),.001-.003*v*v,side),c);
    if(i&&j)quad(k-cols-2,k-1,k-cols-1,k);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(ix);geo.computeVertexNormals();
  const obj=mesh(parent,0xffffff,geo);
  obj.userData.eyewear=true;obj.material.vertexColors=true;obj.material.flatShading=false;
 }
 if(!shield){
  const reach=cx-w+bevel*.65+w*.063;
  const path=new THREE.CatmullRomCurve3([-1,-.6,0,.6,1].map(t=>
   new THREE.Vector3(.143-.004*t*t,.011-.006*t*t,reach*t)));
  mesh(parent,rim,new THREE.TubeGeometry(path,10,round?.0021:chunky?.0037:.0029,8));
 }
 for(const s of [-1,1]){
  // Hinge, taper and hooked ear tip. The endpoint stays behind the
  // pinna on every build, including when the head turns in the cart.
  const [z0,y0]=contour(.961,.23),x0=depth(z0)-.002;
  const thick=round?.0031:chunky?.0058:.0046;
  const stations=[[x0+.001,y0,z0,.87],[x0-.009,y0,.123,1],
   [.077,.012,.126,1],[.042,.014,.126,.80],[.011,.016,.125,.52],
   [-.012,.016,.123,.49],[-.029,.009,.121,.54],[-.04,-.011,.119,.42],[-.043,-.014,.119,.18]];
  const xyz=[],idx=[];
  for(const [j,[x,y,z,r]] of stations.entries()){
   for(let i=0;i<8;i++){
    const a=Math.PI*(i+.5)/4;
    xyz.push(x,y+r*thick*1.08*Math.cos(a),(z+(round?.002:.004)*Math.sin(a))*s);
    if(j){
     const k=j*8+i,n=j*8+(i+1)%8;
     idx.push(k-8,k,n-8,k,n,n-8);
    }
   }
  }
  if(s<0)idx.reverse();
  const arm=new THREE.BufferGeometry();
  arm.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  arm.setIndex(idx);arm.computeVertexNormals();
  mesh(parent,rim,arm).material.flatShading=false;
  const pivot=round?.003:.004;
  egg(parent,metal,x0-.01,y0,.127*s,pivot,pivot,.0016);
  if(!round){
   egg(parent,metal,.075,.013,.130*s,.008,.00145,.0009);
   const pin=at(.943,.25,.0037,s);
   egg(parent,metal,...pin,.0017,.0019,.002);
  }else{
   egg(parent,0xceb393,.132,-.004,.014*s,.004,.009,.003);
  }
 }
}

// Paint thread and the recessed panel seams onto the product projections
// once per page. A party can wear the same hat without extra draw calls.
const capPanels=new WeakMap();
function snapbackPanel(img,sides){
 if(capPanels.has(img))return capPanels.get(img);
 const panel=document.createElement('canvas');
 panel.width=img.naturalWidth;panel.height=img.naturalHeight;
 const x=panel.getContext('2d');
 x.drawImage(img,0,0);
 function sew(d,weight=1.5){
  const line=new Path2D(d);
  x.save();x.lineCap='round';
  x.strokeStyle='rgba(24,14,8,.55)';x.lineWidth=weight+2;x.stroke(line);
  x.setLineDash([5,4]);x.strokeStyle='rgba(221,194,149,.72)';x.lineWidth=weight;x.stroke(line);x.restore();
 }
 if(sides){
  x.globalCompositeOperation='multiply';
  x.fillStyle='#967c69';x.fillRect(0,0,panel.width,panel.height);
  x.globalCompositeOperation='source-over';
  for(const u of [225,822,1413]){
   // The rear seam terminates at the arched snap opening.
   const y=u===822?94:226;
   for(const side of [-1,1])sew('M'+(u+side*2)+' 28 q'+(side*5)+' 48 '+(side*3)+' '+(y-28));
  }
  sew('M110 235 Q222 249 340 222 M1297 223 Q1402 244 1531 231');
 }else{
  // Preserve the photographed embroidery. Catch light on the upper
  // edge of the orange thread and leave the woodland print untouched.
  const patch=x.getImageData(182,45,353,259),p=patch.data,row=patch.width*4;
  const edge=new Uint8ClampedArray(p.length/4);
  for(let j=0;j<p.length;j+=4)edge[j/4]=Math.min(255,(p[j]-p[j+1]-34)*3);
  for(let j=row;j<p.length-row;j+=4){
   const a=edge[j/4]/255;
   if(!a)continue;
   const sheen=(edge[(j+row)/4]-edge[(j-row)/4])/255;
   p[j]+=a*(18+sheen*33);p[j+1]+=a*(10+sheen*35);p[j+2]+=a*(4+sheen*13);
  }
  x.putImageData(patch,182,45);
  for(const s of [-1,1]){
   sew('M'+(357+s*4)+' 16 l'+(s*2)+' 61');
   sew('M'+(357+s*151)+' 19 Q'+(357+s*235)+' 48 '+(357+s*236)+' 325');
  }
  sew('M116 316 Q357 349 598 316');
 }
 capPanels.set(img,panel);
 return panel;
}
let sources;
function camoPrint(art){
 // The original product photo provides lettering and bill. The three
 // other projections are from the side and rear frames of the shop spin.
 sources??=['./shop/camo-snapback-ig-720.webp?v=8102','./camo-angles.webp'].map(src=>{
  const img=new Image();img.src=src;return img;
 });
 const map=art(1656,864,x=>{x.fillStyle='#443e33';x.fillRect(0,0,1656,864)});
 sources.forEach((img,i)=>{
  const apply=()=>{
   // Match the sides from the brighter spin to the deep woodland tones of
   // the product shot. Retain the saturated orange of the embroidery.
   const x=map.image.getContext('2d');
   x.drawImage(snapbackPanel(img,i===1),0,i?528:0);
   map.needsUpdate=true;
  };
  if(img.naturalWidth)apply();else img.addEventListener('load',apply,{once:true});
 });
 return map;
}
// Fit inside the golfer's head transform so build, gaze and swing all
// share one seat. Extra volume belongs outside the band, at the nape.
export function seatHat(node,id,profile,hair,frames){
 const lift=frames?.009:0,full=hair===5?1:hair===4?.53:0;
 const room=full*.024-(hair===0?.018:0);
 const fit=(y,xScale,height,width)=>{
  node.position.set(-.012,y+.003*full,0);
  node.scale.set(xScale+room*.7,height,width+room);
 };
 if(id==='camo_hat'||scripts[id])fit(.059+lift,.956,.899,.889);
 else if(profile.visor)fit(.071+lift,.953,1,.888);
 else if(profile.cap)fit(.052+lift,.968,.931,.89);
 else if(id.endsWith('_bucket'))fit(.062+lift,.952,1,.887);
 else if('straw' in profile)fit(.042+lift,.923,.886,.861);
 else if(profile.knit)fit(.065+lift,.922,1,.843);
}

// The front is taller than the strap on a visor. Sweep the bottom edge
// down behind the ears, even when the bill is worn facing backwards.
export function cap(node,visor,reverse,map,pipe,brim,lip,rope,{THREE,mesh,egg}){
 const rows=visor?[[-.027,.15,.149,0,1],[.006,.15,.15,0,.855],[.036,.145,.145,-.001,.73]]:
  [[-.008,.15,.148,0,1],[.008,.152,.15,0,.914],[.054,.151,.147,-.001,.66],
   [.083,.143,.141,-.004,.50],[.107,.126,.126,-.008,.36],[.126,.098,.101,-.011,.24],
   [.137,.061,.064,-.013,.115],[.141,.014,.016,-.014,0]];
 const profile=([h,rx,rz,dx,q],a)=>{
  const c=Math.cos(a),s=Math.sin(a);
  const rise=(reverse?-1:1)*.013*c*q;
  const trim=visor?.033*(1-Math.max(0,c)**2)*(1-q)/.27:0;
  return [dx+rx*c*(1+.076*s*s),h+rise-trim,rz*s];
 };
 function surface(color,lines,segments,point,texture){
  const vertices=[],indices=[],uv=[];
  for(let j=0;j<lines;j++)for(let i=0;i<=segments;i++){
   const t=i/segments,k=vertices.length/3,a=(2*t-1)*Math.PI;
   vertices.push(...point(j,a,t));
   if(texture)uv.push(1-t,1-rows[j][4]);
   if(i&&j)indices.push(k-segments-2,k-1,k-segments-1,k-1,k,k-segments-1);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const panel=mesh(node,color,geo);
  panel.material.flatShading=false;
  if(texture){
   geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   panel.material.map=texture;
  }
 }
 surface(0xffffff,rows.length,48,(j,a)=>{
  const [x,y,z]=profile(rows[j],a);
  const seam=visor?1:1-.007*Math.cos(3*a)**24*Math.sin(j*Math.PI/8);
  return [x*seam,y,z*seam];
 },map);
 if(!visor)egg(node,pipe,-.014,.142,0,.017,.008,.017);
 // Rolled edges turn inward to meet the hairline. Keep the visor open.
 const hem=(row,sign)=>surface(pipe,4,48,(j,a)=>{
  if(sign<0)j=3-j;
  const [x,y,z]=profile(row,a),r=[.84,.994,1.006,1.006][j];
  return [r*x,y+sign*[-.002,-.003,-.001,.004][j],r*z];
 });
 hem(rows[0],1);
 if(visor)hem(rows.at(-1),-1);
 const under=new THREE.Color(brim).multiplyScalar(.48);
 // Stitch the bill into the same oval as the band. Arch it across the
 // eyes and roll the outside corners down without a kicked-up tip.
 function strip(from,to,color){
  surface(color,2,40,(j,a,t)=>{
   const [r,h]=j?from:to,u=2*t-1;
   const [x,y,z]=profile(rows[0],1.16*u);
   const side=Math.sin(u*Math.PI/2),span=Math.max(0,Math.cos(u*Math.PI/2))**.7;
   return [x*.96*(1-r)+(.061+.194*span)*r,
    y+.009+h-.005*side*side-r*(.023+.011*side*side)*span,
    z*.98*(1-r)+.139*side*r];
  });
 }
 strip([0,0],[.986,0],brim);strip([.986,0],[1,-.002],lip);
 strip([1,-.002],[1,-.006],brim);strip([1,-.006],[.987,-.009],under);
 strip([.987,-.009],[0,-.009],under);
 for(const u of [.74,.825,.91])strip([u,.0008],[u+.012,.0008],new THREE.Color(brim).multiplyScalar(1.62));
 if(rope!=null){
  const pts=[];
  for(let i=-14;i<=14;i++){
   const a=i*.091,[x,y,z]=profile(rows[1],a);
   pts.push(new THREE.Vector3(x*1.023,y+.007-.005*Math.cos(a),z*1.023));
  }
  mesh(node,rope,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.005,6),0,0,0);
 }
}

export function hat(id,node,d,{THREE,mesh,loft,box,egg,art,crest}){
 const solid=scripts[id],camo=id==='camo_hat'||!!solid,band=camo?'#24211f':d.a,thread=camo?'#625441':d.b;
 const map=solid?scriptPrint(art,d,solid):camo?camoPrint(art):art(1024,256,(x,path,spot)=>{
  x.fillStyle=d.a;x.fillRect(0,0,1024,256);
  for(let i=0;i<256;i+=3){x.fillStyle='#0000000b';x.fillRect(0,i,1024,1)}
  for(let i=0;i<1024;i+=256){
   x.setLineDash([4,3]);path(null,'M'+(i+128)+' 0V256m5 -256V256','#ffffff63',1.3);x.setLineDash([]);
   for(const u of [i+110,i+151]){spot(u,108,6,'#f2e1bbb0');spot(u,108,4,'#131410')}
  }
  path('#0000001f','M0 204H1024V250H0Z');
  x.setLineDash([4,2]);path(null,'M0 206H1024M0 242H1024M0 61H1024','#fff9e395',2);x.setLineDash([]);
  x.fillStyle=d.b;x.fillRect(462,101,100,91);x.fillStyle=d.a;x.fillRect(465,104,94,85);
  crest(x,512,147,.105,d.b);
 });
 // Structural panel seams, crown profile, and separate top and underside
 // of the bill. Angle zero points forward along the golfer's local X axis.
 function cloth(rows,n,point,color,tex){
  const vertices=[],uv=[],ix=[];
  for(let i=0;i<rows;i++)for(let j=0;j<=n;j++){
   const [x,y,z,u,v]=point(i,j/n),k=vertices.length/3;
   vertices.push(x,y,z);uv.push(u,1-v);
   if(i&&j)ix.push(k-n-2,k-1,k-n-1,k-1,k,k-n-1);
  }
  const geo=new THREE.BufferGeometry();geo.setIndex(ix);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const obj=mesh(node,color,geo);obj.material.side=THREE.DoubleSide;
  obj.material.flatShading=false;if(tex)obj.material.map=tex;
  if(camo&&tex){
   if(!solid)obj.material.color.setRGB(.86,.81,.75);
   obj.material.userData.playerFill='fabric';
  }
 }
 const crown=camo?[
  [-.016,.154,.148,1],[-.006,.155,.15,.956],[.033,.156,.15,.73],[.069,.154,.147,.50],
  [.097,.147,.138,.326],[.118,.13,.123,.186],[.133,.096,.094,.102],[.142,.056,.054,.043],[.146,.022,.022,.011],[.146,0,0,0]
 ]:[[-.01,.158,.153,1],[.017,.155,.15,.87],[.088,.142,.138,.36],[.105,.138,.134,.26],[.112,.135,.131,.225],[.114,.121,.118,.18],[.11,0,0,0]];
 const sectors=camo?4:1;
 for(let sector=0;sector<sectors;sector++){
  cloth(crown.length,camo?18:56,(i,t)=>{
   const [h,rx,rz,q]=crown[i],a=camo?(sector+t-.5)*Math.PI/2:(t-.5)*2*Math.PI;
   const c=Math.cos(a),s=Math.sin(a);
   const rear=camo&&sector===2;
   const radius=Math.max(0,1-(s/.465)**2);
   const arch=rear?.064*Math.sqrt(radius)*q**2:0;
   const x=rx*c-.009*(1-q)+(camo?.012:0)*Math.max(0,c)**2*Math.sin(q*Math.PI),z=rz*s;
   const y=h+arch+(camo?.015:.009)*c*q;
   if(!camo)return [x,y,z,1-t,q];
   const f=1-q;
   let u,v;
   if(!sector){u=357-343*s*(1-.29*f**5);v=13+q*(332-27*s*s)}
   else if(sector===1){u=225+171*c*(1-.43*f**4);v=528+25+q*(224-18*c)}
   else if(sector===3){u=1104+309-170*c*(1-.47*f**4);v=528+27+q*(209-8*c)}
   else{u=552+270+181*s*(1-.57*f**5);v=528+19+q*(207-134*Math.sqrt(radius)*q)}
   return [x,y,z,u/1656,v/864];
  },0xffffff,map);
 }
 if(camo){
  egg(node,solid?solid:0x37372a,-.009,.146,0,.014,.006,.014);
  // A turned edge follows the brow before dipping behind both ears.
  cloth(2,52,(i,t)=>{
   const a=(t-.5)*5.30;
   return [.154*Math.cos(a),-.014+.015*Math.cos(a)+.003*i,.148*Math.sin(a),0,0];
  },solid?solid:0x251d17);
  for(const side of [-1,1]){
   const hole=side*.141;
   egg(node,solid?d.a:0x735d43,.01,.085,hole,.009,.009,.002);
   egg(node,0x14120f,.01,.085,hole+side*.002,.005,.005,.002);
  }
  // Snap strip follows the back curve. Leave the opening clear for hair.
  for(let j=-3;j<=3;j++){
   const z=j*.02,x=-.157+z*z*3.4;
   box(node,0x17191e,x,-.017,z,.008,.023,.022).rotation.y=-z*6.5;
   egg(node,0x050609,x-.004,-.017,z,.002,.0035,.0035);
  }
  const bill=(r,t,h)=>{
   const s=Math.sin(t*Math.PI-Math.PI/2),k=Math.cos(t*Math.PI-Math.PI/2)**.68;
   const a=(t-.5)*2.32;
   const x=.15*Math.cos(a)*(1-r)+(.067+.192*k)*r;
   const z=.145*Math.sin(a)*(1-r)+.145*r*s;
   // Seat the bill under the crown and roll its bound edge down
   // towards the temples while keeping the middle nearly flat.
   const y=.003-.011*s*s-r*(.021+.016*s*s)*k+.003*Math.sin(Math.PI*r)*k+h;
   const u=357-(248+39*r)*s,v=357-25*s*s+(151-28*s*s)*r;
   return [x,y,z,u/1656,v/864];
  };
  cloth(8,36,(i,t)=>bill(i/7,t,0),0xffffff,map);
  cloth(4,36,(i,t)=>bill([1,1,.84,0][i],t,i?-.0065:0),solid?new THREE.Color(solid).multiplyScalar(.53):0x241e19);
  cloth(2,36,(i,t)=>bill(.977+.022*i,t,.00045),solid?solid:0x574538);
 }else{
  const brim=(r,t,h)=>{
   const a=t*Math.PI*2,edge=Math.cos(a)*.009+Math.sin(3*a+.3)*.005;
   return [(.154+.071*r)*Math.cos(a),-.003+.009*Math.cos(a)+r*(edge-.036)+h,(.15+.065*r)*Math.sin(a),0,0];
  };
  cloth(5,56,(i,t)=>brim([0,.85,1,1,0][i],t,i>2?-.007:0),band);
  for(let j=1;j<=5;j++)cloth(2,56,(i,t)=>brim(.163*j+i*.018,t,.0009),new THREE.Color(band).multiplyScalar(1.32));
  cloth(2,56,(i,t)=>brim(1.003,t,-.0006-i*.006),thread);
 }
}

// Lucky Break. The curved side panels meet at the seams. The flight
// path and the oversized club crest are printed on the back only.
function luckyBreak(x,path,spot,crest,back,sleeve){
 const cream='#ffefd2',gold='#ffbb50',stripe='#ff674a',ink='#421526';
 if(sleeve){
  path(cream,'M0 41Q144 8 288 41T576 41V86Q432 53 288 86T0 86Z');
  path(null,'M0 99Q144 132 288 99T576 99',stripe,8);
  x.fillStyle=ink;x.fillRect(0,212,576,40);
  x.fillStyle=gold;x.fillRect(0,212,576,4);
  return;
 }
 for(const side of [0,1]){
  x.save();
  if(side){x.translate(576,0);x.scale(-1,1)}
  path(ink,'M0 24Q128 152 54 412Q27 519 137 672H0Z');
  path(cream,'M0 43Q112 183 38 416Q13 540 106 672H0Z');
  path(null,'M0 16Q146 150 70 414Q44 503 146 675',stripe,7);
  x.restore();
 }
 if(back){
  x.save();x.translate(285,309);x.rotate(.34);
  crest(x,0,8,.512,ink);crest(x,0,0,.512,cream);
  x.restore();
  path(stripe,'M109 461Q185 354 400 125L427 143Q249 285 109 461Z');
  path(gold,'M163 453L430 150L432 171Z');
  path(cream,'M114 417L392 119L405 127Z');
  spot(414,138,45,ink);spot(414,138,39,cream);
  for(const [u,v] of [[-19,11],[-11,23],[-7,7],[4,17],[7,28],[17,13],[21,1]])spot(414+u,138+v,4,'#d3b496');
  path(gold,'M449 60Q449 95 481 100Q449 100 440 128Q440 100 410 96Q440 95 449 60Z');
  x.fillStyle=cream;x.textAlign='center';x.font='italic 900 36px Arial';
  x.fillText('LUCKY BREAK',288,524,304);
 }else{
  x.save();x.translate(124,164);x.scale(.53,.53);
  const word=script();
  x.fillStyle=ink;x.translate(5,12);x.fill(word);
  x.fillStyle=cream;x.translate(-5,-12);x.fill(word);x.restore();
  x.fillStyle=gold;x.textAlign='center';x.font='900 24px Arial';x.fillText('G   O   L   F',288,429);
  path(null,'M174 421H218M358 421H402',gold,3);
  x.fillStyle=ink;x.fillRect(338,566,87,40);
  crest(x,358,586,.045,gold);x.fillStyle=cream;x.font='italic 900 18px Arial';x.fillText('DLG',397,593);
 }
}
// A staggered repeat. The flecks and the folded half of each leaf are
// painted into the map once, with no extra geometry per player or frame.
function cloverPrint(ctx,path,spot,w,h,sleeve){
 const cols=sleeve?6:5,rows=sleeve?2:6;
 const colors=['#174b39','#407654','#315f42','#215741','#67874e'];
 const leaf='M0 0C-4 -3 -20 -14 -18 -24C-16 -34 -5 -35 0 -28C6 -36 17 -33 18 -24C19 -14 5 -3 0 0Z';
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const j=r*cols+c;
  const x=(c+(r%2?.92:.42)+.049*Math.sin(j*17))*w/cols;
  const y=(r+.54+.067*Math.cos(j*8))*h/rows;
  const scale=(sleeve?.89:.90)*(.97+.115*Math.sin(7*j));
  // Leave the placket clear.
  if(!sleeve&&r<2&&Math.abs(x-w/2)<45)continue;
  for(let copy=0;copy<=(x>w-43?1:0);copy++){
   ctx.save();ctx.translate(x-w*copy,y);
   ctx.rotate(.64*Math.cos(j*5.75)-.21);ctx.scale(scale,scale);
   const ink=colors[(3*j+r)%colors.length];
   path(null,'M0 0Q-5 24 -23 32',ink,3.7);
   ctx.rotate(.77);
   for(let k=0;k<4;k++){
    path(ink,leaf);
    path('#f8ebb436','M0 -3Q-9 -11 -14 -20Q-17 -30 -6 -30L0 -26Z');
    path(null,'M0 -2L0 -20','#12382677',1.55);
    ctx.rotate(Math.PI/2);
   }
   spot(0,0,2.8,'#dfb353');
   ctx.restore();
  }
  if(!sleeve&&j%3===0){
   ctx.save();ctx.translate(x+54,y+33);
   path('#bb8739','M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11Z');
   ctx.restore();
  }
 }
}
export const tailoring={
 field_zip:{body:'#701d32',sleeve:'#701d32',collar:'#421526',cuff:'#ffbb50',print:'break',tee:true,custom:true},
 bird_polo:{body:'#efe1b5',sleeve:'#efe1b5',collar:'#f1e3b9',cuff:'#1b533e',print:'clover',custom:true},
 cypress_polo:{body:'#232328',sleeve:'#222227',collar:'#1c1b20',cuff:'#353539',custom:true}
};
export function fieldCloth(kit,art,crest,back,sleeve=false){
 const w=576,h=sleeve?252:672;
 return art(w,h,(x,path,spot)=>{
  x.fillStyle=sleeve?kit.sleeve:kit.body;x.fillRect(0,0,w,h);
  if(back){x.translate(w,0);x.scale(-1,1)}
  if(kit.print==='break')luckyBreak(x,path,spot,crest,back,sleeve);
  if(kit.print==='clover')cloverPrint(x,path,spot,w,h,sleeve);
  if(!kit.print&&!back){
   for(let i=0;i<14;i++){
    x.fillStyle=i%4===0?'#656568':'#39393e';x.fillRect(0,115+i*28,w,i%4===0?3:2);
   }
  }
  if(!sleeve&&!kit.print){
   const ink=kit.ink||'#efe7d8';
   if(!back){
    x.save();x.translate(89,121);x.scale(.169,.169);x.fillStyle=ink;x.fill(script());x.restore();
   }else crest(x,w/2,89,.034,ink);
  }
  for(let y=0;y<h;y+=4){x.fillStyle='#21212108';x.fillRect(0,y,w,1)}
  x.setLineDash([3,4]);path(null,'M0 '+(h-22)+'h'+w+'M0 '+(h-17)+'h'+w,'#fffcf1a0',1.7);
 });
}


// Keep the original color array stable in crew packets. Fit and cut are
// independent after importing the original color/fit-driven pant styles.
export const pants=['Chino','Cargo','Pleated','Track'];
export const hems=['Standard','Over shoe'];
export function details(look){
 const type=look?.pantStyle;
 const inherited=[11,12].includes(look?.pants)?2:look?.pantFit===2?1:0;
 return {
  pantStyle:Number.isInteger(type)&&type>=0&&type<pants.length?type:inherited,
  hem:look?.hem===1?1:0,
  dyed:look?.dyed===true
 };
}
export function shirtKit(kit,color){
 if(!kit||!color)return kit;
 const shade=(amount)=>{
  const n=parseInt(color.slice(1),16);
  return '#'+[16,8,0].map(shift=>Math.min(255,Math.round(((n>>shift)&255)*amount)).toString(16).padStart(2,'0')).join('');
 };
 const ink=parseInt(color.slice(1,3),16)*.25+parseInt(color.slice(3,5),16)*.65+parseInt(color.slice(5),16)*.1>164?'#182c31':'#fff5df';
 const copy={...kit,body:color,sleeve:kit.sleeve===kit.body?color:shade(.90),dyed:true,ink};
 if(kit.collar===kit.body)copy.collar=shade(.78);
 if(kit.tee)copy.cuff=ink;
 if(kit.paint)copy.paint=(f,...rest)=>kit.paint((x,y,w,h,c)=>{
  if(c===kit.body)c=color;
  else if(c===kit.sleeve)c=copy.sleeve;
  else if(c===kit.collar)c=copy.collar;
  else if(w===16&&h===3&&kit.body==='#b94335')c=shade(1.5-.035*y);
  else if(c==='#fff3d3'||c==='#efe6c6')c=ink;
  f(x,y,w,h,c);
 },...rest);
 return copy;
}



// Low leather golf sneaker. Model the toe roll and the narrowed arch in
// one space so all three sole layers and the upper share a silhouette.
export function courtLow({THREE,loft,mesh,art},foot,side,leather,remote){
 const N=remote?20:36;
 function last(col,rings,power=.79){
  const o=loft(foot,col,rings,power,N);
  const p=o.geometry.attributes.position;
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),arch=Math.exp(-((x+.015)**2)/.0022);
   const toe=THREE.MathUtils.smoothstep(x,.127,.197);
   const heel=1-THREE.MathUtils.smoothstep(x,-.12,-.06);
   p.setY(j,p.getY(j)+.013*toe+.003*heel+.0035*arch);
   p.setZ(j,p.getZ(j)*(1-.085*arch-.075*heel+.034*toe)-side*.005*toe);
  }
  o.geometry.computeVertexNormals();return o;
 }
 last('#202329',[[-.04,.148,.067,.037,.64],[-.037,.156,.070,.038],[-.03,.159,.071,.038],[-.027,.158,.071,.038,.82]]);
 last('#f1f0e9',[[-.028,.158,.071,.038,.76],[-.023,.159,.072,.038],[-.011,.158,.071,.038],[-.008,.157,.071,.038,.88]]);
 last('#a4a5aa',[[-.009,.157,.071,.038],[-.005,.156,.070,.038]]);
 const layer=last('#ffffff',[[-.005,.156,.07,.038,.61],[.003,.155,.070,.038,.97],
  [.015,.151,.069,.035],[.024,.14,.068,.026],[.031,.129,.065,.017],
  [.037,.114,.062,.004],[.057,.095,.059,-.014,.96],[.08,.081,.054,-.028,.87],
  [.092,.072,.05,-.034,.77],[.10,.065,.048,-.037,.57]],.84);
 const p=layer.geometry.attributes.position,uv=[];
 for(let j=0;j<p.count;j++){
  uv.push((p.getZ(j)*side+.08)/.16,(.205-p.getX(j))/.34);
 }
 layer.geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 layer.material.map=art(256,544,(x,path,spot)=>{
  const white=leather==='#fcfcfc',brown=leather==='#8c5028';
  const thread=white?'#c2c3c7':brown?'#e1b893':'#ecead9',ink=white?'#9b9da3':'#24191b';
  x.fillStyle=leather;x.fillRect(0,0,256,544);
  path(white?'#c03232':'#23232c','M0 0H256V209Q126 176 0 204Z');
  path(white?'#dcdde1':'#16171c52','M0 100Q113 136 256 94V262L176 356H75L0 266Z');
  path(leather,'M0 203L62 269L78 302H173L191 267L256 206V544H0Z');
  for(const s of [-1,1]){
   x.save();x.translate(128,0);x.scale(s,1);
   path(null,'M54 290Q81 238 111 212 M68 290L107 238',ink,3);
   x.setLineDash([4,3]);path(null,'M55 297Q81 248 111 222',thread,2);x.setLineDash([]);x.restore();
  }
  // Stitched toe apron, flex lines and perforated vamp.
  const apron='M11 353Q24 501 119 504Q225 504 244 353';
  path(null,apron,ink,4);x.setLineDash([4,3]);path(null,'M20 353Q34 489 119 495Q215 495 235 353',thread,2);x.setLineDash([]);
  for(let j=0;j<3;j++){
   const y=359+27*j;
   path(null,'M45 '+y+' Q122 '+(y+17)+' 208 '+y,'#1116253d',5);
   path(null,'M45 '+(y+4)+' Q122 '+(y+21)+' 208 '+(y+4),'#ffffff74',4);
  }
  for(let j=0;j<3;j++)for(let k=-3+j;k<=3-j;k++)spot(121+k*16,443+j*15-1.1*k*k,2.35,ink);
  for(let j=0;j<5;j++){
   const y=225+26*j;
   for(const z of [75,181]){spot(z,y,7,ink);spot(z,y,4,'#323338')}
   path(null,'M75 '+y+'L181 '+(y+(j%2?8:-8)),thread,9);
  }
 });
 if(remote)return;
 const lace=leather==='#8c5028'?'#f8e0bb':leather==='#2c2c2c'?'#49494b':'#fffefa';
 for(let j=0;j<5;j++){
  const x=.042+.017*j,y=.095-.50*x,skew=j%2?.004:-.004;
  const nodes=[[-skew,-.009,-.033],[0,.001,-.017],[0,.002,.015],[skew,-.009,.033]];
  const curve=new THREE.CatmullRomCurve3(nodes.map(([dx,dy,z])=>new THREE.Vector3(x+dx,y+dy-.5*dx,z)));
  mesh(foot,lace,new THREE.TubeGeometry(curve,8,.0028,5,false));
 }
}

// The crown and bill use the same UVs as the photographed snapback.
export const scripts=Object.freeze(Object.assign(Object.create(null),{
 script_rally:'#291e21',script_laurel:'#deb550',script_onyx:'#202126',script_pine:'#103f33',script_bone:'#174639',
 script_wine:'#702439',script_ice:'#152d4d',script_navy:'#172640'
}));
export const pairs=Object.freeze(Object.assign(Object.create(null),{
 saddle_86:'saddle',range_run:'runner',moss_moc:'moc'
}));

let product;
const stitches=new Map();
function scriptPrint(art,d,bill){
 const map=art(1656,864,x=>{
  x.fillStyle=d.a;x.fillRect(0,0,1656,864);
  x.lineCap='round';
  function sew(d){
   const line=new Path2D(d);
   x.save();x.strokeStyle='#00000040';x.lineWidth=3;x.stroke(line);
   x.setLineDash([4,3]);x.strokeStyle='#fff6e478';x.lineWidth=1.2;x.stroke(line);x.restore();
  }
  for(const k of [-1,1]){
   sew('M'+(357+k*4)+' 13 l'+(k*2)+' 68');
   sew('M'+(357+k*155)+' 20 q'+(k*75)+' 55 '+(k*75)+' 299');
   for(const u of [225,822,1413])sew('M'+(u+k*3)+' 547v'+(u===822?65:199));
  }
  sew('M116 316 Q357 349 598 316 M114 762 Q224 773 342 747 M1297 742 Q1402 766 1531 750');
  x.fillStyle=bill;x.fill(new Path2D('M0 306 Q357 391 714 306 V524 H0Z'));
  for(let i=0;i<6;i++){
   const h=446-i*10;
   sew('M63 '+h+' Q357 '+(h+104)+' 651 '+h);
  }
  x.fillStyle='#0000000c';
  for(let y=0;y<864;y+=3)x.fillRect(0,y,1656,1);
 });
 product??=new Image();
 function apply(){
  // Isolate the two lines of embroidery from the woodland cloth once per
  // thread color. Retain the photographed stitch grain and the chrome iron.
  if(!stitches.has(d.b)){
   const swatch=document.createElement('canvas');
   swatch.width=332;swatch.height=250;
   const ctx=swatch.getContext('2d');
   ctx.drawImage(product,192,54,332,250,0,0,332,250);
   const patch=ctx.getImageData(0,0,332,250),p=patch.data;
   const rgb=d.b.slice(1).match(/../g).map(c=>parseInt(c,16));
   for(let i=0;i<p.length;i+=4){
    const red=p[i],green=p[i+1];
    const coverage=Math.min(red-green-44,red-p[i+2]-56,red-95);
    const value=.52+green*.0046;
    for(let j=0;j<3;j++)p[i+j]=rgb[j]*value+Math.max(0,green-103)*.43;
    p[i+3]=coverage*5;
   }
   ctx.putImageData(patch,0,0);ctx.translate(-192,-54);
   ctx.clip(new Path2D('M218 232 Q218 208 245 216 Q262 219 284 236 Q345 203 451 181 L451 192 Q340 216 286 248 Q277 279 242 268 Q219 262 218 232Z'));
   ctx.drawImage(product,0,0);stitches.set(d.b,swatch);
  }
  const x=map.image.getContext('2d');
  x.save();x.shadowColor='#00000094';x.shadowBlur=3;x.shadowOffsetY=2;
  x.drawImage(stitches.get(d.b),192,54);x.restore();map.needsUpdate=true;
 }
 if(!product.src)product.src='./shop/camo-snapback-ig-720.webp?v=8102';
 if(product.naturalWidth)apply();else product.addEventListener('load',apply,{once:true});
 return map;
}

export function lockerIcon(id,{a,b}){
 const hat=scripts[id],shoe=pairs[id];
 const shape=hat?
  '<path fill="'+a+'" d="M5 30V21C5 5 34 2 38 19L40 30Z"/><path fill="'+hat+'" d="M5 29Q21 25 39 28L47 35Q41 38 24 33Z"/><path fill="none" stroke="'+b+'" stroke-width="1.8" d="M19 17Q26 10 30 16Q34 22 22 23L25 14M20 26L33 22"/>':
  '<path fill="'+a+'" d="M3 33L5 16Q13 22 19 14L30 23Q45 24 46 31L45 35H3Z"/>'+
  (shoe==='runner'?'<path fill="'+b+'" d="M3 19L18 26L26 20L37 25L26 24L16 31L3 27Z"/><path fill="#ff772b" d="M4 28L21 31L4 34Z"/>':
   shoe==='saddle'?'<path fill="'+b+'" d="M13 18L19 14L28 21L22 32H12Z"/>':
   '<path d="M24 24Q37 27 44 28" stroke="#daca9d" stroke-width="2" fill="none"/>')+
  '<path fill="'+(shoe==='moc'?b:shoe==='saddle'?'#aa683b':'#fff8e7')+'" d="M3 31Q27 34 46 30L45 35Q21 39 3 36Z"/>';
 return '<svg aria-hidden="true" viewBox="0 0 48 48">'+shape+'</svg>';
}

// Keep the ground contact and pivot of the player's foot rig. The three
// lasts have different toe profiles, heel stacks, welt and instep shapes.
export function newShoe({THREE,loft,mesh,art},foot,side,id,d,remote){
 const run=id==='range_run',moc=id==='moss_moc',classic=!run&&!moc;
 const n=remote?20:36,power=run?.86:moc?.66:.79;
 const rise=(x)=>(run?.022:moc?.009:.014)*THREE.MathUtils.smoothstep(x,.13,.2)
    +(run?.009:.004)*(1-THREE.MathUtils.smoothstep(x,-.125,-.072))
    +(moc?.002:run?.009:.006)*Math.exp(-((x+.015)**2)/.00165);
 const last=(color,rings)=>{
  const o=loft(foot,color,rings,power,n),v=o.geometry.attributes.position;
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=v.getZ(i),toe=THREE.MathUtils.smoothstep(x,.078,.193);
   const arch=Math.exp(-((x+.012)**2)/.0024),heel=1-THREE.MathUtils.smoothstep(x,-.114,-.04);
   v.setY(i,v.getY(i)+rise(x));
   v.setZ(i,z*(1-(moc?.04:.104)*arch-.095*heel+.041*toe)-side*.005*toe);
  }
  o.geometry.computeVertexNormals();
  return o;
 };
 if(run){
  last('#152742',[[-.04,.153,.069,.037,.62],[-.037,.164,.075,.037],[-.032,.166,.075,.037],[-.029,.166,.074,.037]]);
  last('#fdf8e8',[[-.03,.166,.074,.037,.72],[-.021,.169,.078,.036],[-.014,.167,.076,.036],[-.006,.16,.071,.035,.91],[.003,.157,.07,.034]]);
  last('#ff742c',[[-.017,.06,.0775,-.061],[-.011,.056,.077,-.064],[-.006,.048,.074,-.069],[.003,.036,.065,-.074]]);
 }else if(moc){
  last('#603a24',[[-.04,.143,.066,.036],[-.036,.154,.071,.036],[-.031,.156,.073,.036]]);
  last(d.b,[[-.032,.156,.073,.036,.76],[-.024,.157,.073,.036],[-.012,.157,.073,.036],[-.008,.156,.072,.036,.84]]);
  last('#98633c',[[-.009,.157,.073,.036],[-.004,.156,.071,.036]]);
 }else{
  last('#251d20',[[-.04,.15,.065,.04],[-.036,.159,.071,.04],[-.027,.16,.072,.04]]);
  last('#97532f',[[-.028,.16,.072,.04,.77],[-.02,.16,.072,.04]]);
  last('#ebcb94',[[-.021,.16,.072,.04],[-.017,.16,.072,.04]]);
  last(d.b,[[-.018,.16,.072,.04],[-.014,.159,.071,.04]]);
 }
 const rows=run?[[.001,.157,.071,.034,.72],[.013,.153,.071,.034],[.026,.141,.069,.025],
  [.037,.122,.065,.009],[.05,.111,.061,0],[.071,.095,.057,-.012],[.096,.077,.053,-.029],[.111,.061,.044,-.039,.7]]:
 moc?[[-.006,.154,.071,.036,.75],[.012,.154,.071,.036],[.031,.151,.069,.035],
  [.04,.144,.065,.031],[.044,.126,.059,.021],[.053,.104,.057,-.001],[.078,.081,.054,-.024],[.094,.068,.045,-.033,.73]]:
 [[-.016,.157,.07,.04,.69],[.001,.155,.069,.039],[.018,.146,.067,.032],[.026,.132,.064,.02],
  [.033,.115,.062,.007],[.046,.101,.059,-.008],[.071,.084,.054,-.024],[.088,.072,.047,-.033,.62]];
 const upper=last(0xffffff,rows),geo=upper.geometry,v=geo.attributes.position,uv=[];
 for(let i=0;i<v.count;i++){
  const x=v.getX(i);uv.push((x+.13)/.34,(v.getY(i)-rise(x)+.018)/.136);
 }
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 upper.material.map=art(remote?320:640,remote?128:256,(x,path,spot)=>{
  if(remote)x.scale(.5,.5);
  x.fillStyle=d.a;x.fillRect(0,0,640,256);
  if(classic){
   const saddle='M153 18Q247 119 187 268H391Q343 160 507 99L410 20Z';
   path(d.b,saddle);path(d.b,'M0 77Q121 96 104 256H0Z');
   x.setLineDash([5,4]);path(null,saddle,'#dbb889',2.4);x.setLineDash([]);
   path(null,'M499 145Q485 181 516 252','#9c806e',2);
   for(let j=0;j<8;j++)spot(512+Math.pow(j-3,2)*1.3,152+j*12,3,'#5d463b');
  }else if(run){
   for(let k=0;k<256;k+=9)for(let j=0;j<640;j+=10)spot(j+k%2*5,k,2.3,'#53647680');
   path(d.b,'M0 53L131 93L207 192L320 157L415 73L469 89L352 202L557 172L641 127V256H0Z');
   path('#fff7e7','M0 98L178 181L338 105L280 165L184 203L0 163Z');
   path('#ff7328','M66 143L173 196L277 159L189 211Z');
   path('#87979d','M310 226Q403 195 546 183L581 211Z');
  }else{
   for(let i=0;i<7200;i++)spot((i*73)%641,(i*97)%257,1.75,i%2?'#fffddd19':'#22282420');
   path('#354333','M0 0H76Q127 154 84 256H0Z');
   x.setLineDash([6,4]);path(null,'M92 30Q131 164 90 256 M224 40Q316 96 372 139L329 256','#d3ba89',3);x.setLineDash([]);
  }
 });
 if(remote)return;
 // Follow the shaped surface for the toe piping and instep lacing.
 const point=(row,j,dy=0)=>{
  const i=row*n+(j+n)%n;
  return new THREE.Vector3(v.getX(i),v.getY(i)+dy,v.getZ(i));
 };
 function cord(color,points,width,steps=10){
  mesh(foot,color,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),steps,width,5),0,0,0);
 }
 if(moc){
  const edge=Array.from({length:16},(_,j)=>point(3,j-8,.001));
  cord('#303c2b',edge,.0038,30);
  cord('#d9bc89',edge.map(p=>p.clone().add(new THREE.Vector3(0,.003,0))),.0016,30);
 }
 const color=classic?'#f5e7cb':run?'#ffffff':'#e8d3ab';
 // Lace between successive eyelets, following the top curve even on the
 // round runner. The darker thread underneath defines the lace on white.
 for(const row of (moc?[4.3,5.05]:[3.5,4.05,4.6,5.15])){
  const base=Math.floor(row),fraction=row-base;
  const loop=[];
  for(let i=-3;i<=2;i++){
   const q=point(base,i).lerp(point(base+1,i),fraction);
   q.y+=.0015;
   q.x+=.002;
   loop.push(q);
  }
  cord(run?'#53667e':classic?'#5d463b':'#423525',loop,.0035);
  cord(color,loop.map(p=>p.clone().add(new THREE.Vector3(.0008,.0015,0))),.003);
 }
}
