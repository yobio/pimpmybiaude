// Démarrage
document.querySelector('aside').oninput=draw;new ResizeObserver(draw).observe(c);PH.face.onload=PH.dos.onload=draw;document.fonts.load('40px UnifrakturMaguntia').then(draw);list();
