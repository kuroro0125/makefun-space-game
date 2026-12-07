// core/rng.js — mulberry32 seeded RNG and small random helpers.
export function mulberry32(seed){let a=(seed>>>0)||1;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
export function hashStr(s){let h=2166136261;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function rngFrom(seed){const r=mulberry32(typeof seed==='string'?hashStr(seed):seed);return{next:r,int:(a,b)=>a+Math.floor(r()*(b-a+1)),range:(a,b)=>a+r()*(b-a),pick:arr=>arr[Math.floor(r()*arr.length)],shuffle:arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}};}
export const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
export const range=(r,a,b)=>a+r()*(b-a);
export function shuffle(r,arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
