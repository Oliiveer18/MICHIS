{const $=i=>document.getElementById(i),{TP,CH,sp}=Mapa,C=$('c'),g=C.getContext('2d');
/* ---- personajes ---- */
const PER={ella:{pelo:'#6b3f2a',brillo:'#8f5a3c',ropa:'#e8235b',ropa2:'#b3174a',pant:'#3f6fc4',largo:1},el:{pelo:'#3a2a26',brillo:'#5c443c',ropa:'#2f9e8f',ropa2:'#1f7a70',pant:'#4a4668',largo:0}};
const muñeco=(p,dir,f)=>sp(18,26,(R,c)=>{const b=f===1||f===3?1:0,y=b?0:1,a=f===1?1:0,d=f===3?1:0;if(dir==='izq'){c.translate(20,0);c.scale(-1,1)}
  const piel='#ffd2a6',som='#eeb285';
  if(dir==='sur'||dir==='norte'){R(p.pant,5,19,3,5-a,10,19,3,5-d);R('#fff',4,23-a,4,2,10,23-d,4,2);R(p.ropa2,4,18,10,2);
    R(p.ropa,4,12+y,10,7);R(piel,2,13+y+a,2,5,14,13+y+d,2,5);R(p.ropa,2,12+y,2,3,14,12+y,2,3);
    R(p.pelo,3,1+y,12,9,2,3+y,14,6);R(p.brillo,5,1+y,6,2);
    if(p.largo)R(p.pelo,2,8+y,3,6,13,8+y,3,6);
    if(dir==='sur'){R(piel,4,6+y,10,6);R(som,5,11+y,8,1);R(p.pelo,4,4+y,10,2,4,6+y,2,1,12,6+y,2,1);R('#2f1540',6,7+y,1,3,11,7+y,1,3);R('#ff9d8a',5,10+y,1,1,12,10+y,1,1);R(p.ropa2,8,15+y,2,2)}
    else{R(p.pelo,3,6+y,12,5);R('#ffcf33',5,12+y,8,6);R('#e09a1c',5,15+y,8,1,8,16+y,2,2)}}
  else{R(p.pant,7,19,4,5);if(b){R(p.pant,4,19,4,4,11,19,3,4);R('#fff',3,22,4,2,12,22,4,2)}else R('#fff',7,23,5,2);R(p.ropa,6,12+y,7,7);R('#ffcf33',3,12+y,4,6);R('#e09a1c',3,15+y,4,1);R(piel,8+(b?a*2-1:0),14+y,3,4);
    R(p.pelo,3,1+y,12,9);R(p.brillo,6,1+y,6,2);if(p.largo)R(p.pelo,3,9+y,4,5);R(piel,8,6+y,7,5);R(p.pelo,7,4+y,8,2,7,6+y,2,2);R('#2f1540',12,7+y,1,3);R('#ff9d8a',11,10+y,1,1)}});
const hojas={};for(const k in PER){hojas[k]={};for(const d of['sur','norte','der','izq'])hojas[k][d]=[0,1,2,3].map(f=>muñeco(PER[k],d,f))}
const mem={get(k){try{return localStorage.getItem('michis-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('michis-'+k,v)}catch(e){}}};
let quien=mem.get('quien')==='el'?'el':'ella';
const elige=k=>{quien=k;mem.set('quien',k);$('qa').setAttribute('aria-pressed',k==='ella');$('qo').setAttribute('aria-pressed',k==='el')};
[['qa','ella'],['qo','el']].forEach(([b,k])=>{$(b).querySelector('canvas').getContext('2d').drawImage(hojas[k].sur[0],2,1);$(b).onclick=()=>elige(k)});elige(quien);
/* ---- sonido ---- */
let ac;const nota=(f,t,d=.12,v=.05,k='square')=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain();o.type=k;o.frequency.value=f;a.gain.setValueAtTime(v,ac.currentTime+t);a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t+d);o.connect(a).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)};
const llegada=()=>[523,659,784,659,1047].forEach((f,i)=>{nota(f,i*.11,.16);nota(f/2,i*.11,.16,.04,'triangle')});
/* ---- sol de verdad, según la fecha y el sitio ---- */
let geo={lat:28.0726,lon:-16.6543};
function altura(t=new Date()){const r=Math.PI/180,n=t/864e5+2440587.5-2451545,l=(280.46+.9856474*n)*r,q=(357.528+.9856003*n)*r,e=l+(1.915*Math.sin(q)+.02*Math.sin(2*q))*r,o=23.439*r,dec=Math.asin(Math.sin(o)*Math.sin(e)),ra=Math.atan2(Math.cos(o)*Math.sin(e),Math.cos(e)),st=(18.697374558+24.06570982441908*n)*15*r+geo.lon*r;return Math.asin(Math.sin(geo.lat*r)*Math.sin(dec)+Math.cos(geo.lat*r)*Math.cos(dec)*Math.cos(st-ra))/r}
const PR=new URLSearchParams(location.search),PRUEBA=PR.has('prueba');
/* ---- estado: posiciones en teselas z14 ---- */
let L=0,W=190,Hh=400,yo={x:Mapa.lon2(geo.lon),y:Mapa.lat2(geo.lat)},meta={...yo},cam={...yo},sigue=true,dir='sur',paso=0,anda=false,fijo=false,jugando=false,prec=0;
const mide=()=>{const d=Math.min(3,devicePixelRatio||1),k=Math.max(2,Math.round(innerWidth*d/(innerWidth>700?300:186)));W=Math.ceil(innerWidth*d/k);Hh=Math.ceil(innerHeight*d/k);C.width=W;C.height=Hh;g.imageSmoothingEnabled=false};mide();addEventListener('resize',mide);
const di=(t,ms)=>{clearTimeout(di.t);$('say').hidden=!t;$('say').textContent=t||'';if(ms)di.t=setTimeout(()=>$('say').hidden=true,ms)};
let zAct='',zCand='',ultima=0;
function rotulos(){const h=new Date();$('hora').textContent=h.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});const z=Mapa.zona(yo.x,yo.y);
  if(jugando&&(fijo||PRUEBA)){$('calle').textContent=Mapa.calle(yo.x,yo.y);if(z&&z===zCand&&z!==zAct){zAct=z;$('zona').textContent=z;const b=document.createElement('div');b.id='ban';b.className='win';b.append('Has llegado a');const s=document.createElement('b');s.textContent=z;b.append(s);$('ban')?.remove();document.body.append(b);b.onanimationend=()=>b.remove();llegada()}zCand=z}
  else if(!fijo){const b=Mapa.lugares.get('Buzanada');if(b&&!rotulos.ya){rotulos.ya=1;meta={x:b.x,y:b.y};yo={...meta};cam={...meta}}if(jugando)$('zona').textContent=z||'Buscándote…'}
  if(Mapa.fallo)di('No llegan las calles. Mira si tienes conexión.',4000)}
