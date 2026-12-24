/* Calles reales (OpenStreetMap) redibujadas en píxeles. */
const Mapa=(()=>{
const Z=14,N=2**Z,CH=256,M=52,TP=[3584,896];           // píxeles por tesela: cerca y lejos
const lon2=x=>(x+180)/360*N,lat2=y=>{const s=Math.sin(y*Math.PI/180);return(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*N};
const hash=(x,y,k=0)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(k+1,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
/* ---- descarga ---- */
const SRC=['https://tiles.openfreemap.org/planet','https://tiles.waymorphic.com/planet'];let tpl,tplP;
const plantilla=()=>tplP??=(async()=>{for(const u of SRC)try{const r=await fetch(u);if(!r.ok)continue;const j=await r.json();if(j.tiles?.[0])return tpl=j.tiles[0]}catch(e){}tplP=null;throw Error('mapa')})();
const teselas=new Map(),lugares=new Map();
async function baja(z,x,y){const u=(await plantilla()).replace('{z}',z).replace('{x}',x).replace('{y}',y);let c;
  try{c=await caches.open('mapa-v1');const h=await c.match(u);if(h)return h.arrayBuffer()}catch(e){}
  const r=await fetch(u);if(r.status===204||r.status===404)return null;if(!r.ok)throw Error('tesela '+r.status);try{await c?.put(u,r.clone())}catch(e){}return r.arrayBuffer()}
const ANCHO={motorway:22,trunk:14,primary:12,secondary:10.5,tertiary:9.5,minor:7.5,service:5,track:3.6,path:2.6,pedestrian:6,busway:7,raceway:8};
const UM=c=>({residential:1,suburb:1,neighbourhood:1,commercial:1,retail:1,industrial:1,school:1,hospital:1,pitch:3,playground:3,cemetery:3,stadium:3,track:3}[c]);
/* En muchos barrios el mapa libre tiene las calles pero no las casas: se levantan a los lados, siempre iguales. */
function levanta(o,tx,ty){const U=2158,G=30/U,ix=new Map(),key=(a,b)=>a*4096+b,barrio=o.pol.filter(q=>q.k===1),otros=o.pol.filter(q=>q.k>1);if(!barrio.length)return;
  const dentro=(q,x,y)=>{if(x<q.b[0]||x>q.b[2]||y<q.b[1]||y>q.b[3])return false;let c=false;for(const r of q.g)for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i].y>y)!==(r[j].y>y)&&x<(r[j].x-r[i].x)*(y-r[i].y)/(r[j].y-r[i].y)+r[i].x)c=!c;return c};
  const segs=[];for(const v of o.via)for(const r of v.g)for(let i=1;i<r.length;i++){const a=r[i-1],b=r[i],s={a,b,w:v.w/2/U};segs.push([s,v]);const x0=Math.floor(Math.min(a.x,b.x)/G)-1,x1=Math.floor(Math.max(a.x,b.x)/G)+1,y0=Math.floor(Math.min(a.y,b.y)/G)-1,y1=Math.floor(Math.max(a.y,b.y)/G)+1;for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const k=key(i,j);ix.has(k)?ix.get(k).push(s):ix.set(k,[s])}}
  /* edificios reales: ahí no se levanta nada */
  const real=new Map();for(const c of o.casas){for(let i=Math.floor(c.b[0]/G);i<=Math.floor(c.b[2]/G);i++)for(let j=Math.floor(c.b[1]/G);j<=Math.floor(c.b[3]/G);j++){const k=key(i,j);real.has(k)?real.get(k).push(c):real.set(k,[c])}}
  const enReal=(x,y)=>(real.get(key(Math.floor(x/G),Math.floor(y/G)))||[]).some(c=>dentro(c,x,y));
  const AX=7.6,AY=6.6,hay=new Map(),pon=(x,y)=>{const k=key(Math.floor(x/G),Math.floor(y/G));hay.has(k)?hay.get(k).push([x,y]):hay.set(k,[[x,y]])},choca=(x,y)=>{const a=Math.floor(x/G),b=Math.floor(y/G);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const h of hay.get(key(a+i,b+j))||[])if(Math.abs(h[0]-x)*U<AX*2&&Math.abs(h[1]-y)*U<AY*2+4)return true;return false};
  const PT=[];for(const i of[-1,-.5,0,.5,1])for(const j of[-1,0,1])PT.push([i*AX,j*AY]);
  const via=(x,y,m)=>(ix.get(key(Math.floor(x/G),Math.floor(y/G)))||[]).some(s=>d2({x,y},s.a,s.b)<s.w+m/U);
  for(const[{a,b},v]of segs){if(v.t===0)continue;const L=Math.hypot(b.x-a.x,b.y-a.y)*U;if(L<4)continue;const ux=(b.x-a.x)*U/L,uy=(b.y-a.y)*U/L;
    for(let d=2;d<L;d+=3.4)for(const m of[-1,1]){const sep=v.w/2+1.2+Math.abs(uy)*AX+Math.abs(ux)*AY,cx=a.x+(ux*d-uy*m*sep)/U,cy=a.y+(uy*d+ux*m*sep)/U,h=hash(Math.round(cx*U),Math.round(cy*U),3);
      if(h<.05||cx<0||cy<0||cx>=1||cy>=1||choca(cx,cy)||!barrio.some(q=>dentro(q,cx,cy))||otros.some(q=>dentro(q,cx,cy))||o.poi.some(p=>Math.abs(p.x-cx)*U<AX+p.r&&Math.abs(p.y-cy)*U<AY+p.r)||PT.some(([i,j])=>via(cx+i/U,cy+j/U,.4)||enReal(cx+i/U,cy+j/U)))continue;
      pon(cx,cy);o.gen.push({x:cx,y:cy+AY/U,k:Math.floor(h*9973)%CASAS.length})}
    /* farolas y coches en la acera */
    if(v.w>=7&&L>7)for(let d=4;d<L-3;d+=9){const m=hash(Math.round(a.x*U+d),tx,2)<.5?-1:1,q=v.w/2+.5,fx=a.x+(ux*d-uy*m*q)/U,fy=a.y+(uy*d+ux*m*q)/U;if(fx>=0&&fy>=0&&fx<1&&fy<1&&!via(fx,fy,-.1)&&!o.cosa.some(c=>Math.hypot(c.x-fx,c.y-fy)*U<(c.s==='farola'?38:9)))o.cosa.push({x:fx,y:fy,s:'farola'});
        const e=d+3,ex=a.x+(ux*e+uy*m*(v.w/2-1.1))/U,ey=a.y+(uy*e-ux*m*(v.w/2-1.1))/U+1.2/U;if(e<L-5&&hash(Math.round(a.x*U+e),ty,8)<.4){const ho=Math.abs(uy)<.24,ve=Math.abs(ux)<.24;if((ho||ve)&&!o.cosa.some(c=>Math.hypot(c.x-ex,c.y-ey)*U<(c.s==='farola'?7:24)))o.cosa.push({x:ex,y:ey,s:(ho?'cocheh':'cochev')+Math.floor(hash(Math.round(e*7),Math.round(a.y*U),4)*3)})}}}}
