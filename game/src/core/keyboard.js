// core/keyboard.js — key bindings mapped onto the api object supplied by main.js.
// Game-action keys (S / arrows / Enter) are gated: while any screen overlay
// (title, results, records, howto, upgrades) is open they do nothing, so keys
// never act on the game behind an overlay. Escape still closes the overlay.
// isScreenOpen is a predicate supplied by main.js (it tracks showScreen);
// without one we fall back to the #screen-root 'screen-open' DOM class that
// screens/screens.js toggles.
export function attachKeyboard(api,ui,getPlanets,isScreenOpen){
 function overlayOpen(){
  if(typeof isScreenOpen==='function')return !!isScreenOpen();
  const root=document.getElementById('screen-root');
  return !!root&&root.classList.contains('screen-open');
 }
 window.addEventListener('keydown',e=>{
  if(overlayOpen()){if(e.key==='Escape')api.showScreen(null);return;}
  if(e.key==='Escape'){api.showScreen(null);return;}
  if(e.key.toLowerCase()==='s'){api.scan();return;}
  const list=getPlanets();if(!list.length)return;
  let idx=list.findIndex(p=>p.id===ui.selectedId);if(idx<0)idx=0;
  if(['ArrowRight','ArrowDown','d','D'].includes(e.key))idx=(idx+1)%list.length;
  else if(['ArrowLeft','ArrowUp','a','A'].includes(e.key))idx=(idx-1+list.length)%list.length;
  else if(e.key==='Enter'){if(ui.selectedId)api.travelTo(ui.selectedId);return;}
  else return;
  e.preventDefault();ui.selectedId=list[idx].id;api.refresh&&api.refresh();});}
