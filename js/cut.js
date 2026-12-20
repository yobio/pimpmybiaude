// Découpe façon ciseaux : on trace la ligne de coupe, puis on clique la partie à retirer (elle tombe)
let pending=null,fall=null,note=null;
const ptarget=k=>{const p=P[k];return{ox:0,oy:0,w:p.w,h:p.h,path:p.path,sig:k}};
function mtarget(){const[a,b,w,h]=box({pts:mout.pts}),p=new Path2D();mout.pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();
 return{ox:a-60,oy:b-60,w:w+120,h:h+120,path:p,sig:mout.pts.map(q=>[q[0]-mout.pts[0][0],q[1]-mout.pts[0][1]]).join()}}
const target=k=>k=='mout'?mtarget():ptarget(k),localOf=(k,q)=>k=='mout'?q:inv(P[k],q),toW=(k,q)=>k=='mout'?q:fwd(P[k],q);
const closed=l=>l.length>8&&Math.hypot(l[0][0]-l.at(-1)[0],l[0][1]-l.at(-1)[1])<40; // boucle fermée = trou
function ext(line){if(closed(line))return[...line,line[0]];const a=line[0],b=line[Math.min(5,line.length-1)],y=line.at(-1),z=line[Math.max(0,line.length-6)],n=(u,v)=>{const d=Math.hypot(u[0]-v[0],u[1]-v[1])||1;return[(u[0]-v[0])/d*4000,(u[1]-v[1])/d*4000]},s=n(a,b),e=n(y,z);
 return[[a[0]+s[0],a[1]+s[1]],...line,[y[0]+e[0],y[1]+e[1]]]}
// Découpe la surface en parties séparées par la ligne (étiquettes), ou ne garde que la partie contenant `seed`
function regions(T,line,sc,seed){const w=Math.ceil(T.w*sc),h=Math.ceil(T.h*sc),c=mk(w,h),g=c.getContext('2d');
 g.setTransform(sc,0,0,sc,-T.ox*sc,-T.oy*sc);g.fillStyle='#000';g.fill(T.path);g.globalCompositeOperation='destination-out';g.lineWidth=3;g.lineCap=g.lineJoin='round';g.beginPath();ext(line).forEach(q=>g.lineTo(...q));g.stroke();
 const a=g.getImageData(0,0,w,h).data,lab=new Uint16Array(w*h);let n=0;
 const go=(x0,y0)=>{if(x0<0||y0<0||x0>=w||y0>=h||lab[y0*w+x0]||a[(y0*w+x0)*4+3]<128)return;n++;const st=[y0*w+x0];lab[st[0]]=n;
  while(st.length){const i=st.pop(),x=i%w,y=(i-x)/w;for(const j of[x>0&&i-1,x<w-1&&i+1,y>0&&i-w,y<h-1&&i+w])if(j!==false&&!lab[j]&&a[j*4+3]>=128){lab[j]=n;st.push(j)}}};
 if(seed)go(Math.round((seed[0]-T.ox)*sc),Math.round((seed[1]-T.oy)*sc));else for(let i=0;i<w*h;i++)go(i%w,(i/w)|0);
 return{w,h,lab,n}}
function labelCanvas(R,id,rgba,line,T,sc){const c=mk(R.w,R.h),g=c.getContext('2d'),im=g.createImageData(R.w,R.h);
 for(let i=0;i<R.lab.length;i++)if(R.lab[i]==id)im.data.set(rgba,i*4);g.putImageData(im,0,0);
 return c}
// Masque (mis en cache) de la partie retirée par un coup de ciseaux
function cutMask(T,cut,sc){const key=sc+'|'+T.sig;if(cut.cache?.key!=key)cut.cache={key,c:labelCanvas(regions(T,cut.line,sc,cut.seed),1,[255,255,255,255],cut.line,T,sc)};return cut.cache.c}
const note_=t=>{note=t;draw();setTimeout(()=>{note=null;draw()},2600)};
function cutMove(cut,q,straight){const w=cut.w;if(straight){cut.w=[w[0],q]}else{const l=w.at(-1);if(Math.hypot(q[0]-l[0],q[1]-l[1])>4/view.z)w.push(q)}}
function cutEnd(cut){const k=cut.k;if(!k||cut.w.length<2)return;const line=cut.w.map(q=>localOf(k,q)),T=target(k),R=regions(T,line,S);
 if(R.n<2)return note_("La ligne ne sépare rien : coupe d'un bord à l'autre.");pending={k,line,T,R,hover:0,lp:null,hl:null}}
