// core/loop.js — requestAnimationFrame loop; pauses while the tab is hidden.
export function startLoop(draw){let last=performance.now(),raf=0;const tick=t=>{const dt=Math.min(0.1,(t-last)/1000);last=t;if(!document.hidden)draw(dt,t/1000);raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);return{stop:()=>cancelAnimationFrame(raf)};}