function lee(buf,z,x,y){const o={pol:[],via:[],casas:[],gen:[],cosa:[],poi:[]};if(!buf)return o;const t=new MVT.VectorTile(new MVT.Pbf(new Uint8Array(buf))),L=t.layers;
  const cada=(n,f)=>{const l=L[n];if(l)for(let i=0;i<l.length;i++)f(l.feature(i),l.extent)};
  cada('place',(f,e)=>{const p=f.properties,g=f.loadGeometry()[0][0],n=p['name:es']||p.name;if(n&&/town|village|suburb|hamlet|neighbourhood|quarter/.test(p.class))lugares.set(n,{n,c:p.class,x:(x+g.x/e)*2**(Z-z),y:(y+g.y/e)*2**(Z-z)})});
  if(z!==Z)return o;
  const geo=(f,e,ex)=>{const g=f.loadGeometry();let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const r of g)for(const q of r){q.x/=e;q.y/=e;a=Math.min(a,q.x);b=Math.min(b,q.y);c=Math.max(c,q.x);d=Math.max(d,q.y)}return{g,b:[a,b,c,d],...ex}};
  const pol=(f,e,k)=>k&&f.type===3&&o.pol.push(geo(f,e,{k}));
  cada('landcover',(f,e)=>pol(f,e,{farmland:2,grass:3,wood:4,sand:5,rock:0,wetland:3}[f.properties.class]));
  cada('landuse',(f,e)=>pol(f,e,UM(f.properties.class)));cada('park',(f,e)=>pol(f,e,0));cada('water',(f,e)=>pol(f,e,6));
  o.pol.sort((a,b)=>a.k-b.k);
  cada('transportation',(f,e)=>{const p=f.properties;if(f.type!==2||p.brunnel==='tunnel'||!ANCHO[p.class])return;o.via.push(geo(f,e,{w:ANCHO[p.class]*(p.ramp?.6:1),t:/path|track/.test(p.class)?0:ANCHO[p.class]>=9.5?2:1}))});
  cada('building',(f,e)=>{if(f.type===3){const g=geo(f,e,{});g.k=Math.floor(hash(Math.round(g.b[0]*4096),Math.round(g.b[1]*4096),x+y)*4);o.casas.push(g)}});
  const pois=[];cada('poi',(f,e)=>{const q=f.properties,g=f.loadGeometry()[0]?.[0];if(!g)return;const t=tipo(q.class,q.subclass);if(t)pois.push({x:g.x/e,y:g.y/e,t,n:q['name:es']||q.name||'',r:t==='iglesia'||t==='cole'?11:6,o:q.rank||99})});
  pois.sort((a,b)=>b.r-a.r||(b.n?1:0)-(a.n?1:0)||a.o-b.o);for(const q of pois)if(q.x>=0&&q.y>=0&&q.x<1&&q.y<1&&!o.poi.some(k=>Math.hypot(k.x-q.x,k.y-q.y)*2158<(k.t===q.t?26:14)))o.poi.push(q);
  levanta(o,x,y);
  o.nom=[];cada('transportation_name',(f,e)=>{const n=f.properties['name:es']||f.properties.name;if(n&&f.type===2)o.nom.push(geo(f,e,{n}))});return o}
