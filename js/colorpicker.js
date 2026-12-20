// Sélecteur de couleur personnalisé : couleurs du design, palette, HSV, RGB, HSL, hexadécimal et pipette
const hex2rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d)h=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4;return[h*60,M?d/M:0,M]}
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return(v-v*s*Math.max(0,Math.min(k,4-k,1)))*255};return[f(5),f(3),f(1)]}
function rgb2hsl(r,g,b){const[h,s,v]=rgb2hsv(r,g,b),l=v*(1-s/2);return[h,l&&l<1?(v-l)/Math.min(l,1-l):0,l]}
const hsl2rgb=(h,s,l)=>{const v=l+s*Math.min(l,1-l);return hsv2rgb(h,v?2*(1-l/v):0,v)};
const el=(t,cls,x)=>{const e=document.createElement(t);if(cls)e.className=cls;if(x!=null)e.textContent=x;return e};
let st={h:0,s:0,v:0},inp=null,btn=null,tab=0,ups=[],pip=false;
const CP=el('div');CP.id='cp';CP.hidden=true;
CP.innerHTML=`<div class="cp-top"><div class="cp-prev"><i id="cp-old"></i><i id="cp-new"></i></div><input id="cp-hex" type="text" maxlength="7" aria-label="Code hexadécimal" spellcheck="false"><button type="button" id="cp-pip" title="Pipette" aria-label="Pipette">${ico('<path d="M19 3l2 2-3 3-2-2z"/><path d="M16 6l-9 9-3 5 5-3 9-9"/>')}</button></div>
<div class="cp-lab">Couleurs du design</div><div id="cp-design" class="cp-sw"></div><div id="cp-tabs" class="cp-tabs"></div><div id="cp-body"></div>`;
document.body.append(CP);
const rgb=()=>hsv2rgb(st.h,st.s,st.v);
function setRGB(r,g,b){const[h,s,v]=rgb2hsv(r,g,b);st={h:s>.001&&v>.001?h:st.h,s,v};apply()}
const setHex=x=>{x=x.trim().replace(/^#?/,'#').toLowerCase();if(/^#[0-9a-f]{6}$/.test(x))setRGB(...hex2rgb(x))};
const fire=t=>inp&&inp.dispatchEvent(new Event(t,{bubbles:true}));
function apply(){inp.value=rgb2hex(...rgb());fire('input');refresh()}
function refresh(){const x=rgb2hex(...rgb());$('cp-new').style.background=x;if(document.activeElement!=$('cp-hex'))$('cp-hex').value=x;ups.forEach(f=>f())}
// Couleurs principales du design : tissu, moütarde, texte, traits de pinceau les plus utilisés, couleurs dominantes des images
function imgColors(im){if(!im.complete||!im.naturalWidth)return[];if(!im._dom){const t=mk(24,24),g=t.getContext('2d'),m=new Map();g.drawImage(im,0,0,24,24);const d=g.getImageData(0,0,24,24).data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]>128){const k=(d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4;m.set(k,(m.get(k)||0)+1)}
  im._dom=[...m].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>rgb2hex((k>>8)*17,(k>>4&15)*17,(k&15)*17))}return im._dom}
function designColors(){const w=new Map(),add=(h,n)=>w.set(h,(w.get(h)||0)+n);add($('dye').value,1e6);add($('mc').value,9e5);add('#ffffff',8e5);
 for(const l of layers){if(l.type=='paint')for(const s of l.strokes)if(!s.erase)add(s.color,s.pts.length*s.size);if(l.type=='image')imgColors(l.img).forEach(h=>add(h,5e5))}
 return[...w].sort((a,b)=>b[1]-a[1]).slice(0,14).map(a=>a[0])}
const sw=(h,f)=>{const b=el('button','cp-s');b.type='button';b.style.background=h;b.title=h;b.onclick=()=>f(h);return b};
function slider(label,max,get,set,grad){const row=el('label','cp-row'),r=el('input'),n=el('input');row.append(el('span',0,label),r,n);r.type='range';n.type='number';r.max=n.max=max;r.min=n.min=0;r.step=n.step=1;
 r.oninput=()=>set(+r.value);n.onchange=()=>set(Math.max(0,Math.min(max,+n.value||0)));ups.push(()=>{r.value=n.value=Math.round(get());r.style.background=grad()});return row}