/* ---- GPS ---- */
let reloj=null;const M=2158;
function gps(){if(!navigator.geolocation){di('Este navegador no da la ubicación.');return}if(reloj!==null)navigator.geolocation.clearWatch(reloj);di('Buscando dónde estás…');
  reloj=navigator.geolocation.watchPosition(p=>{const{latitude:a,longitude:o,accuracy:c}=p.coords;if(fijo&&c>70&&c>prec*1.8)return;geo={lat:a,lon:o};const n={x:Mapa.lon2(o),y:Mapa.lat2(a)},d=Math.hypot(n.x-meta.x,n.y-meta.y)*M;
    if(!fijo||d>180){yo={...n};meta=n;if(sigue)cam={...n}}else if(d>Math.min(6,c*.25)){const k=c<15?.8:.5;meta={x:meta.x+(n.x-meta.x)*k,y:meta.y+(n.y-meta.y)*k}}
    if(!fijo)di('');fijo=true;prec=c},e=>{if(e.code===1)di('Sin permiso no sé dónde estás. Actívalo en Ajustes > Privacidad > Localización > Safari, y vuelve a entrar.');else if(!fijo)di('Aún no hay señal de GPS. Prueba al aire libre.')},{enableHighAccuracy:true,maximumAge:2000,timeout:20000})}