const tipo=(c,b)=>c==='place_of_worship'?'iglesia':/school|college|kindergarten|university/.test(c)?'cole':/^(bar|beer|cafe|restaurant|fast_food|ice_cream)$/.test(c)?'bar':c==='bus'||b==='bus_stop'?'parada':/^(grocery|shop|clothing_store|bakery|alcohol_shop|hairdresser|laundry)$/.test(c)?'tienda':/^(pharmacy|hospital|doctors)$/.test(c)||b==='pharmacy'?'salud':c==='fuel'?'gasolina':/^(playground|park|garden)$/.test(c)?'fuente':c==='post'?'correos':'';
function tesela(z,x,y){const k=z+'/'+x+'/'+y;let t=teselas.get(k);if(t&&(t.d||!t.mal||performance.now()-t.mal<6000))return t;t={};teselas.set(k,t);
  baja(z,x,y).then(b=>{t.d=lee(b,z,x,y);Mapa.fallo=false}).catch(()=>{t.mal=performance.now();Mapa.fallo=true});
  if(teselas.size>40)teselas.delete(teselas.keys().next().value);return t}
/* ---- colores ---- */
const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const P={tierra:['#dccf86','#cfc074','#e9dfa3'],barrio:['#a6d873','#98cc66','#b9e588'],huerta:['#b98b54','#7fb04c','#c99c63'],cesped:['#7ecb5f','#6fbd53','#93dc72'],bosque:['#5fb058','#53a24e','#6fc066'],arena:['#f6e2a0','#ecd488','#fff0bd'],agua:['#3fa9e0','#3799d2','#8fdcff']};
const PAL=Object.values(P).map(a=>a.map(rgb)),AC=rgb('#f3ead6'),AB=rgb('#c3a884'),CA=rgb('#ecd9b0'),CB=rgb('#dfc99a'),AS=rgb('#8d88a6'),AT=rgb('#827d9b'),RA=rgb('#fff6d8'),SE=rgb('#d6b27a'),INK=rgb('#3a2350');
const TEJ=[['#f4eee2','#fffdf6','#d9cfc0'],['#e58a5c','#f7a878','#c86f45'],['#ffd98a','#ffeab5','#e5b861'],['#f3b3b6','#ffd0d0','#d98f96']].map(a=>a.map(rgb)),PAR=['#d8cbb8','#f6ead2','#fff3d4','#fbe3e0'].map(rgb),VEN=rgb('#4f7fb8'),PUE=rgb('#3f8f6b');
/* ---- dibujos sueltos ---- */
const sp=(w,h,f)=>{const c=document.createElement('canvas');c.width=w+2;c.height=h+2;const g=c.getContext('2d',{willReadFrequently:true});const R=(col,...r)=>{g.fillStyle=col;for(let i=0;i<r.length;i+=4)g.fillRect(r[i]+1,r[i+1]+1,r[i+2],r[i+3])};f(R,g);
  const d=g.getImageData(0,0,w+2,h+2),a=d.data,s=a.slice(),W=w+2;for(let y=0;y<h+2;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!s[i+3]&&((x&&s[i-1])||(x<W-1&&s[i+7])||(y&&s[i-W*4+3])||(y<h+1&&s[i+W*4+3])))a.set([...INK,255],i)}g.putImageData(d,0,0);return c};
const palma=sp(23,26,R=>{R('#a8703f',10,10,3,16);R('#c98c55',10,12,2,2,10,16,2,2,10,20,2,2);R('#2f8f4a',4,4,15,4,1,7,6,3,16,7,6,3,0,9,3,4,20,9,3,4,6,2,4,3,13,2,4,3,7,8,3,5,13,8,3,5);R('#55bf5f',6,4,5,2,12,4,5,2,2,7,4,1,17,7,4,1,7,2,2,1,14,2,2,1);R('#e58a3c',9,9,2,2,12,9,2,2)});
const arbol=sp(17,21,R=>{R('#94613a',7,15,3,6);R('#3c8f45',3,1,11,15,1,4,15,9);R('#5cb857',4,2,8,6,2,5,7,5);R('#86d873',5,3,4,2,3,6,2,2);R('#2f7a3c',9,11,5,3,4,13,4,2)});
const cardon=sp(13,15,R=>{R('#3f9a63',5,1,3,14,1,5,2,6,1,9,5,2,10,4,2,6,8,8,4,2);R('#74cf8c',5,1,1,12,1,5,1,4,10,4,1,4);R('#ff6f8e',5,0,3,1,10,3,2,1)});
const mata=sp(9,6,R=>{R('#4d9b46',1,2,7,4,0,3,9,2);R('#79c95f',2,2,3,1);R('#ff7fa2',2,3,1,1,6,2,1,1)});
const roca=sp(10,7,R=>{R('#7b7286',1,1,8,6,0,3,10,4);R('#a49bb0',2,1,4,2)});
const casa=(m,m2,te,te2,pu,o)=>sp(25,35,R=>{
  if(o.teja){R(te,0,3,25,14);R(te2,0,6,25,1,0,10,25,1,0,14,25,1);for(let i=2;i<25;i+=4)R(te2,i,3,1,14);R('#fff6',1,3,23,1)}
  else{R(m2,0,1,25,16);R(te,2,3,21,12);R('#ffffff70',2,3,21,1,2,3,1,12);
    if(o.ropa){R('#6b5a72',4,5,1,8,20,5,1,8,4,5,17,1);R('#fff',6,6,4,5);R('#e8235b',11,6,3,4);R('#3fa9e0',15,6,4,6)}
    if(o.agua){R('#7a7390',14,5,7,7);R('#aaa3bd',14,5,7,2,14,5,2,7)}
    if(o.plantas){R('#b5623c',4,10,4,3,17,10,4,3);R('#4fae57',3,7,6,4,16,7,6,4);R('#ff7fa2',4,7,1,1,7,8,1,1,18,7,1,1)}}
  R(m,0,17,25,18);R(m2,0,17,25,1,0,32,25,3,23,18,2,14);
  const v=(x,y)=>{R('#fff',x-1,y-1,7,8);R('#4f7fb8',x,y,5,6);R('#9fd0ee',x,y,2,2);R(pu,x-2,y-1,1,8,x+6,y-1,1,8)};
  if(o.balcon){v(9,19);R('#8a5730',5,25,15,1,5,28,15,1);for(let i=5;i<20;i+=2)R('#8a5730',i,25,1,4);R('#b87a45',5,24,15,1);R(pu,10,29,6,6);R('#ffcf33',14,32,1,1)}
  else{v(16,22);R('#fff',4,21,8,14);R(pu,5,22,6,13);R('#ffffff50',6,23,1,11);R('#ffcf33',9,29,1,1)}
  if(o.maceta){R('#b5623c',1,32,3,3);R('#4fae57',0,29,5,3);R('#ff7fa2',1,29,1,1,3,30,1,1)}});
