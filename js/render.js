// Rendu du canvas (à plat et mockup)
function overlay(ks){cutOverlay();ctx.strokeStyle='#7b1328';ctx.fillStyle='#fff';ctx.lineWidth=1.5/view.z;
 if(tool!='curseur'||!cur.vis)return;
 for(const k of ks){const p=P[k],h=handles(cur,k,p);if(!h)continue;const line=[];h.C.forEach((a,i)=>{const d=h.C[(i+1)%4];for(let t=0;t<12;t++)line.push(fwd(p,[a[0]+(d[0]-a[0])*t/12,a[1]+(d[1]-a[1])*t/12]))});
  ctx.setLineDash([7/view.z,5/view.z]);poly(ctx,line);ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(...h.Tw);ctx.lineTo(...h.R);ctx.stroke();ctx.beginPath();ctx.arc(h.R[0],h.R[1],6/view.z,0,7);ctx.fill();ctx.stroke();
  if(h.rs)h.C.forEach(q=>dot(fwd(p,q)))}}
// Page « Moütarde » : la moütarde seule, à plat, pour modifier sa forme
function renderMout(cw,ch){if(!mv||mv.cw!=cw||mv.ch!=ch){const[a,b,w,h]=box(mout),z=Math.min(cw/(w*1.5),ch/(h*1.5));mv={cw,ch,z,x:cw/2-(a+w/2)*z,y:ch/2-(b+h/2)*z}}
 view=mv;const t=mk(cw,ch),x=t.getContext('2d');x.setTransform(mv.z,0,0,mv.z,mv.x,mv.y);drawMout(x,mout,1);ctx.drawImage(t,0,0);
 ctx.setTransform(mv.z,0,0,mv.z,mv.x,mv.y);ctx.strokeStyle='#7b1328';ctx.fillStyle='#fff';ctx.lineWidth=1.5/mv.z;ctx.setLineDash([7/mv.z,5/mv.z]);poly(ctx,mout.pts);ctx.stroke();ctx.setLineDash([]);
 if(tool=='forme')mout.pts.forEach(q=>{ctx.fillStyle=q==sel?'#bd5a6e':'#fff';dot(q)});cutOverlay()}
const c=$('c'),ctx=c.getContext('2d');let wait;
function draw(){if(!wait)wait=requestAnimationFrame(render)}
function render(){wait=0;const cw=c.clientWidth,ch=c.clientHeight;c.width=cw;c.height=ch;if(mode=='mout')return renderMout(cw,ch);
 const [bw,bh]=mode=='plat'?[2990,2780]:[W,W],z=Math.min(cw/bw,ch/bh)*.95;view={z,x:(cw-bw*z)/2,y:(ch-bh*z)/2};ctx.setTransform(z,0,0,z,view.x,view.y);
 const ks=Object.keys(P).filter(k=>P[k].side==side);
 if(mode=='plat')for(const k of ks){const p=P[k];ctx.save();ctx.translate(...p.at);ctx.drawImage(tex(k),0,0,p.w,p.h);ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.stroke(p.path);
   ctx.restore()}
 
 else{const ph=PH[side],base=mk(W,W),b=base.getContext('2d');b.drawImage(ph,0,0,W,W);
  const fab=mk(W,W),f=fab.getContext('2d');
  for(const k of ks){const p=P[k],gone=mk(p.w*S,p.h*S),q=gone.getContext('2d');q.scale(S,S);q.fill(p.path);q.globalCompositeOperation='destination-out';q.drawImage(tex(k),0,0,p.w,p.h);
   const e=mk(W,W);warp(e.getContext('2d'),gone,p);b.globalCompositeOperation='destination-out';for(const[x,y]of[[0,0],[9,0],[-9,0],[0,9],[0,-9],[0,18],[0,30]])b.drawImage(e,x,y);warp(f,tex(k),p)}
  const sh=mk(W,W),s=sh.getContext('2d');s.drawImage(fab,0,0);s.globalCompositeOperation='multiply';s.filter='grayscale(1) brightness(1.85)';s.drawImage(ph,0,0,W,W);s.filter='none';s.globalCompositeOperation='destination-in';s.drawImage(fab,0,0);s.drawImage(ph,0,0,W,W);
  ctx.drawImage(base,0,0);ctx.drawImage(sh,0,0)}
 overlay(ks)}
