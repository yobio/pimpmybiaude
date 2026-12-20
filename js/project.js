// Sauvegarde / ouverture d'un projet (un seul fichier .biaude = archive zip) et garde-fou de fermeture de la page
//   project.json   calques, traits, découpes, réglages
//   images/N.ext   les images importées, octet pour octet comme à l'import
// S'appuie sur history.js : doc() = état du document sérialisé, commit() = nouvel état d'historique.
const FORMAT='pimpmybiaude',VERSION=1,MIME={png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',avif:'image/avif',bmp:'image/bmp'};
const EXT=Object.fromEntries(Object.entries(MIME).map(([e,m])=>[m,e]));
// <img> -> fichier d'origine. Pas stocké dans le calque : l'historique (JSON) transformerait un Blob en {}, alors que l'<img> est conservé tel quel.
const IMGBLOB=new WeakMap();
// Lit un Blob -> <img> via une URL data: (indépendant de l'origine de la page, donc aussi sous file://)
const readImg=b=>new Promise((ok,ko)=>{const r=new FileReader;r.onerror=()=>ko(Error('lecture du fichier impossible'));r.onload=()=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ko(Error('image illisible'));i.src=r.result};r.readAsDataURL(b)});

// --- « modifié » : l'état courant diffère de celui de la dernière sauvegarde / ouverture (marche aussi avec annuler/rétablir)
let savedDoc=doc();
const isDirty=()=>doc()!==savedDoc;
// Garde-fou : fermer ou recharger la page avec des modifications non enregistrées déclenche la confirmation du navigateur
// (le texte de la boîte est imposé par le navigateur, une page ne peut plus le personnaliser)
addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue=''}});

// --- Enregistrer
const cutOf=z=>({line:z.line.map(q=>[q[0],q[1]]),seed:[z.seed[0],z.seed[1]]}); // sans le cache de masque
// Copie synchrone de l'état courant (le zip est construit ensuite en asynchrone : on ne lit pas un document qui bouge)
function projectModel(){
 const files=[],ids=new Map(),L=[];
 for(const l of layers){
  if(l.type=='image'){const b=IMGBLOB.get(l.img);if(!b)throw Error("fichier d'origine introuvable pour l'image « "+l.name+" »");
   let f=ids.get(b);if(!f){f='images/'+(ids.size+1)+'.'+(EXT[b.type]||'bin');ids.set(b,f);files.push({name:f,blob:b})}
   L.push({type:'image',name:l.name,piece:l.piece,vis:l.vis,x:l.x,y:l.y,w:l.w,h:l.h,rot:l.rot||0,file:f})}
  else if(l.type=='mout')L.push({type:'mout',name:l.name,piece:l.piece,vis:l.vis,pts:l.pts.map(q=>[q[0],q[1]]),rot:l.rot||0,cuts:l.cuts.map(cutOf)});
  else L.push({type:'paint',name:l.name,vis:l.vis,strokes:l.strokes.map(t=>({piece:t.piece,color:t.color,size:t.size,erase:!!t.erase,pts:t.pts.map(q=>[q[0],q[1]]),w:t.w?.map(v=>+v.toFixed(3))}))})}
 const cuts={},ui={};for(const k in P)cuts[k]=P[k].cuts.map(cutOf);for(const id of FIELDS)ui[id]=$(id).value;
 return{json:{format:FORMAT,version:VERSION,taille:SIZE,saved:new Date().toISOString(),ui,cur:layers.indexOf(cur),layers:L,cuts},files}}
async function projectBytes(m){
 const files=[{name:'project.json',data:new TextEncoder().encode(JSON.stringify(m.json)),deflate:true}];
 for(const f of m.files)files.push({name:f.name,data:new Uint8Array(await f.blob.arrayBuffer())});
 return zipMake(files)}
async function saveProject(){
 if(drag)return;let m,d0;
 try{m=projectModel();d0=doc()}catch(err){return alert('Sauvegarde impossible : '+err.message)}
 try{const b=new Blob([await projectBytes(m)],{type:'application/octet-stream'}),a=document.createElement('a'),d=new Date(),p=n=>String(n).padStart(2,'0');
  a.href=URL.createObjectURL(b);a.download=`biaude_${SIZE}_${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}_${p(d.getHours())}h${p(d.getMinutes())}.biaude`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  savedDoc=d0}catch(err){alert('Sauvegarde impossible : '+err.message)}}