const CASAS_L=[0,1,0,1,0,0,0,0],CASAS=[casa('#fffdf4','#ddd3c4','#efe6d6','#fff','#3f8f6b',{ropa:1,maceta:1}),casa('#ffd98c','#e2b35c','#e08a58','#bd6338','#3b6fb5',{teja:1,balcon:1}),casa('#ffc4c0','#e09a98','#f3dcd2','#fff','#e8235b',{agua:1}),casa('#fffdf4','#ddd3c4','#e08a58','#bd6338','#8a5730',{teja:1,balcon:1,maceta:1}),casa('#bfe3f2','#8fbdd6','#e6eef0','#fff','#2f6f9e',{plantas:1,maceta:1}),casa('#ffd98c','#e2b35c','#f7e8c6','#fff','#3f8f6b',{ropa:1}),casa('#f6a97c','#d6824f','#f3dcc6','#fff','#6a3d7c',{agua:1,maceta:1}),casa('#fffdf4','#ddd3c4','#efe6d6','#fff','#e8235b',{plantas:1})];
const MICASA=sp(29,41,R=>{R('#e8235b',0,8,29,14);R('#b3174a',0,12,29,1,0,16,29,1,0,20,29,1);for(let i=2;i<29;i+=4)R('#b3174a',i,8,1,14);R('#ff8fb0',1,8,27,1);R('#6b5a72',22,0,1,9);R('#ffcf33',23,0,6,4);R('#fffdf4',0,22,29,19);R('#ddd3c4',0,22,29,1,0,39,29,2);R('#fff',4,26,9,15);R('#2f9e8f',5,27,7,14);R('#ffcf33',10,34,1,1);R('#fff',17,26,9,9);R('#4f7fb8',18,27,7,7);R('#e8235b',7,29,1,1,9,29,1,1,7,30,3,1,8,31,1,1);R('#b5623c',16,38,11,3);R('#4fae57',15,35,13,3);R('#ff7fa2',17,35,1,1,21,36,1,1,25,35,1,1)});
const letrero=(c,c2,f)=>sp(27,31,R=>{R('#fffdf4',1,9,25,22);R('#ddd3c4',1,28,25,3);for(let i=0;i<27;i+=6){R(c,i,8,3,7);R('#fff',i+3,8,3,7)}R(c,3,0,21,8);R(c2,3,7,21,1);R('#4f7fb8',4,18,10,8);R('#9fd0ee',4,18,4,3);R('#8a5730',17,18,6,13);f(R)});
const SITIO={iglesia:sp(37,52,R=>{R('#fffdf4',0,24,37,28);R('#ddd3c4',0,49,37,3,34,24,3,25);R('#e08a58',0,18,37,8);R('#bd6338',0,21,37,1,0,24,37,1);R('#fffdf4',12,9,13,43);R('#ddd3c4',22,9,3,40);R('#e08a58',11,5,15,5);R('#bd6338',11,8,15,1);R('#5b4a6b',18,0,1,5,17,1,3,1);R('#2f1540',16,12,5,7);R('#ffcf33',17,14,3,4);R('#8a5730',14,38,9,14);R('#6b3f20',18,38,1,14);R('#e8235b',17,26,3,7);R('#4f7fb8',4,32,4,8,29,32,4,8)}),
  cole:sp(43,36,R=>{R('#f3c46a',0,12,43,24);R('#d19c3f',0,33,43,3);R('#e6eef0',0,3,43,10);R('#b9c7cf',0,11,43,1);R('#4f7fb8',3,17,7,7,12,17,7,7,25,17,7,7,34,17,7,7);R('#9fd0ee',3,17,3,2,12,17,3,2,25,17,3,2,34,17,3,2);R('#2f9e8f',18,25,8,11);R('#6b5a72',21,0,1,8);R('#e8235b',22,0,6,1);R('#ffcf33',22,1,6,2);R('#e8235b',22,3,6,1)}),
  bar:letrero('#e8235b','#a50f3b',R=>{R('#fff',11,1,5,5,16,2,2,3);R('#ffcf33',12,2,3,3)}),tienda:letrero('#2f9e8f','#1f7a70',R=>{R('#fff',10,3,7,4,12,1,3,2)}),salud:letrero('#3f9b56','#27733a',R=>{R('#fff',12,1,3,6,10,3,7,2)}),correos:letrero('#e0a21c','#b27c0c',R=>{R('#fff',9,1,9,6);R('#b27c0c',10,2,1,1,16,2,1,1,11,3,5,1)}),
  gasolina:sp(27,28,R=>{R('#e8235b',0,2,27,6);R('#fff',0,5,27,1);R('#b9c7cf',2,8,2,20,23,8,2,20);R('#fffdf4',10,14,8,14);R('#2f1540',12,16,4,4);R('#e8235b',10,24,8,2)}),
  parada:sp(17,25,R=>{R('#8d88a6',2,4,1,21,14,4,1,21);R('#3b6fb5',0,2,17,4);R('#7aa8dd',0,2,17,1);R('#bfe3f280',3,7,11,10);R('#8a5730',3,18,11,2);R('#fff',6,3,5,2)}),
  fuente:sp(23,18,R=>{R('#b9b2c4',0,9,23,8);R('#dcd6e4',0,9,23,2);R('#3fa9e0',2,11,19,4);R('#b9b2c4',10,3,3,9);R('#8fdcff',8,1,7,3,6,4,2,4,15,4,2,4)})};