let wl;const despierta=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&jugando){despierta();if(!PRUEBA)gps()}});
$('go').onclick=()=>{try{ac=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}jugando=true;$('ini').hidden=true;$('hud').hidden=$('bar').hidden=false;cam={...yo};despierta();if(PRUEBA)di('Modo prueba: toca el mapa para andar.',4000);else gps();rotulos()};
$('zoom').onclick=()=>{L^=1;$('zoom').textContent=L?'Ver cerca':'Ver lejos';nota(L?330:523,0)};
$('cen').onclick=()=>{sigue=true;$('cen').hidden=true;nota(660,0)};
let dedo=null;C.onpointerdown=e=>{if(jugando){dedo={x:e.clientX,y:e.clientY,c:{...cam},m:0};C.setPointerCapture(e.pointerId)}};
C.onpointermove=e=>{if(!dedo)return;const k=W/innerWidth/TP[L],dx=e.clientX-dedo.x,dy=e.clientY-dedo.y;if(Math.hypot(dx,dy)>8)dedo.m=1;if(dedo.m){sigue=false;$('cen').hidden=false;cam={x:dedo.c.x-dx*k,y:dedo.c.y-dy*k}}};
C.onpointerup=e=>{if(dedo&&!dedo.m&&PRUEBA){const k=W/innerWidth;meta={x:cam.x+(e.clientX*k-W/2)/TP[L],y:cam.y+(e.clientY*k-Hh/2)/TP[L]}}dedo=null};C.onpointercancel=()=>dedo=null;
/* ---- bucle ---- */
let antes=0,sol=PR.has('noche')?-20:PR.has('dia')?40:PR.has('tarde')?2:altura();if(!/noche|dia|tarde/.test(location.search))setInterval(()=>sol=altura(),6e4);setInterval(rotulos,1000);rotulos();
function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden||t-antes<30)return;const dt=Math.min(.1,(t-antes)/1000);antes=t;
  const dx=meta.x-yo.x,dy=meta.y-yo.y,d=Math.hypot(dx,dy)*M;anda=d>.6;if(anda){const v=Math.min(d,Math.max(1.5,PRUEBA?13:d*.9)*dt)/d;yo.x+=dx*v;yo.y+=dy*v;dir=Math.abs(dx)>Math.abs(dy)*1.1?(dx>0?'der':'izq'):dy>0?'sur':'norte';paso+=dt*7}else paso=0;
  if(!jugando){cam.x=yo.x+Math.sin(t/9000)*.05;cam.y=yo.y+Math.cos(t/11000)*.04}else if(sigue){cam.x+=(yo.x-cam.x)*Math.min(1,dt*6);cam.y+=(yo.y-cam.y)*Math.min(1,dt*6)}
  const T=TP[L],x0=Math.round(cam.x*T-W/2),y0=Math.round(cam.y*T-Hh/2);g.fillStyle='#dccf86';g.fillRect(0,0,W,Hh);
  const F=[],V=[];for(let cy=Math.floor(y0/CH);cy*CH<y0+Hh;cy++)for(let cx=Math.floor(x0/CH);cx*CH<x0+W;cx++){const q=Mapa.dame(cx,cy,L),X=cx*CH-x0,Y=cy*CH-y0;if(q){g.drawImage(q.c,X,Y);V.push([q,X,Y])}else F.push([Math.hypot(X+128-W/2,Y+128-Hh/2),cx,cy])}
  F.sort((a,b)=>a[0]-b[0]);for(const[,cx,cy]of F)if(Mapa.hazlo(cx,cy,L))break;
  const px=Math.round(yo.x*T)-x0,py=Math.round(yo.y*T)-y0,s=hojas[quien][dir][Math.floor(paso)%4];
  if(jugando){g.fillStyle='#2f154055';g.fillRect(px-7,py-2,14,4);g.fillRect(px-5,py-3,10,6);g.drawImage(s,px-10,py-25)}
  /* luz del cielo */
  const n=Math.max(0,Math.min(1,(3-sol)/11)),a=Math.max(0,1-Math.abs(sol-1)/8);if(n||a){g.globalCompositeOperation='multiply';if(a){g.fillStyle=`rgba(255,150,105,${a*.45})`;g.fillRect(0,0,W,Hh)}if(n){g.fillStyle=`rgba(72,78,168,${n*.8})`;g.fillRect(0,0,W,Hh)}g.globalCompositeOperation='source-over'}
  if(n>.45&&!L){for(const[q,X,Y]of V){g.fillStyle='#ffe58a';for(let i=0;i<q.luz.length;i+=2)g.fillRect(X+q.luz[i]-1,Y+q.luz[i+1]-1,3,3)}if(jugando){g.globalCompositeOperation='soft-light';for(const r of[46,34,22]){g.fillStyle='#ffe9a055';g.beginPath();g.arc(px,py-10,r,0,7);g.fill()}g.globalCompositeOperation='source-over'}}}
requestAnimationFrame(cuadro);window.__m=()=>({yo,meta,L});}
