/* Dibuja los trozos de mapa aparte, para que la pantalla no se frene. */
self.document={createElement:()=>new OffscreenCanvas(8,8)};
importScripts('mvt.js','mapa.js?6');
let cola=[],vivo=false;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
async function curra(){if(vivo)return;vivo=true;while(cola.length){let hecho=false;for(let i=0;i<cola.length;i++){const[L,cx,cy]=cola[i],t=Mapa.trozo(cx,cy,L);if(!t)continue;cola.splice(i,1);const c=t.c.transferToImageBitmap();postMessage({L,cx,cy,t:{...t,c}},[c]);hecho=true;break}await espera(hecho?0:90)}vivo=false}
onmessage=e=>{cola=e.data;curra()};
postMessage({listo:1});
