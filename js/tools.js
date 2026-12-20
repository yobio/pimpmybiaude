// Outils souris : pinceau, gomme, curseur (déplacer, redimensionner, tourner), ciseaux ; forme et ciseaux sur la page Moütarde
const world=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left-view.x)/view.z,(e.clientY-r.top-view.y)/view.z]};
const here=()=>Object.entries(P).filter(([,p])=>p.side==side),close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<12/view.z,ang=(l,c)=>Math.atan2(l[1]-c[1],l[0]-c[0]);
function hit(W0){for(const[k,p]of here().reverse()){if(mode!='plat'&&!tris(p).some(t=>bary(W0,t[0][1],t[1][1],t[2][1]).every(v=>v>=-.001)))continue;const l=inv(p,W0);ctx.save();ctx.resetTransform();const ok=ctx.isPointInPath(p.path,...l);ctx.restore();if(ok)return{k,l}}}
const snap=k=>cur.type=='paint'?cur.strokes.filter(s=>s.piece==k).map(s=>({s,pts:s.pts,w:s.size})):{...cur,pts:cur.pts?.map(v=>[...v])};
function addPt(l){const a=mout.pts,d=i=>{const p=a[i],q=a[(i+1)%a.length];return Math.hypot(l[0]-p[0],l[1]-p[1])+Math.hypot(l[0]-q[0],l[1]-q[1])-Math.hypot(q[0]-p[0],q[1]-p[1])};const i=a.map((_,i)=>i).sort((i,j)=>d(i)-d(j))[0];if(d(i)<20/view.z)a.splice(i+1,0,l)}
c.onpointerdown=e=>{const q=world(e);drag=null;c.setPointerCapture(e.pointerId);if(tool=='ciseaux'&&cutPress(q))return draw();
 if(mode=='mout'){if(tool=='forme'){const v=mout.pts.find(v=>close(q,v));sel=v||null;if(v)drag={v}}else drag={cut:{k:'mout',w:[q]}};return draw()}
 if(tool=='curseur')for(const[k,p]of here()){const h=handles(cur,k,p);if(!h)continue;const pre={k,c:h.c,r:h.r,snap:snap(k)};
  if(close(q,h.R)){drag={...pre,rot:1,a0:ang(inv(p,q),h.c)};return}
  const i=h.rs?h.C.findIndex(v=>close(q,fwd(p,v))):-1;if(i>=0){const C0=corners(h.b);drag={...pre,from:C0[i],anchor:C0[(i+2)%4]};return}}
 if(tool=='ciseaux'){drag={cut:{k:hit(q)?.k||null,w:[q]}};return draw()}
 const h=hit(q);if(!h)return;const{k,l}=h;drag={k,last:l};
 if(tool=='pinceau'||tool=='gomme'){if(cur.type!='paint'){cur=layers.findLast(x=>x.type=='paint')||newLayer();list()}drag.s={piece:k,color:$('col').value,size:+$('size').value,erase:tool=='gomme',pts:[l],w:[tool=='gomme'?1:.45]};drag.b={t:e.timeStamp,x:e.clientX,y:e.clientY,f:.45};cur.strokes.push(drag.s)}

 else{const f=layers.findLast(x=>{const b=x.vis&&bounds(x,k);if(!b)return;const u=rotp(l,cen(b),-(x.rot||0));return u[0]>=b[0]&&u[0]<=b[0]+b[2]&&u[1]>=b[1]&&u[1]<=b[1]+b[3]});if(f){cur=f;list()}else drag=null}
 draw()};
c.onpointermove=e=>{if(!drag){if(pending)hoverCut(world(e));return}const q=world(e);if(drag.cut){if(!drag.cut.k&&mode!='mout'){const h=hit(q);if(h)drag.cut.k=h.k}cutMove(drag.cut,q,e.shiftKey);return draw()}
 if(mode=='mout'){if(drag.v)[drag.v[0],drag.v[1]]=q;return draw()}
 const l=inv(P[drag.k],q);
 if(drag.rot){let d=ang(l,drag.c)-drag.a0;if(e.shiftKey){const s=Math.PI/12;d=Math.round((drag.r+d)/s)*s-drag.r}
  if(cur.type=='paint')for(const{s,pts}of drag.snap)s.pts=pts.map(v=>rotp(v,drag.c,d));else cur.rot=drag.r+d;return draw()}
 if(drag.anchor){const[ax,ay]=drag.anchor,f=drag.from,u=rotp(l,drag.c,-drag.r);let sx=Math.max(.05,(u[0]-ax)/(f[0]-ax||1)),sy=Math.max(.05,(u[1]-ay)/(f[1]-ay||1));if(e.shiftKey||cur.type=='image')sx=sy=Math.max(sx,sy); // une image garde toujours ses proportions ; Maj fait de même pour le reste
  const T=v=>[ax+(v[0]-ax)*sx,ay+(v[1]-ay)*sy],o=drag.snap;
  if(cur.type=='paint')for(const{s,pts,w}of o){s.pts=pts.map(T);s.size=w*Math.sqrt(sx*sy)}
  else{[cur.x,cur.y]=T([o.x,o.y]);cur.w=o.w*sx;cur.h=o.h*sy;const A=rotp(drag.anchor,drag.c,drag.r),B=rotp(drag.anchor,[cur.x+cur.w/2,cur.y+cur.h/2],drag.r);cur.x+=A[0]-B[0];cur.y+=A[1]-B[1]}
  return draw()}
 const dx=l[0]-drag.last[0],dy=l[1]-drag.last[1],mv=v=>{v[0]+=dx;v[1]+=dy};drag.last=l;
 if(drag.s)brushMove(e);
 else if(cur.type=='mout'){cur.pts.forEach(mv);for(const z of cur.cuts){z.line.forEach(mv);mv(z.seed)}}else if(cur.type=='image'){cur.x+=dx;cur.y+=dy}else for(const s of cur.strokes)if(s.piece==drag.k)s.pts=s.pts.map(v=>[v[0]+dx,v[1]+dy]);draw()};
c.onpointerup=c.onpointercancel=()=>{if(drag?.cut)cutEnd(drag.cut);if(drag?.s)endStroke(drag);drag=null;commit();draw()};
c.ondblclick=e=>{if(mode=='mout'&&tool=='forme'){addPt(world(e));commit();draw()}};