const rgbCss=(i,a,b)=>{const c=rgb(),x=[...c],y=[...c];x[i]=a;y[i]=b;return`linear-gradient(90deg,rgb(${x}),rgb(${y}))`};
function buildTab(){const B=$('cp-body');B.replaceChildren();ups=[];
 [...$('cp-tabs').children].forEach((b,i)=>b.className=i==tab?'on':'');
 if(tab==0){const g=el('div','cp-sw cp-pal');for(const l of[.9,.75,.6,.45,.3])for(let h=0;h<360;h+=30)g.append(sw(rgb2hex(...hsl2rgb(h,.8,l)),setHex));
  for(let i=0;i<12;i++)g.append(sw(rgb2hex(...Array(3).fill(i*255/11)),setHex));B.append(g)}
 if(tab==1){const w=el('div','cp-sv'),cv=el('canvas'),mk_=el('i');cv.width=240;cv.height=140;w.append(cv,mk_);B.append(w);
  const pick=e=>{const r=cv.getBoundingClientRect();st.s=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));st.v=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));apply()};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pick(e);cv.onpointermove=pick};cv.onpointerup=()=>cv.onpointermove=null;
  ups.push(()=>{const g=cv.getContext('2d'),a=g.createLinearGradient(0,0,240,0),b=g.createLinearGradient(0,0,0,140);g.fillStyle=`hsl(${st.h},100%,50%)`;g.fillRect(0,0,240,140);
   a.addColorStop(0,'#fff');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,240,140);b.addColorStop(0,'#0000');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,240,140);
   mk_.style.left=st.s*100+'%';mk_.style.top=(1-st.v)*100+'%'});
  const hue='linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)';
  B.append(slider('T',360,()=>st.h,v=>{st.h=v;apply()},()=>hue),
   slider('S',100,()=>st.s*100,v=>{st.s=v/100;apply()},()=>`linear-gradient(90deg,${rgb2hex(...hsv2rgb(st.h,0,st.v))},${rgb2hex(...hsv2rgb(st.h,1,st.v))})`),
   slider('V',100,()=>st.v*100,v=>{st.v=v/100;apply()},()=>`linear-gradient(90deg,#000,${rgb2hex(...hsv2rgb(st.h,st.s,1))})`))}
 if(tab==2)B.append(...['R','G','B'].map((n,i)=>slider(n,255,()=>rgb()[i],v=>{const c=rgb();c[i]=v;setRGB(...c)},()=>rgbCss(i,0,255))));
 if(tab==3){const hsl=()=>{const[h,s,l]=rgb2hsl(...rgb());return[st.h,s,l]},set=(i,v)=>{const a=hsl();a[i]=v;setRGB(...hsl2rgb(...a))},hue='linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)';
  B.append(slider('T',360,()=>hsl()[0],v=>{st.h=v;set(0,v)},()=>hue),slider('S',100,()=>hsl()[1]*100,v=>set(1,v/100),()=>`linear-gradient(90deg,${rgb2hex(...hsl2rgb(st.h,0,hsl()[2]))},${rgb2hex(...hsl2rgb(st.h,1,hsl()[2]))})`),
   slider('L',100,()=>hsl()[2]*100,v=>set(2,v/100),()=>`linear-gradient(90deg,#000,${rgb2hex(...hsl2rgb(st.h,hsl()[1],.5))},#fff)`))}
 refresh()}
['Palette','HSV','RGB','HSL'].forEach((t,i)=>{const b=el('button',0,t);b.type='button';b.onclick=()=>{tab=i;buildTab()};$('cp-tabs').append(b)});
function place(){if(innerWidth<=700){CP.style.left=CP.style.top='';return}const r=btn.getBoundingClientRect();CP.style.left=Math.max(8,Math.min(r.left,innerWidth-CP.offsetWidth-8))+'px';CP.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-CP.offsetHeight-8))+'px'}
function openPicker(i,b){inp=i;btn=b;const x=i.value;st={h:0,s:0,v:0};const[h,s,v]=rgb2hsv(...hex2rgb(x));st={h,s,v};$('cp-old').style.background=x;
 $('cp-design').replaceChildren(...designColors().map(h=>sw(h,setHex)));CP.hidden=false;buildTab();place()}
