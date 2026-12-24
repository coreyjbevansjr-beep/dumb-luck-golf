(() => {
 let pending;
 const standalone=matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e});
 window.addEventListener('appinstalled',()=>{pending=null;document.getElementById('install').hidden=true;document.getElementById('installPanel').close()});
 window.addEventListener('load',()=>{
   const button=document.getElementById('install'),panel=document.getElementById('installPanel');
   if(!button)return;
   button.hidden=standalone.matches||!!navigator.standalone;
   button.onclick=async()=>{
     if(pending){const p=pending;pending=null;try{await p.prompt();await p.userChoice;return}catch{}}
     panel.showModal();
   };
   document.getElementById('closeInstall').onclick=()=>panel.close();
   if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js?v=affd2db87b').catch(()=>{});
 });
})();
