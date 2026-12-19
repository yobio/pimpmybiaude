// Interface : calques, groupes de boutons, initialisation
function newLayer(){const l={type:'paint',name:'Calque '+layers.length,vis:true,strokes:[]};layers.push(l);return cur=l}
function list(){$('layers').replaceChildren(...[...layers].reverse().map(l=>{const d=document.createElement('div');d.className='r';
 const add=(t,f,on)=>{const b=document.createElement('button');b.textContent=t;b.className=on?'on':'';b.onclick=()=>{f();list();draw()};d.append(b)};
 add(l.name,()=>cur=l,l==cur);add(l.vis?'Masquer':'Afficher',()=>l.vis=!l.vis);
 add('Monter',()=>{const i=layers.indexOf(l);if(i<layers.length-1)layers.splice(i,2,layers[i+1],l)});
 if(l!=mout)add('Supprimer',()=>{layers.splice(layers.indexOf(l),1);if(cur==l)cur=mout});return d}))}
function group(id,vals,get,set){const f=()=>{$(id).replaceChildren(...vals.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.className=get()==v?'on':'';b.onclick=()=>{set(v);f();draw()};return b}))};f()}
function groups(){
group('modes',[['plat','À plat'],['mock','Mockup']],()=>mode,v=>{mode=v;groups()});
group('sides',[['face','Face'],['dos','Zdal']],()=>side,v=>side=v);
group('tools',[['pinceau','Pinceau'],['gomme','Gomme'],['curseur','Curseur'],['forme','Forme'],['ciseaux','Ciseaux']],()=>tool,v=>{tool=v;groups()})}
groups();
let sel=null;addEventListener('keydown',e=>{if(!['Delete','Backspace'].includes(e.key)||tool!='forme'||side!='dos'||e.target.matches('input[type=text]'))return;const i=mout.pts.indexOf(sel);if(i<0||mout.pts.length<=3)return;e.preventDefault();mout.pts.splice(i,1);sel=null;drag=null;draw()});
$('add').onclick=()=>{newLayer();list()};
$('img').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image;i.onload=()=>{const k=side=='dos'?'dos':'fg';cur={type:'image',name:f.name.slice(0,14),piece:k,vis:true,img:i,x:200,y:1400,w:500,h:500*i.height/i.width};layers.push(cur);list();draw()};i.src=URL.createObjectURL(f);e.target.value=''};
const cl=new FontFace('Cloister','url(assets/fonts/CloisterBlack.ttf)');cl.load().then(f=>{document.fonts.add(f);font='Cloister';draw()});
$('uncut').onclick=()=>{for(const k in P)P[k].cuts=[];draw()};
