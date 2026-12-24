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
const MEL2=[69,0,69,72,0,69,76,0,75,0,72,0,69,0,67,69,65,0,65,69,0,65,72,0,71,0,68,0,64,0,68,71],BAJ2=[45,45,41,40];let tema=0;let sue=mem.get('mus')!=='no',mp=0,mt=0;setInterval(()=>{if(!ac||!sue||document.hidden||!jugando)return;if(mt<ac.currentTime)mt=ac.currentTime+.05;while(mt<ac.currentTime+.35){const t=mt-ac.currentTime;if(tema){const d=.115,i=mp%32,b=BAJ2[i>>3];if(MEL2[i])nota(HZ(MEL2[i]),t,d*1.5,.024);nota(HZ(b+(i%2?12:0)),t,d*1.2,.045,'triangle');if(i%4===2)nota(1900,t,.03,.006);mt+=d;mp++;continue}const d=sol<-4?.21:.165,i=mp%64,b=BAJ[i>>3];if(MEL[i])nota(HZ(MEL[i]-(sol<-4?12:0)),t,d*1.7,.022);if(i%4===0)nota(HZ(b),t,d*3,.05,'triangle');if(i%4===2)nota(HZ(b+([45,41].includes(b)&&b===45?15:16)),t,d,.012,'triangle');mt+=d;mp++}},120);
const llegada=()=>[523,659,784,659,1047].forEach((f,i)=>{nota(f,i*.11,.16);nota(f/2,i*.11,.16,.04,'triangle')});
/* ---- sol de verdad, según la fecha y el sitio ---- */
let geo={lat:28.0726,lon:-16.6543};
function altura(t=new Date()){const r=Math.PI/180,n=t/864e5+2440587.5-2451545,l=(280.46+.9856474*n)*r,q=(357.528+.9856003*n)*r,e=l+(1.915*Math.sin(q)+.02*Math.sin(2*q))*r,o=23.439*r,dec=Math.asin(Math.sin(o)*Math.sin(e)),ra=Math.atan2(Math.cos(o)*Math.sin(e),Math.cos(e)),st=(18.697374558+24.06570982441908*n)*15*r+geo.lon*r;return Math.asin(Math.sin(geo.lat*r)*Math.sin(dec)+Math.cos(geo.lat*r)*Math.cos(dec)*Math.cos(st-ra))/r}
const PR=new URLSearchParams(location.search),PRUEBA=PR.has('prueba');
/* ---- estado: posiciones en teselas z14 ---- */
let L=0,W=190,Hh=400,yo={x:Mapa.lon2(geo.lon),y:Mapa.lat2(geo.lat)},cam={...yo},sigue=true,Zm=1,Zq=1,uB=2,dir='sur',paso=0,anda=false,fijo=false,jugando=false,prec=0;
const M=2158,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)*M;let ruta=[],crudo={...yo},casa=null,enCasa=false,entra=false,letras=[];try{const c=JSON.parse(mem.get('casa'));if(c&&isFinite(c.x)&&isFinite(c.y)&&isFinite(c.rx)&&isFinite(c.ry))casa=c}catch(e){}
/* a dónde va el muñeco según dónde estáis de verdad */
function destino(){let G=crudo;entra=!!casa&&Math.min(dist(crudo,{x:casa.rx,y:casa.ry}),dist(crudo,casa))<(enCasa?45:26);
  if(entra)G={x:casa.x,y:casa.y+1.5/M};else{const e=Mapa.enVia(crudo.x,crudo.y,Mapa.enBarrio(crudo.x,crudo.y)?70:7);if(e)G=e}
  if(dist(yo,G)<2){ruta=[];if(entra)enCasa=true;return}
  if(!entra)enCasa=false;const a=Mapa.enVia(yo.x,yo.y,45),b=Mapa.enVia(G.x,G.y,45);
  ruta=dist(yo,G)<9||!a||!b?[G]:[...(a.d>2?[a]:[]),...Mapa.camino(a,b),G]}
