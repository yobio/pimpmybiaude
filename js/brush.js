// Pinceau : trait lissé (spline Catmull-Rom) à épaisseur variable (vitesse ou pression du stylet), contour mis en cache
function strokePath(s){const A=s.pts,n=A.length,ca=s.cache;if(ca&&ca.a===A&&ca.n===n&&ca.z===s.size)return ca.p;
 const R=i=>s.size/2*(s.w?.[Math.min(i,n-1)]??1),p=new Path2D();
 if(n==1)p.arc(A[0][0],A[0][1],R(0),0,7);
 else{const S=[];for(let i=0;i<n-1;i++){const a=A[Math.max(0,i-1)],b=A[i],c=A[i+1],d=A[Math.min(n-1,i+2)],m=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/Math.max(1.5,R(i)/2)));
   for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,f=(u,v,w,z)=>.5*(2*v+(w-u)*t+(2*u-5*v+4*w-z)*t2+(3*v-u-3*w+z)*t3);S.push([f(a[0],b[0],c[0],d[0]),f(a[1],b[1],c[1],d[1]),R(i)+(R(i+1)-R(i))*t])}}
  S.push([A[n-1][0],A[n-1][1],R(n-1)]);
  const m=S.length,ang=S.map((q,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(m-1,i+1)];return Math.atan2(b[1]-a[1],b[0]-a[0])}),L=[],Rt=[];
  S.forEach((q,i)=>{const nx=-Math.sin(ang[i]),ny=Math.cos(ang[i]);L.push([q[0]+nx*q[2],q[1]+ny*q[2]]);Rt.push([q[0]-nx*q[2],q[1]-ny*q[2]])});
  const cap=(q,a0)=>{for(let j=1;j<8;j++){const t=a0-Math.PI*j/8;p.lineTo(q[0]+Math.cos(t)*q[2],q[1]+Math.sin(t)*q[2])}};
  p.moveTo(...L[0]);L.forEach(q=>p.lineTo(...q));cap(S[m-1],ang[m-1]+Math.PI/2);Rt.reverse().forEach(q=>p.lineTo(...q));cap(S[0],ang[0]-Math.PI/2);p.closePath()}
 s.cache={a:A,n,z:s.size,p};return p}
// Épaisseur : stylet = pression ; souris et doigt = plus lent, plus épais
function dyn(ev){const d=drag.b;let t;if(!$('dyn').checked)return 1;
 if(ev.pointerType=='pen'&&ev.pressure>0)t=.12+.88*ev.pressure;else t=1-.65*Math.min(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)/Math.max(1,ev.timeStamp-d.t),3)/3;
 d.t=ev.timeStamp;d.x=ev.clientX;d.y=ev.clientY;d.f+=(t-d.f)*(ev.pointerType=='pen'?.5:.3);return d.f}
function brushMove(e){const s=drag.s,evs=e.getCoalescedEvents?.()||[];
 for(const ev of evs.length?evs:[e]){const l=inv(P[drag.k],world(ev)),f=s.erase?1:dyn(ev),a=s.pts.at(-1),m=[a[0]+(l[0]-a[0])*.65,a[1]+(l[1]-a[1])*.65];drag.raw=l;
  if(Math.hypot(m[0]-a[0],m[1]-a[1])*view.z<1.2)continue;s.pts.push(m);s.w.push(f)}}
function endStroke(d){const s=d.s,n=s.pts.length;if(d.raw&&n>1){s.pts.push(d.raw);s.w.push(s.w.at(-1))}
 if(s.erase)return;if(n<4){s.w=s.w.map(()=>$('dyn').checked?.9:1);return}
 const k=Math.min(8,s.w.length);for(let j=0;j<k;j++)s.w[s.w.length-1-j]*=.3+.7*j/k}