const COSA={farola:sp(6,23,R=>{R('#4a4668',2,5,2,18,1,21,4,2);R('#ffe9a0',0,1,6,4);R('#4a4668',1,0,4,1)})};['#e8235b','#3f8fd0','#f4eee2'].forEach((c,i)=>{COSA['cocheh'+i]=sp(24,14,R=>{R(c,0,6,24,6,4,1,14,6);R('#9fd0ee',6,2,5,4,12,2,5,4);R('#2f1540',3,11,5,3,16,11,5,3);R('#ffcf33',22,7,2,2)});COSA['cochev'+i]=sp(13,21,R=>{R(c,0,4,13,15,1,1,11,4);R('#9fd0ee',2,3,9,5,2,14,9,2);R('#ffffff60',2,9,9,1);R('#2f1540',0,18,3,3,10,18,3,3);R('#ffcf33',1,17,2,1,10,17,2,1)})});
/* palmeras que se mecen: tres posturas */
const PALMAS=[-1,0,1].map(k=>{const c=document.createElement('canvas');c.width=palma.width+2;c.height=palma.height;const g=c.getContext('2d');for(let y=0;y<c.height;y++)g.drawImage(palma,0,y,palma.width,1,1+(y<12?k:0),y,palma.width,1);return c});
/* ---- un trozo de mapa ---- */
const S=CH+2*M,mc=document.createElement('canvas');mc.width=mc.height=S;const mg=mc.getContext('2d',{willReadFrequently:true});
function trozo(cx,cy,L){const T=TP[L],ox=cx*CH-M,oy=cy*CH-M,mpp=1/(T/2158),ts=[];let falta=false;
  for(let x=Math.floor(ox/T);x<=Math.floor((ox+S)/T);x++)for(let y=Math.floor(oy/T);y<=Math.floor((oy+S)/T);y++){const t=tesela(Z,x,y);if(t.d)ts.push([t.d,x,y]);else falta=true}
  if(falta)return null;
  const cl=new Uint8Array(S*S),A=S*S;
  const ve=(b,x,y,m)=>(x+b[2])*T>=ox-m&&(x+b[0])*T<=ox+S+m&&(y+b[3])*T>=oy-m&&(y+b[1])*T<=oy+S+m;
  const pinta=(k,f,out=cl)=>{mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,S,S);if(!f())return;const d=mg.getImageData(0,0,S,S).data;for(let i=0;i<A;i++)if(d[i*4+3]>127)out[i]=k};
  const ruta=(q,x,y)=>{for(const r of q.g)for(let i=0;i<r.length;i++){const X=(x+r[i].x)*T-ox,Y=(y+r[i].y)*T-oy;i?mg.lineTo(X,Y):mg.moveTo(X,Y)}};
  const llena=(sel,k,out)=>pinta(k,()=>{let n=0;for(const[d,x,y]of ts)for(const q of sel(d))if(ve(q.b,x,y,4)){mg.beginPath();ruta(q,x,y);mg.fill('evenodd');n++}return n},out);
  for(let k=1;k<7;k++)llena(d=>d.pol.filter(q=>q.k===k),k);
  const lin=(t,k,ex,dash)=>pinta(k,()=>{let n=0;mg.lineCap=dash?'butt':'round';mg.lineJoin='round';mg.setLineDash(dash||[]);for(const[d,x,y]of ts)for(const q of d.via)if(q.t===t&&ve(q.b,x,y,30)){mg.beginPath();ruta(q,x,y);mg.lineWidth=dash?1.4:Math.max(L?1.6:3,q.w/mpp+ex);mg.stroke();n++}mg.setLineDash([]);return n});
  if(!L||1)lin(0,12,0);lin(1,7,L?1:4);lin(2,7,L?1.5:5);lin(1,8,0);lin(2,9,0);if(!L)lin(2,10,0,[7,7]);
  const casa=new Uint8Array(S*S);for(let k=0;k<4;k++)llena(d=>d.casas.filter(q=>q.k===k),k+1,casa);
  const H=L?4:13,muro=new Uint8Array(A),alto=new Uint8Array(A),tej=new Uint8Array(A);
  for(let i=A-1;i>=0;i--)if(casa[i]){muro[i]=casa[i];alto[i]=i+S<A&&casa[i+S]===casa[i]?Math.min(250,alto[i+S]+1):0;if(i>=H*S)tej[i-H*S]=casa[i]}
  const im=mg.createImageData(S,S),o=im.data,luz=[];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,wx=ox+x,wy=oy+y,c=cl[i];let q;
    if(tej[i]){const k=tej[i],n=(a)=>a>=0&&a<A&&tej[a]===k;
      q=!n(i-1)&&x||!n(i+1)&&x<S-1||!n(i-S)&&y||!n(i+S)&&y<S-1?INK:!L&&(!n(i-2*S)||!n(i-2))?TEJ[k-1][1]:!L&&(!n(i+2)||!n(i+2*S))?TEJ[k-1][2]:TEJ[k-1][!L&&k===2?(wy%4===0?2:0):0];
      if(!L&&k!==2){const gx=Math.floor(wx/22),gy=Math.floor(wy/20),lx=wx-gx*22-6,ly=wy-gy*20-6;if(lx>=0&&lx<7&&ly>=0&&ly<7&&hash(gx,gy,5)<.4&&(()=>{const e=i-(lx-3)-(ly-3)*S;return n(e-7*S)&&n(e+7*S)&&n(e-7)&&n(e+7)&&n(e)})())q=lx===0||ly===0||lx===6||ly===6?INK:hash(gx,gy,6)<.5?rgb('#5aa7d8'):rgb('#b9b2c4')}}
    else if(muro[i]){const k=muro[i],h=alto[i];q=PAR[k-1];if(!L){const lx=((wx%11)+11)%11,b=x&&x<S-1&&muro[i-1]===k&&muro[i+1]===k;
        if(!b||h===0)q=INK;else if(h>10)q=TEJ[k-1][2];else if(h>3&&h<9&&lx>2&&lx<7&&muro[i-4]===k&&muro[i+4]===k){q=h===4||h===8||VEN;if(lx===4&&h===6)luz.push(x-M,y-M)}else if(h<3&&lx===9)q=[q[0]-14,q[1]-14,q[2]-14]}else if(h===0)q=INK}
    else{const r=hash(wx>>1,wy>>1),u=hash(wx>>4,wy>>4,3);
      if(c<7){const p=PAL[c];q=p[0];
        if(c===2)q=((wx+wy)>>2)%3===0?p[1]:p[0];else if(c===6){const w=((wx>>1)+((wy>>2)%2)*7)%14;q=wy%8===0&&w<4?p[2]:u<.4?p[1]:p[0]}
        else if(r<.05)q=p[1];else if(r>.965)q=p[2];else if(u<.33)q=[(p[0][0]*3+p[1][0])>>2,(p[0][1]*3+p[1][1])>>2,(p[0][2]*3+p[1][2])>>2];
        if(c===6&&y&&cl[i-S]!==6&&cl[i-S]<7)q=[232,250,255]}
      else if(c===7){q=AC;const n=[i-1,i+1,i-S,i+S];if(n.some(a=>a>=0&&a<A&&cl[a]<7))q=AB}
      else if(c===8)q=r<.06?CB:CA;else if(c===9)q=r<.07?AT:AS;else if(c===10)q=RA;else q=r<.12?AB:SE;
      if(!L){const s=i-2-S;if(s>=0&&(casa[s]||casa[i-3]))q=[q[0]*.78|0,q[1]*.74|0,q[2]*.84|0]}}
    const j=i*4;o[j]=q[0];o[j+1]=q[1];o[j+2]=q[2];o[j+3]=255}
  const c=document.createElement('canvas');c.width=c.height=CH;const g=c.getContext('2d');g.putImageData(im,-M,-M);
  /* todo lo que está de pie, de atrás a delante */
  const Q=[],bul=[],far=[],pal=[],PX=(x,k,o0)=>Math.round((k+x)*T)-o0,fuera=(X,Y)=>X<-26||Y<-2||X>S+26||Y>S+58;
  for(const[d,x,y]of ts){
    for(const h of d.gen){const X=PX(h.x,x,ox),Y=PX(h.y,y,oy);if(fuera(X,Y))continue;Q.push([Y,X,Y,L?null:CASAS[h.k],h.k]);bul.push([X,Y,L?4:13,L?7:36])}
    for(const p of d.poi){const X=PX(p.x,x,ox),Y=PX(p.y,y,oy);if(!fuera(X,Y)){Q.push([Y,X,Y,SITIO[p.t],-1]);bul.push([X,Y,L?9:SITIO[p.t].width/2,L?18:SITIO[p.t].height])}}
    if(!L)for(const p of d.cosa){const X=PX(p.x,x,ox),Y=PX(p.y,y,oy);if(!fuera(X,Y)&&cl[Math.max(0,Math.min(S-1,Y))*S+Math.max(0,Math.min(S-1,X))]!==9||p.s[0]==='c'&&!fuera(X,Y)){Q.push([Y,X,Y,COSA[p.s],-2]);bul.push([X,Y,6,20]);if(p.s==='farola')far.push([X-M,Y-M-19])}}}
  const G=L?9:19;for(let gy=Math.floor(oy/G);gy<=(oy+S)/G;gy++)for(let gx=Math.floor(ox/G);gx<=(ox+S)/G;gx++){const h=hash(gx,gy,9),x=Math.round(gx*G+hash(gx,gy,1)*(G-4)),y=Math.round(gy*G+hash(gx,gy,2)*(G-4)),X=x-ox,Y=y-oy;if(X<5||Y<3||X>=S-5||Y>=S-2)continue;const i=Y*S+X,k=cl[i];if(k>4)continue;let libre=true;for(let a=-4;a<=4;a+=2)for(let b=-2;b<=1;b++){const j=i+a+b*S;if(cl[j]>5||casa[j]||tej[j]||muro[j])libre=false}if(!libre)continue;
      const s=k===4?(h<.8?arbol:0):k===3?(h<.2?palma:h<.36?mata:h<.44?arbol:0):k===1?(h<.13?palma:h<.32?mata:h<.38?arbol:0):k===0?(h<.09?cardon:h<.2?mata:h<.25?roca:h<.27?palma:0):0;if(!s)continue;
      const w=s.width/2*(L?.4:1);if(bul.some(q=>Math.abs(q[0]-X)<q[2]+w&&Y>q[1]-q[3]-1&&Y<q[1]+(L?4:s.height*.8)))continue;
      if(s===palma&&!L){pal.push([X-M,Y-M]);continue}Q.push([Y,X,Y,s,-3])}
  Q.sort((a,b)=>a[0]-b[0]);
  for(const[,X0,Y0,s,k]of Q){const X=X0-M,Y=Y0-M;if(L){if(k>=0){const c=['#fffdf4','#e08a58','#ffc4c0','#e08a58','#bfe3f2','#ffd98c','#f6a97c','#fffdf4'][k];g.fillStyle='#3a2350';g.fillRect(X-4,Y-8,8,9);g.fillStyle=c;g.fillRect(X-3,Y-7,6,4);g.fillStyle='#fffaf0';g.fillRect(X-3,Y-3,6,3)}else if(s===mata||s===roca)continue;else{const e=k===-1?.6:.36,w=Math.round(s.width*e),h=Math.round(s.height*e);g.drawImage(s,X-(w>>1),Y-h+1,w,h)}}
    else{const w=s.width;g.fillStyle='#2f154030';if(k===-3)g.fillRect(X-6,Y-1,13,3);else if(k===-2)g.fillRect(X-(w>>1)+1,Y-1,w,3);else{g.fillRect(X-(w>>1)+3,Y-6,w+1,8)}g.drawImage(s,X-(w>>1),Y-s.height+2);if(k>=0)luz.push(...(CASAS_L[k]?[X0-2-M+1,Y0-14-M]:[X0+5-M,Y0-10-M]))}}
  return{c,far,pal,luz:luz.filter((_,i)=>hash(cx*97+(i>>1),cy,4)<.6)}}
