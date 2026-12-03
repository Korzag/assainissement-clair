"use strict";
(()=>{
 const PREFIX="public/assets/illustrations/";
 const ARCHIVE="/assets/ARTHESYA_illustrations_site.zip?v=bedb28e5";
 const MAX_FILE=8*1024*1024;
 let zipPromise;
 const cache=new Map();
 function indexZip(buffer){
  const v=new DataView(buffer);let end=-1;
  for(let i=buffer.byteLength-22;i>=Math.max(0,buffer.byteLength-65557);i--){if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===buffer.byteLength){end=i;break;}}
  if(end<0||v.getUint16(end+4,true)!==0||v.getUint16(end+6,true)!==0)throw Error("Archive ZIP non reconnue");
  let off=v.getUint32(end+16,true);const count=v.getUint16(end+10,true),entries=new Map(),decoder=new TextDecoder();
  for(let i=0;i<count;i++){
   if(off+46>buffer.byteLength||v.getUint32(off,true)!==0x02014b50)throw Error("Index ZIP invalide");
   const flags=v.getUint16(off+8,true),method=v.getUint16(off+10,true),size=v.getUint32(off+20,true),raw=v.getUint32(off+24,true),nl=v.getUint16(off+28,true),extra=v.getUint16(off+30,true),comment=v.getUint16(off+32,true),local=v.getUint32(off+42,true);
   const name=decoder.decode(new Uint8Array(buffer,off+46,nl));
   if(name.startsWith(PREFIX)&&/^(?:lieux\/)?[a-z0-9-]+\.webp$/.test(name.slice(PREFIX.length))&&!(flags&1)&&raw<=MAX_FILE&&(method===0||method===8))entries.set(name,{local,method,size,raw});
   off+=46+nl+extra+comment;
  }
  return {buffer,v,entries};
 }
 async function fromArchive(path){
  if(!zipPromise)zipPromise=fetch(ARCHIVE,{cache:"force-cache"}).then(r=>{if(!r.ok)throw Error("Archive indisponible");return r.arrayBuffer();}).then(indexZip);
  const {buffer,v,entries}=await zipPromise;const entry=entries.get("public"+path);
  if(!entry)throw Error("Illustration absente : "+path);
  const {local,method,size,raw}=entry;
  if(local+30>buffer.byteLength||v.getUint32(local,true)!==0x04034b50)throw Error("En-tête ZIP invalide");
  const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);
  if(start+size>buffer.byteLength)throw Error("Illustration ZIP tronquée");
  const bytes=new Uint8Array(buffer,start,size);
  const decoded=method===0?bytes: new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  if(decoded.length!==raw||decoded.length<12||String.fromCharCode(...decoded.subarray(0,4))!=="RIFF"||String.fromCharCode(...decoded.subarray(8,12))!=="WEBP")throw Error("Illustration invalide");
  return URL.createObjectURL(new Blob([decoded],{type:"image/webp"}));
 }
 function probe(src){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(src);image.onerror=()=>reject(Error("Image indisponible"));image.src=src;});}
 function load(path){
  if(!cache.has(path))cache.set(path,probe(path).catch(()=>fromArchive(path)).then(probe));
  return cache.get(path);
 }
 window.ArthesyaImages={load};
 const reveal=img=>load(img.dataset.original).then(src=>{img.src=src;const link=img.closest(".art-link");if(link)link.href=src;const status=img.closest("figure")?.querySelector(".art-status");if(status)status.textContent="";}).catch(()=>{});
 const imgs=[...document.querySelectorAll("img[data-original]")];
 if("IntersectionObserver" in window){
  const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){io.unobserve(entry.target);reveal(entry.target);}}},{rootMargin:"450px"});
  for(const img of imgs){if(img.loading==="lazy")io.observe(img);else reveal(img);}
 }else imgs.forEach(reveal);
 for(const a of document.querySelectorAll("[data-original-link]")){
  // Prepare both original map links; never open a broken URL.
  load(a.dataset.originalLink).then(src=>{a.href=src;}).catch(()=>{});
 }
})();