function look(q){const{k,T,R}=pending,lp=localOf(k,q),x=Math.round((lp[0]-T.ox)*S),y=Math.round((lp[1]-T.oy)*S),h=x>=0&&y>=0&&x<R.w&&y<R.h?R.lab[y*R.w+x]:0;pending.lp=lp;if(h!=pending.hover){pending.hover=h;pending.hl=null;draw()}}
const hoverCut=q=>look(q);
function cutPress(q){if(!pending)return false;look(q);if(pending.hover){dropPart();return true}pending=null;return false}
function dropPart(){const{k,line,T,R,hover,lp}=pending,tgt=k=='mout'?mout.cuts:P[k].cuts,pv=toW(k,lp);pending=null;render();
 // On photographie ce qu'on voit, on ne garde que la partie retirée : c'est elle qui tombe
 const sn=mk(c.width,c.height),m=mk(c.width,c.height),g=m.getContext('2d'),mask=labelCanvas(R,hover,[255,255,255,255]);sn.getContext('2d').drawImage(c,0,0);g.setTransform(view.z,0,0,view.z,view.x,view.y);
 if(k=='mout')g.drawImage(mask,T.ox,T.oy,T.w,T.h);else if(mode=='plat')g.drawImage(mask,P[k].at[0],P[k].at[1],P[k].w,P[k].h);else{const t=mk(W,W);warp(t.getContext('2d'),mask,P[k]);g.drawImage(t,0,0)}
 const f=sn.getContext('2d');f.globalCompositeOperation='destination-in';f.drawImage(m,0,0);
 fall={img:sn,pv:[pv[0]*view.z+view.x,pv[1]*view.z+view.y],t0:performance.now()};tgt.push({line,seed:lp});draw()}
// Dessin par-dessus : ligne en cours, partie survolée, chute, consigne
function cutOverlay(){if(!pending&&!drag?.cut&&!fall&&!note)return;ctx.save();
 const path=(k,pts)=>{ctx.beginPath();pts.forEach(q=>ctx.lineTo(...toW(k,q)))},chalk=()=>{ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.lineWidth=5/view.z;ctx.stroke();ctx.strokeStyle='#7b1328';ctx.lineWidth=2/view.z;ctx.setLineDash([8/view.z,6/view.z]);ctx.stroke();ctx.setLineDash([])};
 const img=(k,T,im,dy=0)=>{if(k=='mout')ctx.drawImage(im,T.ox,T.oy+dy,T.w,T.h);else if(mode=='plat')ctx.drawImage(im,P[k].at[0],P[k].at[1]+dy,P[k].w,P[k].h);else{const t=mk(W,W);warp(t.getContext('2d'),im,P[k]);ctx.drawImage(t,0,dy)}};
 if(drag?.cut){ctx.beginPath();drag.cut.w.forEach(q=>ctx.lineTo(...q));chalk()}
 if(pending){const{k,line,T,R}=pending;if(pending.hover){pending.hl??={c:labelCanvas(R,pending.hover,[181,32,43,120])};img(k,T,pending.hl.c)}path(k,line);if(closed(line))ctx.closePath();chalk()}
 if(fall){const t=(performance.now()-fall.t0)/700;if(t>=1)fall=null;else{ctx.save();ctx.resetTransform();ctx.globalAlpha=Math.min(1,2*(1-t));ctx.translate(...fall.pv);ctx.rotate(t*.35);ctx.translate(-fall.pv[0],-fall.pv[1]+t*t*420);ctx.drawImage(fall.img,0,0);ctx.restore();requestAnimationFrame(draw)}}
 ctx.restore();const msg=pending?'Clique sur la partie à retirer · Échap pour annuler':note;
 if(msg){ctx.save();ctx.resetTransform();ctx.font='14px Atkinson Hyperlegible,system-ui,sans-serif';const w=ctx.measureText(msg).width+28,x=(c.width-w)/2,y=c.height-48;ctx.fillStyle='#7b1328';ctx.beginPath();ctx.roundRect(x,y,w,32,16);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ctx.fillText(msg,x+14,y+16);ctx.restore()}}