const trozos=new Map();
function dame(cx,cy,L){const k=L+':'+cx+':'+cy;let t=trozos.get(k);if(t){trozos.delete(k);trozos.set(k,t)}return t}
function pon(cx,cy,L,t){trozos.set(L+':'+cx+':'+cy,t);if(trozos.size>90){const k=trozos.keys().next().value;trozos.get(k).c.close?.();trozos.delete(k)}}
function hazlo(cx,cy,L){const t=trozo(cx,cy,L);if(t)pon(cx,cy,L,t);return!!t}
const d2=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
function calle(x,y){let m=22/2158,n='';const X=Math.floor(x),Y=Math.floor(y),t=teselas.get(Z+'/'+X+'/'+Y)?.d;if(!t?.nom)return'';const p={x:x-X,y:y-Y};for(const q of t.nom){if(p.x<q.b[0]-m||p.x>q.b[2]+m||p.y<q.b[1]-m||p.y>q.b[3]+m)continue;for(const r of q.g)for(let i=1;i<r.length;i++){const d=d2(p,r[i-1],r[i]);if(d<m){m=d;n=q.n}}}return n}
/* ---- andar por las calles ---- */
const U=2158,cerca=(x,y,m,f)=>{for(let a=Math.floor(x-m);a<=Math.floor(x+m);a++)for(let b=Math.floor(y-m);b<=Math.floor(y+m);b++){const d=teselas.get(Z+'/'+a+'/'+b)?.d;if(d?.via)f(d,a,b)}};
function enVia(x,y,max=60){const m=max/U;let B=m,o=null;cerca(x,y,m,(d,a,b)=>{const p={x:x-a,y:y-b};for(const v of d.via){if(p.x<v.b[0]-B||p.x>v.b[2]+B||p.y<v.b[1]-B||p.y>v.b[3]+B)continue;for(const r of v.g)for(let i=1;i<r.length;i++){const q=r[i-1],w=r[i],dx=w.x-q.x,dy=w.y-q.y,t=Math.max(0,Math.min(1,((p.x-q.x)*dx+(p.y-q.y)*dy)/(dx*dx+dy*dy||1))),X=q.x+t*dx,Y=q.y+t*dy,k=Math.hypot(p.x-X,p.y-Y);if(k<B){B=k;o={x:a+X,y:b+Y,d:k*U}}}}});return o}
const enPol=(q,x,y)=>{let c=false;if(x<q.b[0]||x>q.b[2]||y<q.b[1]||y>q.b[3])return c;for(const r of q.g)for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i].y>y)!==(r[j].y>y)&&x<(r[j].x-r[i].x)*(y-r[i].y)/(r[j].y-r[i].y)+r[i].x)c=!c;return c};
function enBarrio(x,y){const a=Math.floor(x),b=Math.floor(y),d=teselas.get(Z+'/'+a+'/'+b)?.d;return!!d?.pol&&d.pol.some(q=>q.k===1&&enPol(q,x-a,y-b))&&!d.pol.some(q=>q.k===3&&enPol(q,x-a,y-b))}
function camino(A,B){const C=3/U,x0=Math.min(A.x,B.x)-90/U,y0=Math.min(A.y,B.y)-90/U,w=Math.ceil((Math.max(A.x,B.x)+90/U-x0)/C),h=Math.ceil((Math.max(A.y,B.y)+90/U-y0)/C);if(w*h>4e5)return[B];const v=new Uint8Array(w*h),de=new Int32Array(w*h).fill(-1);
  cerca((A.x+B.x)/2,(A.y+B.y)/2,Math.max(w,h)*C/2,(d,a,b)=>{for(const q of d.via)for(const r of q.g)for(let i=1;i<r.length;i++){const p=r[i-1],s=r[i],n=Math.ceil(Math.hypot(s.x-p.x,s.y-p.y)/C*2)||1;for(let k=0;k<=n;k++){const X=Math.floor((a+p.x+(s.x-p.x)*k/n-x0)/C),Y=Math.floor((b+p.y+(s.y-p.y)*k/n-y0)/C);if(X>=0&&Y>=0&&X<w&&Y<h)v[Y*w+X]=1}}});
  const id=p=>Math.floor((p.y-y0)/C)*w+Math.floor((p.x-x0)/C),a=id(A),b=id(B);v[a]=v[b]=1;let f=[a];de[a]=a;while(f.length&&de[b]<0){const n=[];for(const i of f){const x=i%w,y=i/w|0;for(const[X,Y]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const q=x+X,z=y+Y,j=z*w+q;if(q<0||z<0||q>=w||z>=h||!v[j]||de[j]>=0)continue;de[j]=i;n.push(j)}}f=n}
  if(de[b]<0)return[B];const o=[];for(let i=b;i!==a;i=de[i])o.push(i);o.reverse();const P=[];for(let i=1;i<o.length-1;i+=2){const p=enVia(x0+(o[i]%w+.5)*C,y0+((o[i]/w|0)+.5)*C,8);if(p)P.push(p)}P.push(B);return P}
