"use strict";
(() => {
 const svg=document.getElementById("world-map"), viewport=document.querySelector(".atlas-window");
 if(!svg||!viewport)return;
 const W=svg.viewBox.baseVal.width,H=svg.viewBox.baseVal.height; let scale=1,x=0,y=0,drag=null,suppress=false;
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function render(){x=clamp(x,0,W-W/scale);y=clamp(y,0,H-H/scale);svg.setAttribute("viewBox",[x,y,W/scale,H/scale].join(" "));viewport.classList.toggle("zoomed",scale>1);}
 function coords(clientX,clientY){const p=svg.createSVGPoint();p.x=clientX;p.y=clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
 function zoom(factor,point){const nx=clamp(scale*factor,1,8),p=point||{x:x+W/(2*scale),y:y+H/(2*scale)};x=p.x-(p.x-x)*scale/nx;y=p.y-(p.y-y)*scale/nx;scale=nx;render();}
 document.getElementById("zoom-in").addEventListener("click",()=>zoom(1.45));
 document.getElementById("zoom-out").addEventListener("click",()=>zoom(1/1.45));
 document.getElementById("zoom-reset").addEventListener("click",()=>{scale=1;x=0;y=0;render();});
 svg.addEventListener("wheel",ev=>{if(!ev.ctrlKey&&!ev.metaKey)return;ev.preventDefault();zoom(ev.deltaY<0?1.16:1/1.16,coords(ev.clientX,ev.clientY));},{passive:false});
 svg.addEventListener("pointerdown",ev=>{suppress=false;if(scale===1||!ev.isPrimary||ev.button!==0)return;drag={id:ev.pointerId,startX:ev.clientX,startY:ev.clientY,lastX:ev.clientX,lastY:ev.clientY,moved:false};});
 window.addEventListener("pointermove",ev=>{if(!drag||drag.id!==ev.pointerId)return;if(!drag.moved&&Math.hypot(ev.clientX-drag.startX,ev.clientY-drag.startY)<6)return;if(!drag.moved){drag.moved=true;suppress=true;viewport.classList.add("dragging");try{svg.setPointerCapture(ev.pointerId);}catch{}}const a=coords(drag.lastX,drag.lastY),b=coords(ev.clientX,ev.clientY);x+=a.x-b.x;y+=a.y-b.y;drag.lastX=ev.clientX;drag.lastY=ev.clientY;render();});
 function end(ev){if(!drag||drag.id!==ev.pointerId)return;drag=null;viewport.classList.remove("dragging");}
 window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
 svg.addEventListener("click",ev=>{if(suppress&&ev.detail!==0){ev.preventDefault();ev.stopPropagation();suppress=false;}},true);
 viewport.addEventListener("keydown",ev=>{if(ev.target!==viewport)return;const d=70/scale;const keys={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]};if(keys[ev.key]){ev.preventDefault();x+=keys[ev.key][0];y+=keys[ev.key][1];render();}else if(ev.key==="+"||ev.key==="="){ev.preventDefault();zoom(1.45);}else if(ev.key==="-"){ev.preventDefault();zoom(1/1.45);}});
 const name=document.getElementById("place-name"),description=document.getElementById("place-description"),link=document.getElementById("place-link");
 for(const a of svg.querySelectorAll(".map-link")){const show=()=>{name.textContent=a.dataset.name;description.textContent=a.dataset.description;link.href=a.getAttribute("href");link.textContent="Ouvrir la fiche →";};a.addEventListener("pointerenter",show);a.addEventListener("focus",show);a.addEventListener("pointerdown",show);}
 const status=document.getElementById("atlas-status");
 const ready=new Set();
 function updateStatus(){if(!status)return;const mode=svg.classList.contains("show-baronnies")?"political":"physical";status.textContent=ready.has(mode)?(mode==="political"?"Carte illustrée des baronnies":"Carte illustrée du monde"):"Atlas vectoriel de référence";}
 const toggle=document.getElementById("toggle-baronnies");
 if(toggle)toggle.addEventListener("click",()=>{const active=svg.classList.toggle("show-baronnies");toggle.setAttribute("aria-pressed",String(active));updateStatus();});
 for(const mode of ["physical","political"]){
  const pic=document.getElementById("image-"+mode);
  if(pic&&window.ArthesyaImages)window.ArthesyaImages.load(pic.dataset.original).then(src=>{pic.setAttribute("href",src);ready.add(mode);svg.classList.add("ready-"+mode);updateStatus();}).catch(updateStatus);
 }
 const full=document.getElementById("atlas-fullscreen");if(full)full.addEventListener("click",async()=>{const atlas=viewport.closest(".atlas");if(document.fullscreenElement){await document.exitFullscreen?.();return;}if(atlas.requestFullscreen){try{await atlas.requestFullscreen();return;}catch{}}atlas.classList.toggle("atlas-expanded");});
 render();
})();