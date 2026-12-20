// Texture d'une pièce : teinture, calques, découpe
function keep(p,g){ // zone conservée après découpe
 g.clip(p.path);const f=(p.s?$('slv'):$('len')).value/100;g.beginPath();g.rect(0,0,p.w,p.h*f);g.clip()}
function content(k,g){const p=P[k];
 for(const l of layers){if(!l.vis)continue;const t=mk(p.w*S,p.h*S),x=t.getContext('2d');x.scale(g.k,g.k);
  t.width=p.w*g.k;t.height=p.h*g.k;x.scale(g.k,g.k);
  if(l.type=='paint')for(const s of l.strokes){if(s.piece!=k)continue;x.globalCompositeOperation=s.erase?'destination-out':'source-over';x.strokeStyle=s.color;x.lineWidth=s.size;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(...s.pts[0]);for(const q of s.pts)x.lineTo(...q);x.stroke()}
  else if(l.piece==k){x.save();spin(x,l);if(l.type=='image')x.drawImage(l.img,l.x,l.y,l.w,l.h);else drawMout(x,l,g.k);x.restore()}
  g.g.drawImage(t,0,0,p.w,p.h)}}
// Moütarde dessinée dans son propre calque (formes, texte adapté à la taille, découpes)
function drawMout(x,l,sc=.5){const[a,b,w,h]=box({pts:l.pts});x.fillStyle=$('mc').value;poly(x,l.pts);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
 const fit=(s,max,y)=>{x.font='100px "'+font+'"';const size=Math.min(max,w*.88/Math.max(1,x.measureText(s).width)*100);x.font=size+'px "'+font+'"';x.fillText(s,a+w/2,b+h*y)};
 fit($('bq').value,h*.55,.36);fit($('nm').value,Math.min(130,h*.28),.77);
 x.globalCompositeOperation='destination-out';for(const z of l.cuts){const T=mtarget();x.drawImage(cutMask(T,z,sc),T.ox,T.oy,T.w,T.h)}x.globalCompositeOperation='source-over'}
const spin=(x,l)=>{const[a,b,w,h]=box(l);x.translate(a+w/2,b+h/2);x.rotate(l.rot||0);x.translate(-a-w/2,-b-h/2)};
function tex(k,k2=S,dye=true){const p=P[k],c=mk(p.w*k2,p.h*k2),g=c.getContext('2d');g.scale(k2,k2);g.save();keep(p,g);
 if(dye){g.fillStyle=$('dye').value;g.fillRect(0,0,p.w,p.h)}content(k,{g,k:k2});
 g.globalCompositeOperation='destination-out';for(const z of p.cuts){const T=ptarget(k);g.drawImage(cutMask(T,z,k2),T.ox,T.oy,T.w,T.h)}g.restore();return c}