/* Zm: aumento (1 = normal). El lienzo es algo mayor que la pantalla y se mueve y escala con CSS, así que va suave entre píxel y píxel. */
const ZMIN=.2,ZMAX=1.8,CORTE=.42,P=$('yo'),pg=P.getContext('2d');let VW=innerWidth,VH=innerHeight,tam=[0,0];
const u=()=>uB*Zm*(L?4:1);
const suelta1=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const mide=()=>{VW=document.documentElement.clientWidth||innerWidth;VH=innerHeight;/* como app, el iPhone cuenta la pantalla sin la barra de arriba y dejaba una franja abajo */if(suelta1&&navigator.standalone&&VH>VW)VH=Math.max(VH,Math.max(screen.height,screen.width));document.documentElement.style.setProperty('--alto',VH+'px');const d=Math.min(3,devicePixelRatio||1);uB=Math.max(2,Math.round(VW*d/(VW>700?300:186)))/d;lienzo()};
const lienzo=()=>{const m=uB*(L?ZMIN*4:CORTE),w=Math.ceil(VW/m)+4,h=Math.ceil(Math.max(VH,VW>VH?0:Math.min(screen.height||0,VH+140))/m)+4;if(w!==C.width||h>C.height||h<C.height*.7){C.width=w;C.height=h;C.style.width=w+'px';C.style.height=h+'px'}W=C.width;Hh=C.height;g.imageSmoothingEnabled=false};
mide();addEventListener('resize',mide);
const di=(t,ms)=>{clearTimeout(di.t);$('say').hidden=!t;$('say').textContent=t||'';if(ms)di.t=setTimeout(()=>$('say').hidden=true,ms)};
let techo=120,suelo=600,zAct='',zCand='',ultima=0;
function rotulos(){const h=new Date();$('hora').textContent=h.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});const z=Mapa.zona(yo.x,yo.y);
  if(jugando&&(fijo||PRUEBA)){if(!ruta.length)destino();$('calle').textContent=enCasa?'En casa':Mapa.calle(yo.x,yo.y);letras=[];Mapa.sitios(cam.x,cam.y,95,(n,x,y,h)=>letras.push({n:n.length>22?n.slice(0,21)+'…':n,x,y,h}));window.Gatos?.nombres(letras);letras.sort((a,b)=>(b.g||0)-(a.g||0)||dist(a,yo)-dist(b,yo));techo=$('arriba').getBoundingClientRect().bottom+6;suelo=$('abajo').getBoundingClientRect().top-6;if(z&&z===zCand&&z!==zAct){zAct=z;$('zona').textContent=z;const b=document.createElement('div');b.id='ban';b.className='win';b.append('Has llegado a');const s=document.createElement('b');s.textContent=z;b.append(s);$('ban')?.remove();$('arriba').append(b);b.onanimationend=()=>b.remove();llegada()}zCand=z}
  else if(!fijo){const b=Mapa.lugares.get('Buzanada');if(b&&!rotulos.ya){rotulos.ya=1;crudo={x:b.x,y:b.y};yo={...crudo};cam={...yo};ruta=[]}if(jugando)$('zona').textContent=z||'Buscándote…'}
  if(Mapa.fallo)di('No llegan las calles. Mira si tienes conexión.',4000)}
/* ---- GPS ---- */
let reloj=null;
function gps(){if(!navigator.geolocation){di('Este navegador no da la ubicación.');return}if(reloj!==null)navigator.geolocation.clearWatch(reloj);if(!fijo)di('Buscando dónde estás…');
  reloj=navigator.geolocation.watchPosition(p=>{const{latitude:a,longitude:o,accuracy:c}=p.coords;if(fijo&&c>70&&c>prec*1.8)return;geo={lat:a,lon:o};const n={x:Mapa.lon2(o),y:Mapa.lat2(a)},d=dist(n,crudo);
    if(!fijo||d>250){crudo=n;yo={...n};enCasa=false;destino();yo={...(ruta.at(-1)||yo)};ruta=[];if(entra)enCasa=true;if(sigue)cam={...yo}}else if(d>Math.min(6,c*.25)){const k=c<15?.8:.5;crudo={x:crudo.x+(n.x-crudo.x)*k,y:crudo.y+(n.y-crudo.y)*k};destino()}
    if(!fijo)di('');fijo=true;prec=c},e=>{if(e.code===1)di('Sin permiso no sé dónde estás. Actívalo en Ajustes > Privacidad > Localización > Safari, y vuelve a entrar.');else if(!fijo)di('Aún no hay señal de GPS. Prueba al aire libre.')},{enableHighAccuracy:true,maximumAge:2000,timeout:20000})}
