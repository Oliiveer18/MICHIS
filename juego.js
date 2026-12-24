{const $=i=>document.getElementById(i),{TP,CH,sp}=Mapa,C=$('c'),g=C.getContext('2d');
/* ---- personajes ---- */
const mem={get(k){try{return localStorage.getItem('michis-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('michis-'+k,v)}catch(e){}}};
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
let quien=mem.get('quien')==='el'?'el':'ella';
const elige=k=>{quien=k;mem.set('quien',k);$('qa').setAttribute('aria-pressed',k==='ella');$('qo').setAttribute('aria-pressed',k==='el')};
[['qa','ella'],['qo','el']].forEach(([b,k])=>{$(b).querySelector('canvas').getContext('2d').drawImage(hojas[k].sur[0],2,1);$(b).onclick=()=>elige(k)});elige(quien);
/* ---- sonido ---- */
let ac;const nota=(f,t,d=.12,v=.05,k='square')=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain();o.type=k;o.frequency.value=f;a.gain.setValueAtTime(v,ac.currentTime+t);a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t+d);o.connect(a).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+d)};
/* música propia, sintetizada: ocho compases que se repiten, más lenta de noche */
const HZ=n=>440*2**((n-69)/12),MEL=[76,0,79,0,81,79,76,0,74,0,76,72,0,0,67,0,69,0,72,0,76,74,72,0,74,0,0,71,67,0,0,0, 76,0,79,0,84,83,79,0,81,0,79,76,0,0,74,0,72,0,74,76,0,72,69,0,72,0,0,0,0,0,67,0],BAJ=[48,45,41,43,48,45,41,48];
let sue=mem.get('mus')!=='no',mp=0,mt=0;setInterval(()=>{if(!ac||!sue||document.hidden||!jugando)return;if(mt<ac.currentTime)mt=ac.currentTime+.05;while(mt<ac.currentTime+.35){const d=sol<-4?.21:.165,i=mp%64,t=mt-ac.currentTime,b=BAJ[i>>3];if(MEL[i])nota(HZ(MEL[i]-(sol<-4?12:0)),t,d*1.7,.022);if(i%4===0)nota(HZ(b),t,d*3,.05,'triangle');if(i%4===2)nota(HZ(b+([45,41].includes(b)&&b===45?15:16)),t,d,.012,'triangle');mt+=d;mp++}},120);
const llegada=()=>[523,659,784,659,1047].forEach((f,i)=>{nota(f,i*.11,.16);nota(f/2,i*.11,.16,.04,'triangle')});
/* ---- sol de verdad, según la fecha y el sitio ---- */
let geo={lat:28.0726,lon:-16.6543};
function altura(t=new Date()){const r=Math.PI/180,n=t/864e5+2440587.5-2451545,l=(280.46+.9856474*n)*r,q=(357.528+.9856003*n)*r,e=l+(1.915*Math.sin(q)+.02*Math.sin(2*q))*r,o=23.439*r,dec=Math.asin(Math.sin(o)*Math.sin(e)),ra=Math.atan2(Math.cos(o)*Math.sin(e),Math.cos(e)),st=(18.697374558+24.06570982441908*n)*15*r+geo.lon*r;return Math.asin(Math.sin(geo.lat*r)*Math.sin(dec)+Math.cos(geo.lat*r)*Math.cos(dec)*Math.cos(st-ra))/r}
const PR=new URLSearchParams(location.search),PRUEBA=PR.has('prueba');
/* ---- estado: posiciones en teselas z14 ---- */
let L=0,W=190,Hh=400,yo={x:Mapa.lon2(geo.lon),y:Mapa.lat2(geo.lat)},cam={...yo},sigue=true,dir='sur',paso=0,anda=false,fijo=false,jugando=false,prec=0;
const M=2158,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*M;let ruta=[],crudo={...yo},casa=null,enCasa=false,entra=false,letras=[];try{const c=JSON.parse(mem.get('casa'));if(c&&isFinite(c.x)&&isFinite(c.y)&&isFinite(c.rx)&&isFinite(c.ry))casa=c}catch(e){}
/* a dónde va el muñeco según dónde estáis de verdad */
function destino(){let G=crudo;entra=!!casa&&Math.min(dist(crudo,{x:casa.rx,y:casa.ry}),dist(crudo,casa))<(enCasa?45:26);
  if(entra)G={x:casa.x,y:casa.y+1.5/M};else{const e=Mapa.enVia(crudo.x,crudo.y,Mapa.enBarrio(crudo.x,crudo.y)?70:7);if(e)G=e}
  if(dist(yo,G)<2){ruta=[];if(entra)enCasa=true;return}
  if(!entra)enCasa=false;const a=Mapa.enVia(yo.x,yo.y,45),b=Mapa.enVia(G.x,G.y,45);
  ruta=dist(yo,G)<9||!a||!b?[G]:[...(a.d>2?[a]:[]),...Mapa.camino(a,b),G]}
const mide=()=>{const d=Math.min(3,devicePixelRatio||1),k=Math.max(2,Math.round(innerWidth*d/(innerWidth>700?300:186)));W=Math.ceil(innerWidth*d/k);Hh=Math.ceil(innerHeight*d/k);C.width=W;C.height=Hh;g.imageSmoothingEnabled=false};mide();addEventListener('resize',mide);
const di=(t,ms)=>{clearTimeout(di.t);$('say').hidden=!t;$('say').textContent=t||'';if(ms)di.t=setTimeout(()=>$('say').hidden=true,ms)};
let zAct='',zCand='',ultima=0;
function rotulos(){const h=new Date();$('hora').textContent=h.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});const z=Mapa.zona(yo.x,yo.y);
  if(jugando&&(fijo||PRUEBA)){if(!ruta.length)destino();$('calle').textContent=enCasa?'En casa':Mapa.calle(yo.x,yo.y);letras=[];Mapa.sitios(cam.x,cam.y,95,(n,x,y,h)=>letras.push({n:n.length>22?n.slice(0,21)+'…':n,x,y,h}));letras.sort((a,b)=>dist(a,yo)-dist(b,yo));if(z&&z===zCand&&z!==zAct){zAct=z;$('zona').textContent=z;const b=document.createElement('div');b.id='ban';b.className='win';b.append('Has llegado a');const s=document.createElement('b');s.textContent=z;b.append(s);$('ban')?.remove();document.body.append(b);b.onanimationend=()=>b.remove();llegada()}zCand=z}
  else if(!fijo){const b=Mapa.lugares.get('Buzanada');if(b&&!rotulos.ya){rotulos.ya=1;crudo={x:b.x,y:b.y};yo={...crudo};cam={...yo};ruta=[]}if(jugando)$('zona').textContent=z||'Buscándote…'}
  if(Mapa.fallo)di('No llegan las calles. Mira si tienes conexión.',4000)}
