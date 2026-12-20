// Export des pièces à l'échelle 1:1 : fichiers SVG, ou un PDF découpé en pages A4 à assembler
// L'unité des pièces est le point (1/72 po) : 1 unité = 1 pt du PDF, donc l'échelle 1:1 est exacte par construction.
$('exp').onclick=async()=>{for(const k in P){const p=P[k],mm=v=>(v*25.4/72).toFixed(1)+'mm';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${mm(p.w)}" height="${mm(p.h)}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="${tex(k,1.5,false).toDataURL()}"/><path d="${p.d}" fill="none" stroke="#000" stroke-width="4"/></svg>`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download='biaude_'+SIZE+'_'+k+'.svg';a.click();await new Promise(r=>setTimeout(r,400))}};

const A4W=595.276,A4H=841.89,MG=28.346,OV=28.346; // page A4 en pt ; marge d'impression 10 mm ; recouvrement entre pages voisines 10 mm
const DPI=150,MAXPX=16e6; // résolution visée ; plafond de pixels d'une pièce entière (iOS/Safari refusent les canvas plus grands)
$('a4sel').append(new Option('Toutes les pièces','all'),...Object.entries(P).map(([k,p])=>new Option(p.n,k)));
async function exportA4(){
 const btn=$('expa4'),label=btn.textContent,ks=Object.keys(P).filter(k=>$('a4sel').value=='all'||k==$('a4sel').value),Wp=A4W-2*MG,Hp=A4H-2*MG,tiles=[];
 btn.disabled=true;
 try{
  for(const k of ks){const p=P[k],kk=Math.min(DPI/72,Math.sqrt(MAXPX/(p.w*p.h))),big=tex(k,kk,false),
    nc=Math.max(1,Math.ceil((p.w-Wp)/(Wp-OV))+1),nr=Math.max(1,Math.ceil((p.h-Hp)/(Hp-OV))+1);
   for(let r=0;r<nr;r++)for(let c=0;c<nc;c++){
    btn.textContent=`${p.n} : ${r*nc+c+1}/${nr*nc}…`;await new Promise(f=>setTimeout(f)); // laisse le navigateur rafraîchir l'écran
    const x0=c*(Wp-OV),y0=r*(Hp-OV),cv=mk(Math.ceil(Wp*kk),Math.ceil(Hp*kk)),g=cv.getContext('2d',{willReadFrequently:true}),sx=cv.width/Wp,sy=cv.height/Hp;
    g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
    g.drawImage(big,x0*kk,y0*kk,Wp*kk,Hp*kk,0,0,cv.width,cv.height); // la fenêtre de la pièce visible sur cette page
    g.setTransform(sx,0,0,sy,-x0*sx,-y0*sy);g.lineWidth=2;g.strokeStyle='#000';g.stroke(p.path);g.setTransform(1,0,0,1,0,0);
    const px=new Uint32Array(g.getImageData(0,0,cv.width,cv.height).data.buffer);let any=false;for(let i=0;i<px.length;i++)if(px[i]!==0xFFFFFFFF){any=true;break}
    if(!any)continue; // page entièrement blanche : on ne l'imprime pas
    const jpg=new Uint8Array(await(await new Promise(f=>cv.toBlob(f,'image/jpeg',.92))).arrayBuffer());
    tiles.push({k,r,c,nr,nc,jpg,pxw:cv.width,pxh:cv.height})}}
  if(!tiles.length)throw Error('rien à imprimer');
  const T=tiles.length,pages=tiles.map((t,i)=>{
   const corner=(x,y,a,b)=>`${x+a*2} ${y} m ${x+a*9} ${y} l S ${x} ${y+b*2} m ${x} ${y+b*9} l S\n`; // repères de coupe aux 4 coins de la zone imprimée
   const ops='0.5 w 0 G\n'+corner(MG,MG,-1,-1)+corner(A4W-MG,MG,1,-1)+corner(MG,A4H-MG,-1,1)+corner(A4W-MG,A4H-MG,1,1)
    +'0.7 w 28.346 18 m 311.811 18 l S 28.346 15.5 m 28.346 20.5 l S 311.811 15.5 m 311.811 20.5 l S\n' // barre de contrôle de 100 mm
    +pdfText(`Biaude ${SIZE} - ${P[t.k].n} - page ${i+1}/${T} (ligne ${t.r+1}/${t.nr}, colonne ${t.c+1}/${t.nc})`,MG,A4H-MG+9,8)
    +pdfText('Imprimer à 100 % (taille réelle), sans « ajuster à la page ». Cette barre doit mesurer exactement 100 mm.',MG,8,7);
   return{jpg:t.jpg,pxw:t.pxw,pxh:t.pxh,x:MG,y:A4H-MG-Hp,w:Wp,h:Hp,ops}});
  const a=document.createElement('a');a.href=URL.createObjectURL(pdfBuild(pages,A4W,A4H));a.download='biaude_'+SIZE+'_A4'+($('a4sel').value=='all'?'':'_'+$('a4sel').value)+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }catch(err){alert('Export A4 impossible : '+err.message)}
 btn.textContent=label;btn.disabled=false}
$('expa4').onclick=exportA4;