// --- Ouvrir
const num=(v,def)=>Number.isFinite(v)?v:def;
const cleanPts=a=>{if(!Array.isArray(a)||a.some(q=>!Array.isArray(q)||!Number.isFinite(q[0])||!Number.isFinite(q[1])))throw Error('coordonnées invalides');return a.map(q=>[q[0],q[1]])};
const cleanCut=z=>{if(!z||typeof z!='object')throw Error('découpe invalide');const line=cleanPts(z.line);if(line.length<2)throw Error('découpe invalide');return{line,seed:cleanPts([z.seed])[0]}};
async function openProject(file){
 const z=await zipRead(await file.arrayBuffer()),raw=z['project.json'];
 if(!raw)throw Error("project.json introuvable : ce n'est pas un projet PimpMyBiaude");
 const j=JSON.parse(new TextDecoder().decode(raw));
 if(j.format!=FORMAT)throw Error("ce fichier n'est pas un projet PimpMyBiaude");
 if(j.version>VERSION)throw Error('projet créé avec une version plus récente de PimpMyBiaude');
 if(j.taille&&j.taille!=SIZE)throw Error('projet en taille '+j.taille+' : seule la taille '+SIZE+' est disponible');
 if(!Array.isArray(j.layers)||j.layers.filter(l=>l.type=='mout').length!=1)throw Error('structure du projet invalide');
 // tout est construit à part puis installé d'un bloc : un fichier défectueux ne laisse jamais l'application à moitié chargée
 const L=[];
 for(const o of j.layers){
  if(o.type=='image'){const d=z[o.file];if(!d)throw Error('image manquante dans le projet : '+o.file);if(!(o.piece in P))throw Error('pièce inconnue : '+o.piece);
   const blob=new Blob([d],{type:MIME[o.file.split('.').pop()]||''}),img=await readImg(blob);IMGBLOB.set(img,blob);
   L.push({type:'image',name:String(o.name),piece:o.piece,vis:!!o.vis,img,x:num(o.x,0),y:num(o.y,0),w:num(o.w,100),h:num(o.h,100),rot:num(o.rot,0)})}
  else if(o.type=='mout'){if(!(o.piece in P))throw Error('pièce inconnue : '+o.piece);L.push({...mout,name:String(o.name),piece:o.piece,vis:!!o.vis,pts:cleanPts(o.pts),rot:num(o.rot,0),cuts:(o.cuts||[]).map(cleanCut),isMout:1})}
  else if(o.type=='paint')L.push({type:'paint',name:String(o.name),vis:!!o.vis,strokes:o.strokes.filter(t=>t.piece in P&&t.pts.length).map(t=>({piece:t.piece,color:String(t.color),size:num(t.size,10),erase:!!t.erase,pts:cleanPts(t.pts),w:Array.isArray(t.w)?t.w.map(v=>Math.max(.05,Math.min(1.5,+v||1))):undefined}))});
  else throw Error('type de calque inconnu : '+o.type)}
 const cuts={};for(const k in P)cuts[k]=((j.cuts||{})[k]||[]).map(cleanCut);
 const ui={};for(const id of FIELDS)if(typeof(j.ui||{})[id]=='string')ui[id]=j.ui[id];
 // installation (le calque moütarde doit rester l'objet global `mout`)
 layers=L.map(l=>{if(!l.isMout)return l;delete l.isMout;return Object.assign(mout,l)});
 cur=layers[j.cur]||layers.find(l=>l.type=='paint')||mout;
 for(const k in P)P[k].cuts=cuts[k];for(const id in ui)$(id).value=ui[id];
 pending=fall=drag=sel=mv=null;hist=[];hi=-1;commit();savedDoc=doc(); // l'historique repart de zéro : on n'annule pas au-delà du projet ouvert
 list();draw()}
$('save').onclick=saveProject;$('open').onclick=()=>$('proj').click();
$('proj').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(isDirty()&&!confirm('Les modifications non enregistrées seront perdues. Ouvrir quand même ce projet ?'))return;
 try{await openProject(f)}catch(err){alert('Impossible d’ouvrir ce projet : '+err.message)}};
// Ctrl/⌘ + S enregistre (au lieu de « Enregistrer la page » du navigateur)
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()=='s'){e.preventDefault();saveProject()}});