let wl;const despierta=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&jugando){despierta();if(!PRUEBA)gps()}});
$('go').onclick=()=>{try{ac=new(window.AudioContext||webkitAudioContext)();ac.resume()}catch(e){}jugando=true;$('ini').hidden=true;$('arriba').hidden=$('abajo').hidden=false;cam={...yo};despierta();if(PRUEBA)di('Modo prueba: toca el mapa para andar.',4000);else gps();rotulos()};
const pide=(t,bs)=>{clearTimeout(di.t);const q=$('say'),d=document.createElement('div');d.className='ops';q.textContent=t;bs.forEach(([n,f,c],i)=>{const b=document.createElement('button');b.textContent=n;b.className=(c?'r ':'')+(bs.length%2&&!i?'largo':'');b.onclick=()=>{q.hidden=true;f?.()};d.append(b)});q.append(d);q.hidden=false};
const guarda=()=>{const h=Mapa.casaCerca(crudo.x,crudo.y);casa={x:h.x,y:h.y,rx:crudo.x,ry:crudo.y};mem.set('casa',JSON.stringify(casa));destino();llegada();di('¡Hogar, dulce hogar! Guardado solo en este móvil.',4000)};
const miCasa=()=>{nota(587,0);if(!fijo&&!PRUEBA){di('Primero necesito saber dónde estás.',3000);return}
  if(!casa)pide('¿Estás en tu casa ahora? La casita más cercana será la tuya.',[['Sí, es esta',guarda,1],['No']]);
  else pide(enCasa?'Estás en casa.':'Tu casa ya está en el mapa.',[['Ir a verla',()=>{sigue=false;cam={x:casa.x,y:casa.y};$('cen').hidden=false},1],['Ponerla aquí',guarda],['Cerrar']])};
/* ---- dedos: arrastrar con inercia, pellizcar y doble toque ---- */
const TC=()=>TP[0]*uB*Zm;                              // píxeles de pantalla por tesela
const suelta=()=>{if(sigue){sigue=false;$('cen').hidden=false}};
const amplia=(z,X,Y)=>{z=Math.max(ZMIN*.85,Math.min(ZMAX*1.12,z));const a=TC();Zm=z;const b=TC();if(!sigue){cam.x+=(X-VW/2)*(1/a-1/b);cam.y+=(Y-VH/2)*(1/a-1/b)}};
const boton=()=>{};
const lejos=()=>{Zq=Zm<.5?1:.27;anim=1;boton();nota(Zq<.5?330:523,0)};
$('cen').onclick=()=>{sigue=true;vuelve=1;ve.x=ve.y=0;$('cen').hidden=true;nota(660,0)};
let anim=0,vuelve=0;const ve={x:0,y:0},ded=new Map();let par=null,toque=null,ult=0,rastro=[];
const base=()=>{const a=[...ded.values()];par=a.length>1?{d:Math.max(20,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)),z:Zm,x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,mov:0}:null;rastro=[]};
C.addEventListener('pointerdown',e=>{if(!jugando)return;e.preventDefault();try{C.setPointerCapture(e.pointerId)}catch(_){}
  ded.set(e.pointerId,{x:e.clientX,y:e.clientY});ve.x=ve.y=0;anim=0;toque=ded.size===1?{x:e.clientX,y:e.clientY,t:e.timeStamp,ok:1}:null;base()});
C.addEventListener('pointermove',e=>{const q=ded.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(ded.size===1){if(toque?.ok){if(Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<9)return;toque.ok=0;q.x=e.clientX;q.y=e.clientY;suelta();return}
    q.x=e.clientX;q.y=e.clientY;suelta();const k=TC();cam.x-=dx/k;cam.y-=dy/k;rastro.push([e.timeStamp,e.clientX,e.clientY]);if(rastro.length>8)rastro.shift();return}
  q.x=e.clientX;q.y=e.clientY;if(!par||ded.size<2)return;const a=[...ded.values()],d=Math.max(20,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)),X=(a[0].x+a[1].x)/2,Y=(a[0].y+a[1].y)/2;
  par.mov+=Math.hypot(X-par.x,Y-par.y);if(sigue&&Math.hypot(X-(par.x0??=X),Y-(par.y0??=Y))>34)suelta();
  if(!sigue){const k=TC();cam.x-=(X-par.x)/k;cam.y-=(Y-par.y)/k}par.x=X;par.y=Y;amplia(par.z*d/par.d,X,Y);Zq=Zm});
