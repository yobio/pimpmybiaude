// Photos, patrons (pièces à plat) et calage sur le mockup
const SIZE='T2'; // taille du patron (seule T2 existe pour l'instant) : utilisée dans les noms de fichiers et les projets sauvegardés
const PH={face:new Image,dos:new Image};PH.face.src="assets/img/face.webp";PH.dos.src="assets/img/zdal.webp";
const BACK="M0 935.433L56.693 2777.953H1587.402L1644.094 935.433C1445.669 935.433 1445.669 226.772 1445.669 226.772L1048.819 0H595.276L198.425 226.772C198.425 226.772 198.425 935.433 0 935.433Z";
// lignes : [y à plat, x gauche, x droit, mockup xg, yg, xd, yd]
const mir=r=>r.map(a=>[a[0],a[1],a[2],W-a[5],a[6],W-a[3],a[4]]);
const SL="M250 0H350L600 250L470 1750H130L0 250Z",slr=[[0,250,350,575,215,625,200],[250,0,600,490,330,665,560],[1750,130,470,428,1270,600,1300]];
const P={
dos:{n:'Zdal',side:'dos',w:1644,h:2778,at:[650,0],d:BACK,r:[[0,595,1049,860,20,1075,20],[227,198,1446,570,205,1365,205],[581,173,1471,600,600,1335,600],[935,0,1644,645,810,1295,810],[2778,57,1587,620,1895,1315,1895]]},
dg:{n:'Manche G (dos)',side:'dos',s:1,w:600,h:1750,at:[0,200],d:SL,r:slr},
dd:{n:'Manche D (dos)',side:'dos',s:1,w:600,h:1750,at:[2350,200],d:SL,r:mir(slr)},
fg:{n:'Devant gauche',side:'face',w:820,h:2778,at:[650,0],d:"M520 0L150 130Q150 900 0 900L30 2778H800V900L600 0Z",r:[[0,520,600,760,80,855,45],[130,150,650,610,200,860,200],[900,0,800,650,810,940,810],[2778,30,800,625,1900,942,1920]]},
fd:{n:'Devant droit',side:'face',w:820,h:2778,at:[1520,0],d:"M300 0L670 130Q670 900 820 900L790 2778H20V900L220 0Z",r:[[0,220,300,1080,45,1180,80],[130,170,670,1075,200,1340,200],[900,20,820,990,810,1290,810],[2778,20,790,992,1920,1305,1900]]},
mg:{n:'Manche G (face)',side:'face',s:1,w:600,h:1750,at:[0,200],d:SL,r:slr},
md:{n:'Manche D (face)',side:'face',s:1,w:600,h:1750,at:[2390,200],d:SL,r:mir(slr)}};
for(const k in P){const p=P[k];p.path=new Path2D(p.d);p.cuts=[];p.r=p.r.map(a=>[...a])}
const mout={type:'mout',name:'Moütarde',piece:'dos',vis:true,rot:0,cuts:[],pts:[[370,720],[1270,720],[1270,1250],[370,1250]]};
