"use strict";
(()=>{
 const PREFIX="public/assets/illustrations/", URLPREFIX="/assets/illustrations/";
 const OLD="/assets/ARTHESYA_illustrations_site.zip?v=bedb28e5";
 const RANGES=[["classes/acrobate.webp","classes/voleur.webp"],["details/academie.webp","details/ile-8.webp"],["details/ile-9.webp","details/ville-archipel-vaeluna.webp"],["details/ville-mages-1.webp","details/ville-royaume-4.webp"],["details/ville-royaume-5.webp","scenes/academie.webp"],["scenes/archipel.webp","scenes/baronnie-ferenyl-3.webp"],["scenes/baronnie-furul-1.webp","scenes/foret-de-ronce.webp"],["scenes/foret-des-cornes.webp","scenes/ile-6.webp"],["scenes/ile-7.webp","scenes/selorne.webp"],["scenes/sylve-noire.webp","scenes/ville-royaume-10.webp"],["scenes/ville-royaume-11.webp","scenes/ville-royaume-3.webp"],["scenes/ville-royaume-4.webp","scenes/ville-royaume-9.webp"]];
 const MAX_FILE=8*1024*1024, archives=new Map(), cache=new Map();
 function indexZip(buffer){
  const v=new DataView(buffer);let end=-1;
  for(let i=buffer.byteLength-22;i>=Math.max(0,buffer.byteLength-65557);i--){if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===buffer.byteLength){end=i;break;}}
  if(end<0||v.getUint16(end+4,true)!==0||v.getUint16(end+6,true)!==0)throw Error("Archive ZIP non reconnue");
  let off=v.getUint32(end+16,true);const count=v.getUint16(end+10,true),entries=new Map(),decoder=new TextDecoder();
  for(let i=0;i<count;i++){
   if(off+46>buffer.byteLength||v.getUint32(off,true)!==0x02014b50)throw Error("Index ZIP invalide");
   const flags=v.getUint16(off+8,true),method=v.getUint16(off+10,true),size=v.getUint32(off+20,true),raw=v.getUint32(off+24,true),nl=v.getUint16(off+28,true),extra=v.getUint16(off+30,true),comment=v.getUint16(off+32,true),local=v.getUint32(off+42,true);
   const name=decoder.decode(new Uint8Array(buffer,off+46,nl));
   if(name.startsWith(PREFIX)&&/^(?:(?:classes|scenes|details|lieux|pnj)\/)?[a-z0-9-]+\.webp$/.test(name.slice(PREFIX.length))&&!(flags&1)&&raw<=MAX_FILE&&(method===0||method===8))entries.set(name,{local,method,size,raw});
   off+=46+nl+extra+comment;
  }
  return {buffer,v,entries};
 }
 function getZip(url){if(!archives.has(url))archives.set(url,fetch(url,{cache:"force-cache"}).then(r=>{if(!r.ok)throw Error("Archive absente");return r.arrayBuffer()}).then(indexZip));return archives.get(url);}
 async function readZip(url,rel){
  const {buffer,v,entries}=await getZip(url),entry=entries.get(PREFIX+rel);if(!entry)throw Error("Image absente de l’archive");
  const {local,method,size,raw}=entry;
  if(local+30>buffer.byteLength||v.getUint32(local,true)!==0x04034b50)throw Error("En-tête ZIP invalide");
  const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true);if(start+size>buffer.byteLength)throw Error("Image tronquée");
  const bytes=new Uint8Array(buffer,start,size),decoded=method===0?bytes:new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  if(decoded.length!==raw||decoded.length<12||String.fromCharCode(...decoded.subarray(0,4))!=="RIFF"||String.fromCharCode(...decoded.subarray(8,12))!=="WEBP")throw Error("Image WebP invalide");
  return URL.createObjectURL(new Blob([decoded],{type:"image/webp"}));
 }
 async function fromArchive(path){if(!path.startsWith(URLPREFIX))throw Error("Chemin inconnu");const rel=path.slice(URLPREFIX.length),i=RANGES.findIndex(([a,b])=>rel>=a&&rel<=b);if(i>=0){try{return await readZip("/assets/illustrations-v5/"+String(i+1).padStart(2,"0")+".zip?v=5",rel);}catch(err){}}return readZip(OLD,rel);}
 function probe(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(src);img.onerror=()=>reject(Error("Image indisponible"));img.src=src;});}
 function load(path){if(!cache.has(path))cache.set(path,probe(path).catch(()=>fromArchive(path)).then(probe));return cache.get(path);}
 window.ArthesyaImages={load};
 const reveal=img=>load(img.dataset.original).then(src=>{img.src=src;const link=img.closest(".art-link");if(link)link.href=src;const figure=img.closest("figure");if(figure){figure.hidden=false;const status=figure.querySelector(".art-status");if(status)status.textContent="";}const portrait=img.closest(".class-portrait");if(portrait){const emblem=portrait.querySelector(".portrait-emblem");if(emblem)emblem.hidden=true;}}).catch(()=>{});
 const imgs=[...document.querySelectorAll("img[data-original]")];
 if("IntersectionObserver" in window){const io=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){io.unobserve(entry.target);reveal(entry.target);}}},{rootMargin:"450px"});for(const img of imgs){if(img.closest("figure[hidden]")||img.loading!=="lazy")reveal(img);else io.observe(img);}}
 else imgs.forEach(reveal);
 for(const a of document.querySelectorAll("[data-original-link]"))load(a.dataset.originalLink).then(src=>{a.href=src;}).catch(()=>{});
})();