/* la casita más cercana, para hacerla tuya */
function casaCerca(x,y){let m=45/U,o={x,y};cerca(x,y,m,(d,a,b)=>{for(const h of d.gen){const k=Math.hypot(a+h.x-x,b+h.y-y);if(k<m){m=k;o={x:a+h.x,y:b+h.y}}}});return o}
function sitios(x,y,m,f){cerca(x,y,m/U,(d,a,b)=>{for(const p of d.poi)if(p.n&&p.t!=='parada'&&Math.hypot(a+p.x-x,b+p.y-y)<m/U)f(p.n,a+p.x,b+p.y,SITIO[p.t].height)})}
const PESO={town:1.7,village:1.4,suburb:1,quarter:.9,hamlet:.8,neighbourhood:.6};
function zona(x,y){const a=Math.floor(x/4),b=Math.floor(y/4);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)tesela(12,a+i,b+j);let m=1e9,n='';lugares.forEach(l=>{const r=Math.hypot(l.x-x,l.y-y)*2.158,d=r/PESO[l.c];if(r<5&&d<m){m=d;n=l.n}});return n}
return{trozo,pon,lon2,lat2,enVia,enBarrio,camino,casaCerca,sitios,PALMAS,MICASA,hash,TP,CH,dame,hazlo,calle,zona,lugares,sp,fallo:false}})();
