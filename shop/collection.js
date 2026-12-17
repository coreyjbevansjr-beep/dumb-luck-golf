(() => {
 const el=id=>document.getElementById(id),title='Pro Shop • Dumb Luck Golf';
 let all=[],product,side=0;
 function goBack(event){
  if(window.parent===window)return;
  event?.preventDefault();parent.postMessage({action:'club:close'},location.origin);
 }
 if(new URL(location.href).searchParams.get('back')==='classic')el('back').href='classic.html';
 el('back').onclick=goBack;
 window.addEventListener('keydown',e=>{
  if(el('viewer').open||!all.length)return;
  if(e.key==='Escape')goBack(e);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(all[(all.indexOf(product)+(e.key==='ArrowRight'?1:-1)+all.length)%all.length]);
 });
 const showImage=()=>{
  if(!product)return;
  el('picture').src=el('large').src=product.photos[side];
  el('picture').alt=el('large').alt=product.name+(side?' back':' front');
 };
 el('zoom').onclick=()=>{if(product)el('viewer').showModal()};
 el('exit').onclick=()=>el('viewer').close();
 el('viewer').onclick=e=>{if(e.target===el('large'))el('viewer').close()};
 el('flip').onclick=()=>{side=1-side;showImage()};
 function shareURL(){const url=new URL('shop.html',location.href);url.searchParams.set('item',product.id);return url.href}
 function choose(p){
  if(!p)return;
  product=p;side=0;showImage();
  document.title=p.name+' • '+title;
  for(const b of el('products').children)b.setAttribute('aria-pressed',b.dataset.id===p.id);
  el('flip').hidden=p.photos.length===1;
  el('eyebrow').textContent='DUMB LUCK   /   '+p.category.toUpperCase();el('title').textContent=p.name;
  el('price').textContent=p.price;el('description').textContent=p.description;
  el('stock').textContent=p.soldOut?'Sold out':p.shipping?'+ '+p.shipping+' shipping':'';
  const cta=el('buy');cta.hidden=false;cta.removeAttribute('href');
  cta.firstChild.nodeValue=p.soldOut?'Sold out':p.url?'Buy on Stripe'+(p.total?'   ·   '+p.total:''):'Unavailable';
  cta.setAttribute('aria-disabled',String(!p.url));
  if(p.url)cta.href=p.url;
  el('message').textContent=p.url?'Secure checkout opens in a new tab.':p.soldOut?'':'Checkout is temporarily unavailable.';
  const address=shareURL();
  if(el('back').getAttribute('href')==='classic.html'){const url=new URL(address);url.searchParams.set('back','classic');history.replaceState(null,'',url)}
  else history.replaceState(null,'',address);
 }
 el('share').onclick=async()=>{
  if(!product)return;
  const url=shareURL();
  try{
   if(navigator.share){await navigator.share({title:product.name,url});return}
   await navigator.clipboard.writeText(url);el('message').textContent='Product link copied';
  }catch(e){
   if(e.name==='AbortError')return;
   const a=document.createElement('a');a.href=url;a.textContent='Open product link';a.target='_blank';a.rel='noopener';el('message').replaceChildren(a)
  }
 };
 async function update(){
  try {
   all=await clubStore.load();
   if(!all.length){unavailable('There are no items on the shelf right now.');return;}
   el('products').replaceChildren(...all.map(p=>{
    const button=document.createElement('button'),img=document.createElement('img');
    button.dataset.id=p.id;img.src=p.photos[0];img.alt='';button.append(img,p.label);
    button.onclick=()=>choose(p);return button;
   }));
   const id=new URLSearchParams(location.search).get('item');choose(all.find(p=>p.id===id)||all[0]);
  }catch{unavailable('Couldn’t load the shop. Check your connection and try again.',true)}
 }
 function unavailable(message,retry){
  el('picture').hidden=el('actions').hidden=el('shelf').hidden=el('zoom').hidden=true;
  el('description').textContent=message;
  if(retry){const b=document.createElement('button');b.textContent='Try again ↻';b.onclick=()=>location.reload();el('message').replaceChildren(b)}
 }
 update();
})();