const closePicker=()=>{if(!CP.hidden){fire('change');CP.hidden=true;inp=null}};
// Pipette : celle du navigateur si elle existe (n'importe où à l'écran), sinon loupe sur le canevas (doigt ou souris)
const LP=el('canvas'),LB=el('b');LP.id='loupe';LB.id='loupe-hex';LP.width=LP.height=110;LP.hidden=LB.hidden=true;document.body.append(LP,LB);let lastPix=null;
function loupe(e){const r=c.getBoundingClientRect(),x=Math.round(e.clientX-r.left),y=Math.round(e.clientY-r.top),n=11,d=c.getContext('2d').getImageData(x-5,y-5,n,n).data,g=LP.getContext('2d'),u=LP.width/n,
  col=i=>rgb2hex(...[0,1,2].map(k=>d[i+k]*d[i+3]/255+255*(1-d[i+3]/255)));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){g.fillStyle=col((j*n+i)*4);g.fillRect(i*u,j*u,u+.5,u+.5)}
 g.strokeStyle='#000a';g.lineWidth=1.5;g.strokeRect(5*u+1,5*u+1,u-2,u-2);g.strokeStyle='#fff';g.strokeRect(5*u-1,5*u-1,u+2,u+2);
 lastPix=col((5*n+5)*4);LP.style.borderColor=LB.style.borderColor=lastPix;LB.textContent=lastPix;
 const up=e.clientY>200,top=up?e.clientY-192:e.clientY+70;LP.style.left=Math.max(4,Math.min(innerWidth-126,e.clientX-61))+'px';LP.style.top=top+'px';LB.style.left=e.clientX+'px';LB.style.top=top+128+'px';LP.hidden=LB.hidden=false}
const stopLoupe=()=>{LP.hidden=LB.hidden=true};
function endPipette(hex){pip=false;stopLoupe();tools();if(hex)setHex(hex);CP.hidden=false;place()}
$('cp-pip').onclick=async()=>{if(window.EyeDropper){CP.hidden=true;try{setHex((await new EyeDropper().open()).sRGBHex)}catch{}CP.hidden=false;place();return}
 CP.hidden=true;pip=true;c.style.cursor='crosshair';note_('Glisse sur le dessin, relâche pour choisir')};
for(const t of['pointerdown','pointermove'])c.addEventListener(t,e=>{if(!pip)return;e.stopImmediatePropagation();e.preventDefault();if(t=='pointerdown')c.setPointerCapture(e.pointerId);loupe(e)},true);
c.addEventListener('pointerup',e=>{if(!pip||LP.hidden)return;e.stopImmediatePropagation();endPipette(lastPix)},true);
c.addEventListener('pointercancel',()=>{if(pip)stopLoupe()},true);
$('cp-hex').oninput=e=>setHex(e.target.value);
CP.addEventListener('pointerup',()=>fire('change'));CP.addEventListener('change',()=>fire('change'));
document.addEventListener('pointerdown',e=>{if(!CP.hidden&&!CP.contains(e.target)&&!btn.contains(e.target))closePicker()});
addEventListener('keydown',e=>{if(e.key=='Escape'){if(pip){pip=false;stopLoupe();tools()}closePicker()}});
document.querySelectorAll('input[type=color]').forEach(i=>{const v=i.value;i.type='hidden';i.value=v;const b=el('button','cp-btn');b.type='button';b.setAttribute('aria-label','Choisir une couleur');i.after(b);
 const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),paint=()=>b.style.background=d.get.call(i);
 Object.defineProperty(i,'value',{get(){return d.get.call(i)},set(x){d.set.call(i,x);paint()},configurable:true});paint();b.onclick=()=>CP.hidden||inp!=i?openPicker(i,b):closePicker()});
