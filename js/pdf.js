// Écriture d'un PDF minimal (une image JPEG + du texte et des traits par page), sans dépendance
// pages : [{jpg:Uint8Array, pxw, pxh (taille en pixels du JPEG), x, y, w, h (placement en pt), ops (opérateurs PDF en plus)}]
// pw, ph : taille de la page en pt. Les textes doivent être en Latin-1 (police Helvetica, encodage WinAnsi).
function pdfBuild(pages,pw,ph){
 const en=new TextEncoder(),ch=[],xr=[],n=pages.length;let len=0;
 const put=b=>{if(typeof b=='string')b=en.encode(b);ch.push(b);len+=b.length},lat=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255);
 const obj=(i,body,data)=>{xr[i]=len;put(i+' 0 obj\n'+body+'\n');if(data){put('stream\n');put(data);put('\nendstream\n')}put('endobj\n')};
 put(new Uint8Array([37,80,68,70,45,49,46,52,10,37,226,227,207,211,10])); // %PDF-1.4 + commentaire binaire
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,`<< /Type /Pages /Count ${n} /Kids [${pages.map((_,i)=>(6+3*i)+' 0 R').join(' ')}] >>`);
 obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 pages.forEach((g,i)=>{
  obj(4+3*i,`<< /Type /XObject /Subtype /Image /Width ${g.pxw} /Height ${g.pxh} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${g.jpg.length} >>`,g.jpg);
  const s=lat(`q ${g.w.toFixed(3)} 0 0 ${g.h.toFixed(3)} ${g.x.toFixed(3)} ${g.y.toFixed(3)} cm /Im0 Do Q\n${g.ops}`);
  obj(5+3*i,`<< /Length ${s.length} >>`,s);
  obj(6+3*i,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${4+3*i} 0 R >> /Font << /F1 3 0 R >> >> /Contents ${5+3*i} 0 R >>`)});
 const no=3+3*n,xo=len;put(`xref\n0 ${no+1}\n0000000000 65535 f \n`);
 for(let i=1;i<=no;i++)put(String(xr[i]).padStart(10,'0')+' 00000 n \n');
 put(`trailer\n<< /Size ${no+1} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF\n`);
 return new Blob(ch,{type:'application/pdf'})}
const pdfText=(s,x,y,size=7)=>`BT /F1 ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${s.replace(/[\\()]/g,'\\$&')}) Tj ET\n`;