/* Show the individual class artwork throughout the class tree. */
(()=>{
 const items=document.querySelectorAll(".class-card, .tree-node, .tree-leaf");
 for(const item of items){
  const link=item.matches("a")?item:item.querySelector('a[href^="/classes/"]');
  if(!link)continue;
  const match=link.getAttribute("href")?.match(/^\/classes\/([a-z0-9-]+)\/$/);
  if(!match)continue;
  const compact=item.classList.contains("tree-leaf");
  const img=document.createElement("img");
  img.className="class-thumb"+(compact?" compact-thumb":"");
  img.alt="";
  img.loading="lazy";
  img.decoding="async";
  img.width=compact?64:300;
  img.height=compact?76:300;
  const icon=item.querySelector(".class-emblem,.leaf-emblem");
  if(icon)icon.hidden=true;
  img.addEventListener("error",()=>{const wrapper=img.closest(".class-thumb-link");if(wrapper)wrapper.remove();else img.remove();if(icon)icon.hidden=false;},{once:true});
  img.src="/assets/illustrations/classes/"+match[1]+".webp";
  if(item.classList.contains("class-card")){
   const a=document.createElement("a");
   a.className="class-thumb-link";
   a.href=link.getAttribute("href");
   a.setAttribute("aria-label",link.textContent.trim());
   a.append(img);
   item.prepend(a);
  }else item.prepend(img);
 }
})();

/* Portraits des figures illustres : le sprite est visible sans JavaScript.
   Les originaux individuels le remplacent quand ils sont présents. */
(()=>{const cache=new Map();const load=path=>{if(!cache.has(path))cache.set(path,new Promise((resolve,reject)=>{const probe=new Image();probe.onload=()=>resolve(path);probe.onerror=reject;probe.src=path;}));return cache.get(path);};const show=img=>load(img.dataset.personOriginal).then(src=>{img.src=src;img.hidden=false;}).catch(()=>{});const imgs=document.querySelectorAll("img[data-person-original]");if("IntersectionObserver" in window){const obs=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){obs.unobserve(entry.target);show(entry.target.querySelector("img[data-person-original]"));}}},{rootMargin:"300px"});for(const img of imgs)obs.observe(img.parentElement);}else for(const img of imgs)show(img);})();
