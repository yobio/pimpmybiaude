// Interface : calques, groupes de boutons, initialisation
// Un nouveau calque se place sous la moütarde tant qu'elle est tout en haut
function put(l){const i=layers.indexOf(mout);layers.splice(i==layers.length-1?i:layers.length,0,l);return cur=l}
function newLayer(){return put({type:'paint',name:'Calque '+layers.length,vis:true,strokes:[]})}
const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
function list(){$('layers').replaceChildren(...[...layers].reverse().map(l=>{const d=document.createElement('div');d.className='r';
 const add=(t,f,on,tip)=>{const b=document.createElement('button');if(tip){b.innerHTML=t;b.title=b.ariaLabel=tip}else b.textContent=t;b.className=on?'on':'';b.onclick=()=>{f();list();draw()};d.append(b)};
 add(l.name,()=>cur=l,l==cur);add(ico(l.vis?'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>':'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM3 3l18 18"/>'),()=>l.vis=!l.vis,0,l.vis?'Masquer le calque':'Afficher le calque');
 add(ico('<path d="M6 15l6-6 6 6"/>'),()=>{const i=layers.indexOf(l);if(i<layers.length-1)layers.splice(i,2,layers[i+1],l)},0,'Monter le calque');
 add(ico('<path d="M6 9l6 6 6-6"/>'),()=>{const i=layers.indexOf(l);if(i>0)layers.splice(i-1,2,l,layers[i-1])},0,'Descendre le calque');
 if(l!=mout)add(ico('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),()=>{layers.splice(layers.indexOf(l),1);if(cur==l)cur=mout},0,'Supprimer le calque');return d}))}
function group(id,vals,get,set){const f=()=>{$(id).replaceChildren(...vals.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=get()==v?'on':'';b.onclick=()=>{set(v);f();draw()};return b}))};f()}
const IC={pinceau:'<path d="M20 4l-9 9"/><path d="M11 13c-3-1-6 1-6 4 0 2-1 3-2 3 4 1 8 0 8-4z"/>',gomme:'<path d="M4 16l9-9 6 6-6 6H8z"/><path d="M9 11l6 6M13 19h8"/>',
 curseur:'<path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/>',
 forme:'<path d="M5 6l14 3-3 10-10-4z"/><circle cx="5" cy="6" r="1.8"/><circle cx="19" cy="9" r="1.8"/><circle cx="16" cy="19" r="1.8"/><circle cx="6" cy="15" r="1.8"/>',
 ciseaux:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8l12 11M8.5 16L20 5"/>'};
const TOOLS=[['pinceau','Pinceau',['plat','mock']],['gomme','Gomme',['plat','mock']],['curseur','Déplacer, redimensionner, tourner',['plat','mock']],['forme','Modifier la forme (points)',['mout']],['ciseaux','Ciseaux',['plat','mock','mout']]];
function tools(){const v=TOOLS.filter(t=>t[2].includes(mode));if(!v.some(t=>t[0]==tool))tool=v[0][0];
 $('tools').replaceChildren(...v.map(([id,n])=>{const b=document.createElement('button');b.innerHTML=ico(IC[id]);b.dataset.tip=n;b.ariaLabel=n;b.className=tool==id?'on':'';b.onclick=()=>{tool=id;tools();draw()};return b}));pending=null;c.style.cursor=tool=='ciseaux'?SCISSORS:tool=='curseur'||tool=='forme'?'default':'crosshair'}
const SCISSORS="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 24 24' fill='none' stroke='%237b1328' stroke-width='2' stroke-linecap='round'><circle cx='6' cy='6' r='3'/><circle cx='6' cy='18' r='3'/><path d='M8.5 8l12 11M8.5 16L20 5'/></svg>\") 6 6, crosshair";
function groups(){
group('modes',[['plat','À plat'],['mock','Mockup'],['mout','Moütarde']],()=>mode,v=>{mode=v;mv=null;groups()});
group('sides',[['face','Face'],['dos','Zdal']],()=>side,v=>side=v);$('sides').hidden=mode=='mout';tools()}
groups();
addEventListener('keydown',e=>{if(!['Delete','Backspace'].includes(e.key)||tool!='forme'||mode!='mout'||e.target.matches('input[type=text]'))return;const i=mout.pts.indexOf(sel);if(i<0||mout.pts.length<=3)return;e.preventDefault();mout.pts.splice(i,1);sel=null;drag=null;draw()});
$('add').onclick=()=>{newLayer();list()};
$('img').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image;i.onload=()=>{const k=side=='dos'?'dos':'fg';cur={type:'image',name:f.name.slice(0,14),piece:k,vis:true,img:i,x:200,y:1400,w:500,h:500*i.height/i.width};put(cur);list();draw()};i.src=URL.createObjectURL(f);e.target.value=''};
const cl=new FontFace('Cloister','url(assets/fonts/CloisterBlack.ttf)');cl.load().then(f=>{document.fonts.add(f);font='Cloister';draw()});
$('uncut').onclick=undoCut;
addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.key=='Escape'){pending=null;draw()}if(e.key=='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undoCut()}});
