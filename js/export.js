// Export des pièces en SVG à l'échelle 1:1
$('exp').onclick=async()=>{for(const k in P){const p=P[k],mm=v=>(v*25.4/72).toFixed(1)+'mm';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${mm(p.w)}" height="${mm(p.h)}" viewBox="0 0 ${p.w} ${p.h}"><image width="${p.w}" height="${p.h}" href="${tex(k,1.5,false).toDataURL()}"/><path d="${p.d}" fill="none" stroke="#000" stroke-width="4"/></svg>`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download='biaude_T2_'+k+'.svg';a.click();await new Promise(r=>setTimeout(r,400))}};
