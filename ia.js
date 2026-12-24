/* IA en el propio móvil: 1) encuentra y recorta al gato, 2) saca su huella */
importScripts('ort.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths={mjs:new URL('ortglue.js',self.location.href).href,wasm:new URL('ort.wasm',self.location.href).href};
let seg,emb,loading;
const SIZE={'seg.bin':7048659,'emb.bin':5982773,'ort.wasm':11246032},got={};
async function grab(f){
  let c,r;try{c=await caches.open('ia-v1');r=await c.match(f)}catch(e){}
  if(!r){r=await fetch(f);if(r.ok)try{await c?.put(f,r.clone())}catch(e){}}
  if(!r.ok)throw Error('No se pudo descargar '+f);
  if(!r.body)return new Uint8Array(await r.arrayBuffer());
  const rd=r.body.getReader(),parts=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got[f]=n;
    postMessage({k:'load',p:Math.min(1,Object.values(got).reduce((a,b)=>a+b,0)/Object.values(SIZE).reduce((a,b)=>a+b,0))})}
  const o=new Uint8Array(n);let i=0;for(const p of parts){o.set(p,i);i+=p.length}return o}
const load=()=>loading??=(async()=>{
  const[a,b,w]=await Promise.all(['seg.bin','emb.bin','ort.wasm'].map(grab));
  ort.env.wasm.wasmBinary=w.buffer;
  const o={executionProviders:['wasm']};
  seg=await ort.InferenceSession.create(a,o);emb=await ort.InferenceSession.create(b,o);
  postMessage({k:'ready'})})().catch(e=>{loading=null;throw e});
const iou=(a,b)=>{const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w<=0||h<=0)return 0;const i=w*h;return i/((a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i)};
async function find(px){
  const N=640*640,x=new Float32Array(N*3);for(let i=0;i<N;i++){x[i]=px[i*4]/255;x[N+i]=px[i*4+1]/255;x[2*N+i]=px[i*4+2]/255}
  const r=await seg.run({images:new ort.Tensor('float32',x,[1,3,640,640])}),d=r.output0.data,p=r.output1.data,C=8400;
  const c=[];for(let i=0;i<C;i++){const s=d[(4+15)*C+i];if(s<.25)continue;const X=d[i],Y=d[C+i],W=d[2*C+i],H=d[3*C+i];c.push({s,i,b:[X-W/2,Y-H/2,X+W/2,Y+H/2]})}
  c.sort((a,b)=>b.s-a.s);const k=[];for(const q of c)if(k.length<6&&k.every(z=>iou(z.b,q.b)<.5))k.push(q);
  /* el protagonista: grande y seguro */
  const area=q=>(q.b[2]-q.b[0])*(q.b[3]-q.b[1]);k.sort((a,b)=>b.s*Math.sqrt(area(b))-a.s*Math.sqrt(area(a)));
  if(!k.length)return null;const t=k[0],m=new Float32Array(25600);
  for(let j=0;j<32;j++){const w=d[(84+j)*C+t.i],o=j*25600;for(let q=0;q<25600;q++)m[q]+=w*p[o+q]}
  for(let q=0;q<25600;q++)m[q]=1/(1+Math.exp(-m[q]));
  return{box:t.b,s:t.s,count:k.filter(q=>q.s>.45).length,mask:m}}
async function print(px,mk){
  const N=65536,x=new Float32Array(N*3),m=new Float32Array(N);
  for(let i=0;i<N;i++){const on=mk[i]>127;m[i]=on?1:0;for(let c=0;c<3;c++)x[c*N+i]=on?(px[i*4+c]-127)/128:0}
  const r=await emb.run({x:new ort.Tensor('float32',x,[1,3,256,256]),m:new ort.Tensor('float32',m,[1,1,256,256])});
  return{b:Array.from(r.b.data),c:Array.from(r.c.data)}}
onmessage=async({data:q})=>{try{await load();
  if(q.k==='find')postMessage({id:q.id,r:await find(q.px)});
  else if(q.k==='print')postMessage({id:q.id,r:await print(q.px,q.mk)});
  else postMessage({id:q.id,r:1})}catch(e){postMessage({id:q.id,err:String(e&&e.message||e)})}};