/* ---- GPS ---- */
let reloj=null;
function gps(){if(!navigator.geolocation){di('Este navegador no da la ubicación.');return}if(reloj!==null)navigator.geolocation.clearWatch(reloj);di('Buscando dónde estás…');
  reloj=navigator.geolocation.watchPosition(p=>{const{latitude:a,longitude:o,accuracy:c}=p.coords;if(fijo&&c>70&&c>prec*1.8)return;geo={lat:a,lon:o};const n={x:Mapa.lon2(o),y:Mapa.lat2(a)},d=dist(n,crudo);
    if(!fijo||d>250){crudo=n;yo={...n};enCasa=false;destino();yo={...(ruta.at(-1)||yo)};ruta=[];if(entra)enCasa=true;if(sigue)cam={...yo}}else if(d>Math.min(6,c*.25)){const k=c<15?.8:.5;crudo={x:crudo.x+(n.x-crudo.x)*k,y:crudo.y+(n.y-crudo.y)*k};destino()}
    if(!fijo)di('');fijo=true;prec=c},e=>{if(e.code===1)di('Sin permiso no sé dónde estás. Actívalo en Ajustes > Privacidad > Localización > Safari, y vuelve a entrar.');else if(!fijo)di('Aún no hay señal de GPS. Prueba al aire libre.')},{enableHighAccuracy:true,maximumAge:2000,timeout:20000})}
