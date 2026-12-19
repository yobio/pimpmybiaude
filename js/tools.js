// Outils souris : pinceau, gomme, curseur, forme, ciseaux
const world=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-view.x)/view.z,(e.clientY-r.top-view.y)/view.z]};
const here=()=>Object.entries(P).filter(([,p])=>p.side==side),close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<12/view.z;
function hit(W0){for(const[k,p]of here().reverse()){if(mode!='plat'&&!tris(p).some(t=>bary(W0,t[0][1],t[1][1],t[2][1]).every(v=>v>=-.001)))continue;const l=inv(p,W0);ctx.save();ctx.resetTransform();const ok=ctx.isPointInPath(p.path,...l);ctx.restore();if(ok)return{k,l}}}
c.onpointerdown=e=>{const q=world(e);drag=null;c.setPointerCapture(e.pointerId);
 if(tool=='forme'){const v=side=='dos'&&mout.pts.find(v=>close(q,fwd(P.dos,v)));if(v)sel=v||null;if(v)drag={k:'dos',v,last:v.slice()};return draw()}
 if(tool=='curseur')for(const[k,p]of here()){const b=bounds(cur,k);if(!b)continue;const C=corners(b),i=C.findIndex(v=>close(q,fwd(p,v)));
  if(i>=0){drag={k,from:C[i],anchor:C[(i+2)%4],s:null,size:cur.type=='paint'?cur.strokes.filter(s=>s.piece==k).map(s=>({s,pts:s.pts,w:s.size})):{...cur,pts:cur.pts?.map(v=>[...v])}};return}}
 const h=hit(q);if(!h)return;const{k,l}=h;drag={k,last:l};
 if(tool=='pinceau'||tool=='gomme'){if(cur.type!='paint'){cur=layers.findLast(x=>x.type=='paint')||newLayer();list()}drag.s={piece:k,color:$('col').value,size:+$('size').value,erase:tool=='gomme',pts:[l,l]};cur.strokes.push(drag.s)}
 else if(tool=='ciseaux'){drag.z=[l];P[k].cuts.push(drag.z)}
 else{const f=layers.findLast(x=>{const b=x.vis&&bounds(x,k);return b&&l[0]>=b[0]&&l[0]<=b[0]+b[2]&&l[1]>=b[1]&&l[1]<=b[1]+b[3]});if(f){cur=f;list()}else drag=null}
 draw()};
c.onpointermove=e=>{if(!drag)return;const q=world(e);const l=inv(P[drag.k],q);
 if(drag.anchor){const[ax,ay]=drag.anchor,f=drag.from;let sx=Math.max(.05,(l[0]-ax)/(f[0]-ax||1)),sy=Math.max(.05,(l[1]-ay)/(f[1]-ay||1));if(e.shiftKey)sx=sy=Math.max(sx,sy);
  const T=v=>[ax+(v[0]-ax)*sx,ay+(v[1]-ay)*sy],o=drag.size;
  if(cur.type=='paint')for(const{s,pts,w}of o){s.pts=pts.map(T);s.size=w*Math.sqrt(sx*sy)}
  else if(cur.type=='mout')o.pts.forEach((v,i)=>cur.pts[i]=T(v));
  else{[cur.x,cur.y]=T([o.x,o.y]);cur.w=o.w*sx;cur.h=o.h*sy}return draw()}
 const dx=l[0]-drag.last[0],dy=l[1]-drag.last[1],mv=v=>{v[0]+=dx;v[1]+=dy};drag.last=l;
 if(drag.s)drag.s.pts.push(l);else if(drag.z)drag.z.push(l);else if(drag.v)mv(drag.v);
 else if(cur.type=='mout')cur.pts.forEach(mv);else if(cur.type=='image'){cur.x+=dx;cur.y+=dy}else for(const s of cur.strokes)if(s.piece==drag.k)s.pts=s.pts.map(v=>[v[0]+dx,v[1]+dy]);draw()};
c.onpointerup=c.onpointercancel=()=>{drag=null};
c.ondblclick=e=>{const h=hit(world(e));if(!h)return;
 if(tool=='forme'&&h.k=='dos'){const a=mout.pts,d=i=>{const p=a[i],q=a[(i+1)%a.length];return Math.hypot(h.l[0]-p[0],h.l[1]-p[1])+Math.hypot(h.l[0]-q[0],h.l[1]-q[1])-Math.hypot(q[0]-p[0],q[1]-p[1])};const i=a.map((_,i)=>i).sort((i,j)=>d(i)-d(j))[0];if(d(i)<20)a.splice(i+1,0,h.l)}
 draw()};
