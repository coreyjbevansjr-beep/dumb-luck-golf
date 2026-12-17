// Public store views use the same inventory and link settings as Classic.
(() => {
 const config={ supabaseUrl: 'https://secxsuymqvwgbfhmarxj.supabase.co', supabaseAnonKey: 'sb_publishable_WS3xWQqJRTpOXcSfwNOlDw_RB52SLyE' };
 const products=[
  {id:'camo_snapback',name:'Camo Script Hat',price:'$50',category:'Headwear',label:'Camo hat',description:'Woodland camo with raised orange Dumb Luck script and a stitched club across the front. Adjustable snapback closure.',photos:['shop/camo-snapback-ig-720.webp?v=8102'],url:'https://buy.stripe.com/bJe8wOeqvcpfdQZdbt7Re02'},
  {id:'lucky_marker',name:'Lucky Ball Marker',price:'$8',category:'Accessories',label:'Ball marker',description:'A double-sided, 40 mm clay chip with the Dumb Luck crest. Flip the marker to see the other side.',photos:['shop/lucky-marker-front-720.webp?v=850','shop/lucky-marker-back-720.webp?v=850'],soldOut:true}
 ];
 async function rpc(name){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5200);
   try {
    const response=await fetch(config.supabaseUrl+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:config.supabaseAnonKey,'Content-Type':'application/json'},body:'{}',cache:'no-store',signal:controller.signal});
    if(!response.ok)throw Error('Catalog unavailable');
    const data=await response.json();if(!Array.isArray(data))throw Error('Invalid catalog');return data;
   }finally{clearTimeout(timer)}
 }
 async function load(){
  const [items,links]=await Promise.all([rpc('store_items'),rpc('store_links').catch(()=>null)]);
  return products.filter(p=>{const row=items.find(x=>x.id===p.id);return !row||row.status==='active'}).map(p=>{
   const saved=links?.find(x=>x.id===p.id)?.buy_url;
   const url=saved||p.url||'';
   const valid=/^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9_-]+(?:\?[^\s<>]*)?$/.test(url);
   const checkout=links&&!p.soldOut&&valid?url:'';
   return {...p,url:checkout,shipping:checkout&&checkout===p.url&&p.id==='camo_snapback'?'$5.95':'',total:checkout&&checkout===p.url&&p.id==='camo_snapback'?'$55.95':''};
  });
 }
 window.clubStore={load};
})();
