// Archive zip minimale (écriture + lecture), sans dépendance : sert de format de projet (.biaude)
// Méthodes gérées : 0 (stockée) et 8 (deflate, via CompressionStream / DecompressionStream du navigateur).
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
const deflate=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
// files : [{name, data:Uint8Array, deflate?:bool}] -> Uint8Array (fichier zip)
async function zipMake(files){
 const en=new TextEncoder(),out=[],cen=[],d=new Date();let off=0;
 const dt=((d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate())&0xffff,tm=(d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1)&0xffff;
 for(const f of files){
  let data=f.data,meth=0;if(f.deflate&&typeof CompressionStream=='function'){const z=await deflate(f.data,CompressionStream);if(z.length<data.length){data=z;meth=8}}
  const nm=en.encode(f.name),crc=crc32(f.data),h=new DataView(new ArrayBuffer(30));
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,meth,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);
  const e=new DataView(new ArrayBuffer(46)); // entrée du répertoire central
  e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,meth,true);e.setUint16(12,tm,true);e.setUint16(14,dt,true);
  e.setUint32(16,crc,true);e.setUint32(20,data.length,true);e.setUint32(24,f.data.length,true);e.setUint16(28,nm.length,true);e.setUint32(42,off,true);
  out.push(new Uint8Array(h.buffer),nm,data);cen.push(new Uint8Array(e.buffer),nm);off+=30+nm.length+data.length}
 const cs=cen.reduce((s,a)=>s+a.length,0),z=new DataView(new ArrayBuffer(22));
 if(off+cs>0xffffffff||files.length>0xffff)throw Error('projet trop volumineux pour une archive zip classique');
 z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,cs,true);z.setUint32(16,off,true);
 return new Blob([...out,...cen,new Uint8Array(z.buffer)]).arrayBuffer().then(b=>new Uint8Array(b))}
// ArrayBuffer -> {nom: Uint8Array}
async function zipRead(buf){
 const u=new Uint8Array(buf),v=new DataView(buf),de=new TextDecoder;let e=u.length-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;
 if(e<0)throw Error("ce fichier n'est pas une archive zip");
 const n=v.getUint16(e+10,true),out={};let p=v.getUint32(e+16,true);
 for(let i=0;i<n;i++){if(v.getUint32(p,true)!=0x02014b50)throw Error('archive zip corrompue');
  const meth=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=de.decode(u.subarray(p+46,p+46+nl));
  p+=46+nl+xl+cl;const s=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true);let d=u.subarray(s,s+cs);
  if(meth==8){if(typeof DecompressionStream!='function')throw Error('ce navigateur ne sait pas décompresser cette archive');d=await deflate(d,DecompressionStream)}
  else if(meth!=0)throw Error('méthode de compression zip non gérée ('+meth+')');
  out[name]=d}
 return out}