let wl;const despierta=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&jugando){despierta();if(!PRUEBA)gps()}});
$('go').onclick=()=>{try{ac=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}jugando=true;$('ini').hidden=true;$('hud').hidden=$('bar').hidden=false;cam={...yo};despierta();if(PRUEBA)di('Modo prueba: toca el mapa para andar.',4000);else gps();rotulos()};
const pide=(t,bs)=>{clearTimeout(di.t);const q=$('say'),d=document.createElement('div');q.textContent=t;for(const[n,f,c]of bs){const b=document.createElement('button');b.textContent=n;if(c)b.className='r';b.onclick=()=>{q.hidden=true;f?.()};d.append(b)}q.append(d);q.hidden=false};
const guarda=()=>{const h=Mapa.casaCerca(crudo.x,crudo.y);casa={x:h.x,y:h.y,rx:crudo.x,ry:crudo.y};mem.set('casa',JSON.stringify(casa));destino();llegada();di('¡Hogar, dulce hogar! Guardado solo en este móvil.',4000)};
$('mia').onclick=()=>{nota(587,0);if(!fijo&&!PRUEBA){di('Primero necesito saber dónde estás.',3000);return}
  if(!casa)pide('¿Estás en tu casa ahora? La casita más cercana será la tuya.',[['Sí, es esta',guarda,1],['No']]);
  else pide(enCasa?'Estás en casa.':'Tu casa ya está en el mapa.',[['Ir a verla',()=>{sigue=false;cam={x:casa.x,y:casa.y};$('cen').hidden=false},1],['Ponerla aquí',guarda],['Cerrar']])};
