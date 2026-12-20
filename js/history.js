// Historique : annuler / rétablir (Ctrl+Z, Ctrl+Maj+Z ou Ctrl+Y) pour tout le document
const IMGS=[],FIELDS=['dye','len','slv','mc','bq','nm'];let hist=[],hi=-1;
const doc=()=>JSON.stringify({layers,cuts:Object.fromEntries(Object.entries(P).map(([k,p])=>[k,p.cuts])),f:FIELDS.map(i=>$(i).value)},
 (k,v)=>k=='cache'?undefined:v instanceof HTMLImageElement?(IMGS.includes(v)||IMGS.push(v),IMGS.indexOf(v)):v);
function commit(){const s=doc(),cu=layers.indexOf(cur);if(hi>=0&&hist[hi].s==s){hist[hi].cur=cu;return}hist.length=hi+1;hist.push({s,cur:cu});if(hist.length>100)hist.shift();hi=hist.length-1;histUI()}
function restore(e){const d=JSON.parse(e.s,(k,v)=>k=='img'&&typeof v=='number'?IMGS[v]:v);
 layers=d.layers.map(l=>l.type=='mout'?Object.assign(mout,l):l);cur=layers[e.cur]||layers[0];for(const k in P)P[k].cuts=d.cuts[k];
 FIELDS.forEach((i,j)=>$(i).value=d.f[j]);pending=fall=drag=sel=null;list();draw();histUI()}
const undo=()=>{if(hi>0)restore(hist[--hi])},redo=()=>{if(hi<hist.length-1)restore(hist[++hi])};
function histUI(){$('undo').disabled=hi<=0;$('redo').disabled=hi>=hist.length-1}
$('undo').onclick=undo;$('redo').onclick=redo;document.querySelector('aside').addEventListener('change',commit);
addEventListener('keydown',e=>{if(e.target.matches('input[type=text]'))return;const m=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(m&&k=='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(m&&k=='y'){e.preventDefault();redo()}});
commit();