const fin=e=>{if(!ded.delete(e.pointerId))return;
  if(!ded.size&&toque?.ok&&e.type==='pointerup'&&e.timeStamp-toque.t<350){const X=e.clientX,Y=e.clientY;
    if(e.timeStamp-ult<300){ult=0;clearTimeout(toca.t);foco={x:X,y:Y};Zq=Zm<.5?1:Zm<1.35?1.7:1;anim=1;boton()}else{ult=e.timeStamp;clearTimeout(toca.t);toca.t=setTimeout(()=>toca(X,Y),260)}}
  else if(!ded.size&&!toque?.ok&&rastro.length>1){const a=rastro[0],b=rastro.at(-1),t=b[0]-a[0];if(t>8&&e.timeStamp-b[0]<70){ve.x=(b[1]-a[1])/t;ve.y=(b[2]-a[2])/t}}
  if(!anim){Zq=Math.max(ZMIN,Math.min(ZMAX,Zm));if(!ded.size&&Zq!==Zm){anim=1;foco=null}}boton();toque=null;base()};
let foco=null;const toca=(X,Y)=>{const k=TC();if(window.Gatos?.toca({x:cam.x+(X-VW/2)/k,y:cam.y+(Y-VH/2)/k},26/k)||!PRUEBA)return;crudo={x:cam.x+(X-VW/2)/k,y:cam.y+(Y-VH/2)/k};destino()};
C.addEventListener('pointerup',fin);C.addEventListener('pointercancel',fin);
C.addEventListener('wheel',e=>{e.preventDefault();if(!jugando)return;anim=0;amplia(Math.max(ZMIN,Math.min(ZMAX,Zm*Math.exp(-e.deltaY*.0022))),e.clientX,e.clientY);Zq=Zm;boton()},{passive:false});
/* que Safari no amplíe la página entera */
for(const n of['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchmove',e=>{if(!e.target.closest?.('.rueda,.fotos,#ini,input'))e.preventDefault()},{passive:false});
/* ---- obrero que dibuja las calles aparte ---- */
let ob=null,pedido='';try{if(typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap){const w=new Worker('obrero.js?6');w.onmessage=e=>{const m=e.data;if(m.listo){ob=w;return}Mapa.pon(m.cx,m.cy,m.L,m.t);pedido=''};w.onerror=()=>{ob=null}}}catch(e){}
/* ---- palomas y nubes ---- */
const PAL=[sp(8,7,R=>{R('#8f8aa8',1,2,6,3,5,0,2,3);R('#c9c5da',2,2,3,2);R('#ff9d5a',7,1,1,1,3,5,1,2,5,5,1,2)}),sp(8,7,R=>{R('#8f8aa8',1,2,6,3,6,3,2,3);R('#c9c5da',2,2,3,2);R('#ff9d5a',7,6,1,1,3,5,1,2,5,5,1,2)}),sp(11,8,R=>{R('#8f8aa8',3,3,6,3);R('#c9c5da',2,0,4,3);R('#ff9d5a',9,4,1,1)}),sp(11,8,R=>{R('#8f8aa8',3,2,6,3);R('#c9c5da',2,5,4,3);R('#ff9d5a',9,3,1,1)})];
const aves=[];const posa=a=>{const an=Math.random()*6.28,d=(36+Math.random()*40)/M,e=Mapa.enVia(yo.x+Math.cos(an)*d,yo.y+Math.sin(an)*d,30);a.v=0;a.t0=0;a.p=e?{x:e.x+(Math.random()-.5)*6/M,y:e.y+(Math.random()-.5)*5/M}:null;a.i=Math.random()<.5;a.f=Math.random()*9};
const nube=document.createElement('canvas');nube.width=150;nube.height=70;{const q=nube.getContext('2d');q.fillStyle='#2f1540';for(const[x,y,a,b]of[[45,40,42,24],[85,30,38,28],[112,44,34,20]])for(let j=-b;j<=b;j+=2){const w=Math.round(a*Math.sqrt(1-j*j/b/b)/2)*2;q.fillRect(x-w,y+j,w*2,2)}}
const halo=document.createElement('canvas');halo.width=halo.height=64;{const q=halo.getContext('2d');for(const[r,a]of[[31,.07],[23,.09],[14,.13]]){q.fillStyle=`rgba(255,222,130,${a})`;for(let j=-r;j<=r;j+=2){const w=Math.round(Math.sqrt(r*r-j*j)/2)*2;q.fillRect(32-w,32+j,w*2,2)}}}
/* ---- bucle ---- */
let antes=0,sol=PR.has('noche')?-20:PR.has('dia')?40:PR.has('tarde')?2:altura();if(!/noche|dia|tarde/.test(location.search))setInterval(()=>sol=altura(),6e4);setInterval(rotulos,1000);rotulos();
function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden||t-antes<12)return;if(window.Gatos?.ocupado){antes=t;return}const dt=Math.min(.1,(t-antes)/1000);antes=t;
  anda=false;if(ruta.length&&jugando){let falta=dist(yo,ruta[0]);for(let i=1;i<ruta.length;i++)falta+=dist(ruta[i-1],ruta[i]);let v=Math.max(1.6,PRUEBA?12:falta*.8)*dt;enCasa=false;
    while(v>0&&ruta.length){const q=ruta[0],d=dist(yo,q),dx=q.x-yo.x,dy=q.y-yo.y;if(d>.3)dir=Math.abs(dx)>Math.abs(dy)*1.1?(dx>0?'der':'izq'):dy>0?'sur':'norte';if(d<=v){yo={x:q.x,y:q.y};ruta.shift();v-=d}else{yo.x+=dx*v/d;yo.y+=dy*v/d;v=0}}
    anda=true;const pa=Math.floor(paso);paso+=dt*8;if(sue&&Math.floor(paso)!==pa&&pa%2===0)nota(95,0,.05,.03,'triangle');if(!ruta.length&&entra){enCasa=true;nota(392,0);nota(523,.1)}}else paso=0;
  if(!jugando){cam.x=yo.x+Math.sin(t/9000)*.05;cam.y=yo.y+Math.cos(t/11000)*.04}
  else if(sigue){const k=vuelve?1-Math.exp(-dt*9):1-Math.exp(-dt*(PRUEBA?9:7));cam.x+=(yo.x-cam.x)*k;cam.y+=(yo.y-cam.y)*k}
  else if(!ded.size&&(ve.x||ve.y)){const k=TC(),f=Math.exp(-dt*4.2);cam.x-=ve.x*dt*1000/k;cam.y-=ve.y*dt*1000/k;ve.x*=f;ve.y*=f;if(Math.hypot(ve.x,ve.y)<.012)ve.x=ve.y=0}
  if(anim){const z=Math.exp(Math.log(Zm)+(Math.log(Zq)-Math.log(Zm))*(1-Math.exp(-dt*9)));amplia(z,foco?foco.x:VW/2,foco?foco.y:VH/2);if(Math.abs(Zm/Zq-1)<.004){amplia(Zq,foco?foco.x:VW/2,foco?foco.y:VH/2);anim=0;foco=null}}
  if(L?Zm>CORTE*1.13:Zm<CORTE){L^=1;lienzo()}
  const T=TP[L],x0=Math.floor(cam.x*T-W/2),y0=Math.floor(cam.y*T-Hh/2),esc=u();
  C.style.transform=`translate3d(${VW/2-(cam.x*T-x0)*esc}px,${VH/2-(cam.y*T-y0)*esc}px,0) scale(${esc})`;
  g.fillStyle='#dccf86';g.fillRect(0,0,W,Hh);
  /* solo lo que cabe en pantalla ahora mismo */
  const mx=VW/2/esc+2,my=VH/2/esc+2,ax=Math.max(0,W/2-mx),ay=Math.max(0,Hh/2-my),bx=Math.min(W,W/2+mx),by=Math.min(Hh,Hh/2+my);
  const F=[],V=[];for(let cy=Math.floor((y0+ay)/CH);cy*CH<y0+by;cy++)for(let cx=Math.floor((x0+ax)/CH);cx*CH<x0+bx;cx++){const q=Mapa.dame(cx,cy,L),X=cx*CH-x0,Y=cy*CH-y0;if(q){g.drawImage(q.c,X,Y);V.push([q,X,Y])}else{F.push([Math.hypot(X+128-W/2,Y+128-Hh/2),L,cx,cy]);
      /* mientras llega, lo mismo visto desde el otro tamaño */
      if(!L){const a=cx>>2,b=cy>>2,o=Mapa.dame(a,b,1);if(o)g.drawImage(o.c,(cx-a*4)*64,(cy-b*4)*64,64,64,X,Y,CH,CH)}else for(let i=0;i<4;i++)for(let j=0;j<4;j++){const o=Mapa.dame(cx*4+i,cy*4+j,0);if(o)g.drawImage(o.c,X+i*64,Y+j*64,64,64)}}}
  F.sort((a,b)=>a[0]-b[0]);
  if(ob){const Q=F.map(f=>f.slice(1)),otro=(l,m)=>{const t=TP[l],k=uB*Zm*(l?4:1),w=VW/2/k+m,h=VH/2/k+m;for(let y=Math.floor((cam.y*t-h)/CH);y*CH<cam.y*t+h;y++)for(let x=Math.floor((cam.x*t-w)/CH);x*CH<cam.x*t+w;x++)if(!Mapa.dame(x,y,l)&&!Q.some(q=>q[0]===l&&q[1]===x&&q[2]===y))Q.push([l,x,y])};
    if(Q.length<9)otro(L,130);if(!L)otro(1,40);else if(Zm>.36)otro(0,0);const k=Q.join('|');if(k&&k!==pedido){pedido=k;ob.postMessage(Q)}}
  else if(!ded.size&&!anim&&!ve.x)for(const[,l,cx,cy]of F)if(Mapa.hazlo(cx,cy,l))break;
  const px=Math.round(yo.x*T)-x0,py=Math.round(yo.y*T)-y0,E=[];
  if(!L)for(const[q,X,Y]of V)for(const[a,b]of q.pal)E.push([Y+b,()=>{const c=Mapa.PALMAS[1+Math.round(Math.sin(t/800+(X+x0+a)*.04)*.9)];g.fillStyle='#2f154030';g.fillRect(X+a-6,Y+b-1,13,3);g.drawImage(c,X+a-13,Y+b-c.height+2)}]);
  if(casa){const X=Math.round(casa.x*T)-x0,Y=Math.round(casa.y*T)-y0;E.push([Y,()=>{if(L){g.fillStyle='#3a2350';g.fillRect(X-7,Y-14,14,15);g.fillStyle='#e8235b';g.fillRect(X-6,Y-13,12,7);g.fillStyle='#fffaf0';g.fillRect(X-6,Y-6,12,6);return}g.drawImage(Mapa.MICASA,X-15,Y-Mapa.MICASA.height+2);if(enCasa){g.fillStyle='#ffe58a';g.fillRect(X+4,Y-13,7,7);g.fillStyle='#6b4a30';g.fillRect(X+6,Y-11,3,5);const k=(t/22)%60;if(k<44){g.fillStyle='#e8235b';const a=X+8+Math.round(Math.sin(k/7)*2),b=Y-44-Math.round(k/3);g.fillRect(a-2,b,2,2);g.fillRect(a+1,b,2,2);g.fillRect(a-2,b+2,5,1);g.fillRect(a-1,b+3,3,1);g.fillRect(a,b+4,1,1)}}}])}
  if(jugando&&!enCasa){const s=hojas[quien][dir][Math.floor(paso)%4],n=Math.max(0,Math.min(1,(3-sol)/11)),k=(L?Math.max(.55,Math.min(1.1,Zm*2.4))*uB*.62:esc);P.hidden=false;pg.globalCompositeOperation='source-over';pg.clearRect(0,0,24,32);pg.fillStyle='#2f154050';pg.fillRect(5,26,14,4);pg.fillRect(7,25,10,6);pg.drawImage(s,2,2);if(dir==='sur'&&!anda&&t%3400<140){pg.fillStyle='#ffd2a6';pg.fillRect(9,11,1,2);pg.fillRect(14,11,1,2)}if(n){pg.globalCompositeOperation='source-atop';pg.fillStyle=`rgba(52,56,130,${n*.42})`;pg.fillRect(0,0,24,32)}
    P.style.transform=`translate3d(${VW/2+(yo.x-cam.x)*T*esc-12*k}px,${VH/2+(yo.y-cam.y)*T*esc-28*k}px,0) scale(${k})`}else P.hidden=true;
  if(jugando)window.Gatos?.mapa({E,g,T,x0,y0,cam,L,W,Hh,t,esc,n:Math.max(0,Math.min(1,(3-sol)/11)),kj:(L?Math.max(.55,Math.min(1.1,Zm*2.4))*uB*.62:esc),VW,VH,dir,anda});
  if(jugando&&!L&&sol>-4){while(aves.length<5){const a={};posa(a);aves.push(a)}for(const a of aves){if(!a.p){if(Math.random()<.02)posa(a);continue}const X=Math.round(a.p.x*T)-x0,Y=Math.round(a.p.y*T)-y0,d=Math.hypot(X-px,Y-py);if(!a.v&&d<24&&anda){a.v=1;a.t0=t;a.i=X<px;if(sue)for(let i=0;i<4;i++)nota(700+i*120,i*.05,.04,.008)}
      if(a.v){const k=(t-a.t0)/1000;E.push([9999,()=>{const s=PAL[2+Math.floor(t/90)%2],x=X+(a.i?-1:1)*k*70,y=Y-k*62-k*k*20;g.save();g.translate(Math.round(x),Math.round(y));if(a.i)g.scale(-1,1);g.drawImage(s,-6,-6);g.restore()}]);if(k>3)posa(a)}
      else{if(d>190){posa(a);continue}E.push([Y,()=>{const s=PAL[Math.sin(t/260+a.f)>.35?1:0];g.save();g.translate(X,Y);if(a.i)g.scale(-1,1);g.drawImage(s,-5,-8);g.restore()}])}}}
  E.sort((a,b)=>a[0]-b[0]);for(const e of E)e[1]();
  if(sol>0&&!L){g.globalAlpha=.09;for(let i=0;i<3;i++){const X=(((i*233+t*.007-x0)%(W+320))+W+320)%(W+320)-160,Y=((i*311-y0)%(Hh+240)+Hh+240)%(Hh+240)-120;g.drawImage(nube,Math.round(X),Math.round(Y))}g.globalAlpha=1}
  /* luz del cielo */
  const n=Math.max(0,Math.min(1,(3-sol)/11)),a=Math.max(0,1-Math.abs(sol-1)/8);if(n||a){g.globalCompositeOperation='multiply';if(a){g.fillStyle=`rgba(255,150,105,${a*.45})`;g.fillRect(0,0,W,Hh)}if(n){g.fillStyle=`rgba(72,78,168,${n*.8})`;g.fillRect(0,0,W,Hh)}g.globalCompositeOperation='source-over'}
  if(n>.45&&!L){for(const[q,X,Y]of V){g.fillStyle='#ffe58a';for(let i=0;i<q.luz.length;i+=2)g.fillRect(X+q.luz[i]-1,Y+q.luz[i+1]-1,3,3)}for(const[q,X,Y]of V)for(const[a,b]of q.far){g.fillStyle='#fff3bd';g.fillRect(X+a-3,Y+b-1,6,4);g.drawImage(halo,X+a-32,Y+b-20)}if(jugando&&!enCasa)g.drawImage(halo,px-32,py-42)}
  /* nombres de los sitios */
  if(jugando&&!L){g.font=(Zm>1.25?11:15)+'px Px';if(Zm<.62)letras=[];g.textAlign='center';g.lineJoin='round';const ya=[];for(const l of letras){if(ya.length>3)break;const w=g.measureText(l.n).width/2+3,X0=Math.round(l.x*T)-x0,Y=Math.round(l.y*T)-y0-l.h-2;if(X0<ax||X0>bx)continue;const X=Math.round(Math.max(ax+w,Math.min(bx-w,X0)));if(Y-12<ay+techo/esc||Y+3>ay+suelo/esc||ya.some(q=>Math.abs(q[0]-X)<q[2]+w&&Math.abs(q[1]-Y)<13))continue;ya.push([X,Y,w]);const x=X;g.lineWidth=4;g.strokeStyle='#2f1540';g.strokeText(l.n,x,Y);g.fillStyle='#fff';g.fillText(l.n,x,Y)}}}
window.Juego={get yo(){return yo},get fijo(){return fijo||PRUEBA},get enCasa(){return enCasa},get casa(){return casa},get sol(){return sol},get quien(){return quien},get sue(){return sue},get zona(){return zAct},get calle(){return Mapa.calle(yo.x,yo.y)},get lejosYa(){return Zq<.5},PRUEBA,M,dist,mem,nota,di,pide,hojas,miCasa,lejos,llegada,tema(v){tema=v;mp=0},musica(){sue=!sue;mem.set('mus',sue?'si':'no')},ve(p){sigue=false;ve.x=ve.y=0;cam={x:p.x,y:p.y};if(Zm<.6){Zq=1;anim=1}$('cen').hidden=false}};
requestAnimationFrame(cuadro);window.__m=()=>({Zm,L,cam:{...cam},sigue,ob:!!ob,yo,crudo,enCasa,casa,ruta:ruta.length,via:Mapa.enVia(yo.x,yo.y,60)?.d});}
