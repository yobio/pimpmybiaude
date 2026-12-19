// Géométrie : maillage, conversions à plat <-> mockup, cadres
function poly(g,a){g.beginPath();a.forEach(q=>g.lineTo(...q));g.closePath()}
function box(l){if(l.type=='image')return[l.x,l.y,l.w,l.h];const x=l.pts.map(q=>q[0]),y=l.pts.map(q=>q[1]);return[Math.min(...x),Math.min(...y),Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)]}
function tris(p){const o=[];for(let i=1;i<p.r.length;i++){const[a,b]=[p.r[i-1],p.r[i]],q=r=>[[[r[1],r[0]],[r[3],r[4]]],[[r[2],r[0]],[r[5],r[6]]]],[A,B]=q(a),[C,D]=q(b);o.push([A,B,C],[B,D,C])}return o}
function bary(q,a,b,c){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]),u=((b[1]-c[1])*(q[0]-c[0])+(c[0]-b[0])*(q[1]-c[1]))/d,v=((c[1]-a[1])*(q[0]-c[0])+(a[0]-c[0])*(q[1]-c[1]))/d;return[u,v,1-u-v]}
function warp(g,img,p){for(const t of tris(p)){const s=t.map(v=>[v[0][0]*S,v[0][1]*S]),d=t.map(v=>v[1]);
 const M=new DOMMatrix([d[1][0]-d[0][0],d[1][1]-d[0][1],d[2][0]-d[0][0],d[2][1]-d[0][1],d[0][0],d[0][1]]).multiply(new DOMMatrix([s[1][0]-s[0][0],s[1][1]-s[0][1],s[2][0]-s[0][0],s[2][1]-s[0][1],s[0][0],s[0][1]]).inverse());
 const cx=(d[0][0]+d[1][0]+d[2][0])/3,cy=(d[0][1]+d[1][1]+d[2][1])/3;g.save();poly(g,d.map(q=>{const l=Math.hypot(q[0]-cx,q[1]-cy);return[q[0]+(q[0]-cx)/l*1.5,q[1]+(q[1]-cy)/l*1.5]}));g.clip();g.setTransform(M);g.drawImage(img,0,0);g.restore()}}
function conv(p,q,a){let best,m=-1e9;for(const t of tris(p)){const w=bary(q,t[0][a],t[1][a],t[2][a]),n=Math.min(...w);if(n>m){m=n;best=[t,w]}}return[0,1].map(i=>best[1].reduce((s,v,j)=>s+v*best[0][j][1-a][i],0))}
const fwd=(p,q)=>mode=='plat'?[q[0]+p.at[0],q[1]+p.at[1]]:conv(p,q,0),inv=(p,q)=>mode=='plat'?[q[0]-p.at[0],q[1]-p.at[1]]:conv(p,q,1);
function bounds(l,k){if(l.type!='paint')return l.piece==k?box(l):null;const a=[];for(const s of l.strokes)if(s.piece==k&&!s.erase)for(const[x,y]of s.pts){const r=s.size/2;a.push([x-r,y-r],[x+r,y+r])}return a.length?box({pts:a}):null}
const rotp=(v,c,r)=>{const s=Math.sin(r),o=Math.cos(r),x=v[0]-c[0],y=v[1]-c[1];return[c[0]+x*o-y*s,c[1]+x*s+y*o]},cen=b=>[b[0]+b[2]/2,b[1]+b[3]/2];
function handles(l,k,p){const b=bounds(l,k);if(!b)return null;const c=cen(b),r=l.rot||0,C=corners(b).map(v=>rotp(v,c,r)),Tw=fwd(p,rotp([c[0],b[1]],c,r)),Cw=fwd(p,c),d=Math.hypot(Tw[0]-Cw[0],Tw[1]-Cw[1])||1,g=34/view.z;
 return{b,c,r,C,Tw,rs:l.type!='mout',R:[Tw[0]+(Tw[0]-Cw[0])/d*g,Tw[1]+(Tw[1]-Cw[1])/d*g]}}
const corners=([x,y,w,h])=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function dot(q){const r=6/view.z;ctx.fillRect(q[0]-r,q[1]-r,2*r,2*r);ctx.strokeRect(q[0]-r,q[1]-r,2*r,2*r)}