const pmus=()=>{$('mus').style.opacity=sue?1:.6;$('mus').textContent=sue?'Música':'Silencio';$('mus').setAttribute('aria-pressed',sue)};pmus();$('mus').onclick=()=>{sue=!sue;mem.set('mus',sue?'si':'no');pmus()};
$('zoom').onclick=()=>{L^=1;$('zoom').textContent=L?'Cerca':'Lejos';nota(L?330:523,0)};
$('cen').onclick=()=>{sigue=true;$('cen').hidden=true;nota(660,0)};
let dedo=null;C.onpointerdown=e=>{if(jugando){dedo={x:e.clientX,y:e.clientY,c:{...cam},m:0};C.setPointerCapture(e.pointerId)}};
C.onpointermove=e=>{if(!dedo)return;const k=W/innerWidth/TP[L],dx=e.clientX-dedo.x,dy=e.clientY-dedo.y;if(Math.hypot(dx,dy)>8)dedo.m=1;if(dedo.m){sigue=false;$('cen').hidden=false;cam={x:dedo.c.x-dx*k,y:dedo.c.y-dy*k}}};
C.onpointerup=e=>{if(dedo&&!dedo.m&&PRUEBA){const k=W/innerWidth;crudo={x:cam.x+(e.clientX*k-W/2)/TP[L],y:cam.y+(e.clientY*k-Hh/2)/TP[L]};destino()}dedo=null};C.onpointercancel=()=>dedo=null;
/* ---- palomas y nubes ---- */
const PAL=[sp(8,7,R=>{R('#8f8aa8',1,2,6,3,5,0,2,3);R('#c9c5da',2,2,3,2);R('#ff9d5a',7,1,1,1,3,5,1,2,5,5,1,2)}),sp(8,7,R=>{R('#8f8aa8',1,2,6,3,6,3,2,3);R('#c9c5da',2,2,3,2);R('#ff9d5a',7,6,1,1,3,5,1,2,5,5,1,2)}),sp(11,8,R=>{R('#8f8aa8',3,3,6,3);R('#c9c5da',2,0,4,3);R('#ff9d5a',9,4,1,1)}),sp(11,8,R=>{R('#8f8aa8',3,2,6,3);R('#c9c5da',2,5,4,3);R('#ff9d5a',9,3,1,1)})];
const aves=[];const posa=a=>{const an=Math.random()*6.28,d=(36+Math.random()*40)/M,e=Mapa.enVia(yo.x+Math.cos(an)*d,yo.y+Math.sin(an)*d,30);a.v=0;a.t0=0;a.p=e?{x:e.x+(Math.random()-.5)*6/M,y:e.y+(Math.random()-.5)*5/M}:null;a.i=Math.random()<.5;a.f=Math.random()*9};
const nube=document.createElement('canvas');nube.width=150;nube.height=70;{const q=nube.getContext('2d');q.fillStyle='#2f1540';for(const[x,y,a,b]of[[45,40,42,24],[85,30,38,28],[112,44,34,20]])for(let j=-b;j<=b;j+=2){const w=Math.round(a*Math.sqrt(1-j*j/b/b)/2)*2;q.fillRect(x-w,y+j,w*2,2)}}
const halo=document.createElement('canvas');halo.width=halo.height=64;{const q=halo.getContext('2d');for(const[r,a]of[[31,.07],[23,.09],[14,.13]]){q.fillStyle=`rgba(255,222,130,${a})`;for(let j=-r;j<=r;j+=2){const w=Math.round(Math.sqrt(r*r-j*j)/2)*2;q.fillRect(32-w,32+j,w*2,2)}}}
/* ---- bucle ---- */
let antes=0,sol=PR.has('noche')?-20:PR.has('dia')?40:PR.has('tarde')?2:altura();if(!/noche|dia|tarde/.test(location.search))setInterval(()=>sol=altura(),6e4);setInterval(rotulos,1000);rotulos();
function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden||t-antes<30)return;const dt=Math.min(.1,(t-antes)/1000);antes=t;
  anda=false;if(ruta.length&&jugando){let falta=dist(yo,ruta[0]);for(let i=1;i<ruta.length;i++)falta+=dist(ruta[i-1],ruta[i]);let v=Math.max(1.6,PRUEBA?12:falta*.8)*dt;enCasa=false;
    while(v>0&&ruta.length){const q=ruta[0],d=dist(yo,q),dx=q.x-yo.x,dy=q.y-yo.y;if(d>.3)dir=Math.abs(dx)>Math.abs(dy)*1.1?(dx>0?'der':'izq'):dy>0?'sur':'norte';if(d<=v){yo={x:q.x,y:q.y};ruta.shift();v-=d}else{yo.x+=dx*v/d;yo.y+=dy*v/d;v=0}}
    anda=true;const pa=Math.floor(paso);paso+=dt*8;if(sue&&Math.floor(paso)!==pa&&pa%2===0)nota(95,0,.05,.03,'triangle');if(!ruta.length&&entra){enCasa=true;nota(392,0);nota(523,.1)}}else paso=0;
  if(!jugando){cam.x=yo.x+Math.sin(t/9000)*.05;cam.y=yo.y+Math.cos(t/11000)*.04}else if(sigue){cam.x+=(yo.x-cam.x)*Math.min(1,dt*6);cam.y+=(yo.y-cam.y)*Math.min(1,dt*6)}
  const T=TP[L],x0=Math.round(cam.x*T-W/2),y0=Math.round(cam.y*T-Hh/2);g.fillStyle='#dccf86';g.fillRect(0,0,W,Hh);
  const F=[],V=[];for(let cy=Math.floor(y0/CH);cy*CH<y0+Hh;cy++)for(let cx=Math.floor(x0/CH);cx*CH<x0+W;cx++){const q=Mapa.dame(cx,cy,L),X=cx*CH-x0,Y=cy*CH-y0;if(q){g.drawImage(q.c,X,Y);V.push([q,X,Y])}else F.push([Math.hypot(X+128-W/2,Y+128-Hh/2),cx,cy])}
  F.sort((a,b)=>a[0]-b[0]);for(const[,cx,cy]of F)if(Mapa.hazlo(cx,cy,L))break;
  const px=Math.round(yo.x*T)-x0,py=Math.round(yo.y*T)-y0,E=[];
  if(!L)for(const[q,X,Y]of V)for(const[a,b]of q.pal)E.push([Y+b,()=>{const c=Mapa.PALMAS[1+Math.round(Math.sin(t/800+(X+x0+a)*.04)*.9)];g.fillStyle='#2f154030';g.fillRect(X+a-6,Y+b-1,13,3);g.drawImage(c,X+a-13,Y+b-c.height+2)}]);
  if(casa){const X=Math.round(casa.x*T)-x0,Y=Math.round(casa.y*T)-y0;E.push([Y,()=>{if(L){g.fillStyle='#3a2350';g.fillRect(X-7,Y-14,14,15);g.fillStyle='#e8235b';g.fillRect(X-6,Y-13,12,7);g.fillStyle='#fffaf0';g.fillRect(X-6,Y-6,12,6);return}g.drawImage(Mapa.MICASA,X-15,Y-Mapa.MICASA.height+2);if(enCasa){g.fillStyle='#ffe58a';g.fillRect(X+4,Y-13,7,7);g.fillStyle='#6b4a30';g.fillRect(X+6,Y-11,3,5);const k=(t/22)%60;if(k<44){g.fillStyle='#e8235b';const a=X+8+Math.round(Math.sin(k/7)*2),b=Y-44-Math.round(k/3);g.fillRect(a-2,b,2,2);g.fillRect(a+1,b,2,2);g.fillRect(a-2,b+2,5,1);g.fillRect(a-1,b+3,3,1);g.fillRect(a,b+4,1,1)}}}])}
  if(jugando&&!enCasa)E.push([py,()=>{const s=hojas[quien][dir][Math.floor(paso)%4];g.fillStyle='#2f154050';g.fillRect(px-7,py-2,14,4);g.fillRect(px-5,py-3,10,6);if(L)g.drawImage(s,px-7,py-18,14,19);else{g.drawImage(s,px-10,py-25);if(dir==='sur'&&!anda&&t%3400<140){g.fillStyle='#ffd2a6';g.fillRect(px-3,py-16,1,2);g.fillRect(px+2,py-16,1,2)}}}]);
  if(jugando&&!L&&sol>-4){while(aves.length<5){const a={};posa(a);aves.push(a)}for(const a of aves){if(!a.p){if(Math.random()<.02)posa(a);continue}const X=Math.round(a.p.x*T)-x0,Y=Math.round(a.p.y*T)-y0,d=Math.hypot(X-px,Y-py);if(!a.v&&d<24&&anda){a.v=1;a.t0=t;a.i=X<px;if(sue)for(let i=0;i<4;i++)nota(700+i*120,i*.05,.04,.008)}
      if(a.v){const k=(t-a.t0)/1000;E.push([9999,()=>{const s=PAL[2+Math.floor(t/90)%2],x=X+(a.i?-1:1)*k*70,y=Y-k*62-k*k*20;g.save();g.translate(Math.round(x),Math.round(y));if(a.i)g.scale(-1,1);g.drawImage(s,-6,-6);g.restore()}]);if(k>3)posa(a)}
      else{if(d>190){posa(a);continue}E.push([Y,()=>{const s=PAL[Math.sin(t/260+a.f)>.35?1:0];g.save();g.translate(X,Y);if(a.i)g.scale(-1,1);g.drawImage(s,-5,-8);g.restore()}])}}}
  E.sort((a,b)=>a[0]-b[0]);for(const e of E)e[1]();
  if(sol>0&&!L){g.globalAlpha=.09;for(let i=0;i<3;i++){const X=((i*233+t*.007-x0)%(W+320)+W+320)%(W+320)-160,Y=((i*311-y0)%(Hh+240)+Hh+240)%(Hh+240)-120;g.drawImage(nube,Math.round(X),Math.round(Y))}g.globalAlpha=1}
  /* luz del cielo */
  const n=Math.max(0,Math.min(1,(3-sol)/11)),a=Math.max(0,1-Math.abs(sol-1)/8);if(n||a){g.globalCompositeOperation='multiply';if(a){g.fillStyle=`rgba(255,150,105,${a*.45})`;g.fillRect(0,0,W,Hh)}if(n){g.fillStyle=`rgba(72,78,168,${n*.8})`;g.fillRect(0,0,W,Hh)}g.globalCompositeOperation='source-over'}
  if(n>.45&&!L){for(const[q,X,Y]of V){g.fillStyle='#ffe58a';for(let i=0;i<q.luz.length;i+=2)g.fillRect(X+q.luz[i]-1,Y+q.luz[i+1]-1,3,3)}for(const[q,X,Y]of V)for(const[a,b]of q.far){g.fillStyle='#fff3bd';g.fillRect(X+a-3,Y+b-1,6,4);g.drawImage(halo,X+a-32,Y+b-20)}if(jugando&&!enCasa)g.drawImage(halo,px-32,py-42)}
  /* nombres de los sitios */
  if(jugando&&!L){g.font='15px Px';g.textAlign='center';g.lineJoin='round';const ya=[];for(const l of letras){if(ya.length>3)break;const w=g.measureText(l.n).width/2+3,X0=Math.round(l.x*T)-x0,Y=Math.round(l.y*T)-y0-l.h-2;if(X0<0||X0>W)continue;const X=Math.round(Math.max(w,Math.min(W-w,X0)));if(X<0||X>W||Y<48||Y>Hh-40||ya.some(q=>Math.abs(q[0]-X)<q[2]+w&&Math.abs(q[1]-Y)<13))continue;ya.push([X,Y,w]);const x=X;g.lineWidth=4;g.strokeStyle='#2f1540';g.strokeText(l.n,x,Y);g.fillStyle='#fff';g.fillText(l.n,x,Y)}}}
requestAnimationFrame(cuadro);window.__m=()=>({yo,crudo,enCasa,casa,ruta:ruta.length,via:Mapa.enVia(yo.x,yo.y,60)?.d});}
