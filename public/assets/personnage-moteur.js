"use strict";
window.ArthesyaCharacterEngine=function engine(D){
const A=["FOR","AGI","CON","INT","SAG","CHA"],C=new Map(D.classes.map(c=>[c.id,c])),skills=D.skills.map(s=>s[0]),O=new Map();
for(const c of D.classes)for(const l of c.choices)for(const o of [...l.automatic,...l.choices])O.set(o.id,o);
const cap=n=>D.progression.skillCaps[n-1],points=n=>6+2*(n-1),master=n=>D.progression.mastery[n-1],rank=n=>n>=5?3:n>=3?2:1,sign=n=>n>=0?"+"+n:String(n),clone=x=>JSON.parse(JSON.stringify(x));
const fail=s=>{throw Error(s)},obj=x=>x&&typeof x==="object"&&!Array.isArray(x),int=Number.isInteger;
function available(h){let n=h.length+1;if(n===1)return D.classes.filter(c=>c.tier===1);if(n>15)return [];let id=h.at(-1).classId;return n===6||n===13?D.classes.filter(c=>c.parent===id):[C.get(id)].filter(Boolean);}
const row=(id,n)=>C.get(id)?.choices.find(l=>l.level===n),spells=id=>D.spells[id]||[];
const presets={guerrier:[3,1,2,-1,1,0],mage:[-1,2,1,3,1,0],voleur:[-1,3,1,2,0,1],pretre:[1,0,2,-1,3,1]};
const attrs=id=>Object.fromEntries(A.map((a,i)=>[a,presets[id][i]]));
const startingSkills=id=>Object.fromEntries(skills.map(s=>[s,C.get(id).stats.mandatory.includes(s)?1:0]));
function defaultGear(id){const k=D.kits[id];return {weapon:k.weapon,armor:k.armor,shield:k.shield,grip:"one",coins:1000,inventory:k.items.join("\n")+"\nSac, couverture, gourde, corde 15 m, 2 torches, 5 rations",notes:"",purchases:[]};}
function cost(p){if(!Array.isArray(p)||new Set(p).size!==p.length)fail("Achats invalides.");return p.reduce((n,id)=>{let x=D.shop.find(x=>x.id===id);if(!x)fail("Achat inconnu.");return n+x.price},0);}
function owned(id,p){const k=D.kits[id],items=p.map(id=>D.shop.find(x=>x.id===id));return {weapons:[...new Set([...k.weapons,...items.filter(x=>x.kind==="weapon").map(x=>x.name)])],armors:[...new Set(["none",...k.armors,...items.filter(x=>x.kind==="armor").map(x=>x.code)])],shield:k.shield||items.some(x=>x.kind==="shield")};}
function initialGear(id,p,g){let price=cost(p),o=owned(id,p);if(price>1000)fail("Budget initial dépassé.");if(!o.weapons.includes(g.weapon)||!o.armors.includes(g.armor)||g.shield&&!o.shield)fail("Choisissez un équipement possédé.");return {...defaultGear(id),weapon:g.weapon,armor:g.armor,shield:!!g.shield,grip:g.grip==="two"?"two":"one",coins:1000-price,purchases:[...p],inventory:defaultGear(id).inventory+(p.length?"\n"+p.map(id=>D.shop.find(x=>x.id===id).name).join("\n"):"")};}
function draft(h,prev){let n=h.length+1,a=available(h),id=n===1?"guerrier":a.length===1?a[0].id:"";return {classId:id,attributes:n===1?attrs(id):undefined,raise:"",skills:prev?{...prev.skills}:startingSkills(id),choice:"",parameters:{},spells:prev?[...prev.spells]:[]};}
function paramOptions(p,sk,params){return p.kind==="skills-trained"?skills.filter(s=>sk[s]>0):(p.options||[]).filter(s=>!p.excludeParam||s!==params[p.excludeParam]);}
function derive(ch){
if(!obj(ch)||ch.schema!=="arthesya-personnage"||ch.version!==1||!Array.isArray(ch.history)||ch.history.length<1||ch.history.length>15||!obj(ch.identity)||typeof ch.identity.name!=="string"||!ch.identity.name.trim()||ch.identity.name.length>120)fail("Fiche invalide ou incompatible.");
for(const k of ["origin","appearance","trade","goal","link","fear"])if(ch.identity[k]!==undefined&&(typeof ch.identity[k]!=="string"||ch.identity[k].length>2000))fail("Identité invalide.");
if(!D.origins.some(o=>o.id===ch.identity.origin))fail("Choisissez une origine.");
let at={},sk=Object.fromEntries(skills.map(s=>[s,0])),known=new Set(),params={},knownSpells=[],abilities=[],lineage=[],root,special,advanced;
let armorExtra=new Set(),weaponExtra=new Set(),monk=false,speed=6,speedNoHeavy=0;
for(let i=0;i<ch.history.length;i++){
 const n=i+1,h=ch.history[i];if(!obj(h)||!available(ch.history.slice(0,i)).some(c=>c.id===h.classId))fail("Voie interdite au niveau "+n+".");
 let c=C.get(h.classId);if(n===1){root=c;lineage.push(c);}if(n===6){special=c;lineage.push(c);}if(n===13){advanced=c;lineage.push(c);}
 if(n===1){if(!obj(h.attributes)||Object.keys(h.attributes).length!==6||A.some(a=>!int(h.attributes[a]))||A.map(a=>h.attributes[a]).sort((a,b)=>a-b).join(",")!=="-1,0,1,1,2,3")fail("Répartissez exactement +3, +2, +1, +1, 0 et −1.");at=Object.fromEntries(A.map(a=>[a,h.attributes[a]]));}
 else if(D.progression.attributeLevels.includes(n)){if(!A.includes(h.raise)||at[h.raise]>=4)fail("Choisissez une caractéristique à augmenter au niveau "+n+" (maximum +4).");at[h.raise]++;}
 else if(h.raise)fail("Pas de hausse de caractéristique au niveau "+n+".");
 if(!obj(h.skills)||Object.keys(h.skills).some(k=>!skills.includes(k)))fail("Compétences invalides.");
 let ns={};for(const k of skills){let v=h.skills[k]??0;if(!int(v)||v<sk[k]||v>cap(n)||(n===1&&root.stats.mandatory.includes(k)&&v<1))fail("Rang invalide : "+k+" au niveau "+n+".");ns[k]=v;}
 const total=Object.values(ns).reduce((a,b)=>a+b,0);if(total>points(n)||n===1&&total!==6)fail(n===1?"Distribuez exactement six points de compétence.":"Budget de compétence dépassé au niveau "+n+".");sk=ns;
 const l=row(c.id,n),selected=l?.choices.find(o=>o.id===h.choice);
 if(!selected||!selected.requires.every(x=>known.has(x)))fail("Choisissez une capacité disponible au niveau "+n+".");
 for(const o of [...l.automatic,selected]){
  if(!o.requires.every(x=>known.has(x)))fail("Prérequis absent : "+o.title);
  if(o.parameter){const p=o.parameter,v=h.parameters?.[p.key],allowed=paramOptions(p,sk,params);if(p.kind==="text"){if(typeof v!=="string"||!v.trim()||v.length>200)fail("Complétez : "+p.label);}else if(p.kind==="single"){if(typeof v!=="string"||!allowed.includes(v))fail("Choisissez : "+p.label);}else if(!Array.isArray(v)||v.length!==p.count||new Set(v).size!==v.length||v.some(x=>!allowed.includes(x)))fail("Choisissez "+p.count+" éléments : "+p.label);params[p.key]=clone(v);}
  known.add(o.id);abilities.push({...o,level:n,className:c.name,mandatory:l.automatic.includes(o)});
  const m=o.mods||{};for(const x of m.armor||[])armorExtra.add(x);for(const x of m.weapons||[])weaponExtra.add(x);if(m.unarmoredMonk)monk=true;if(m.speed)speed+=m.speed;if(m.speedNoHeavy)speedNoHeavy+=m.speedNoHeavy;
 }
 if(!Array.isArray(h.spells)||new Set(h.spells).size!==h.spells.length)fail("Grimoire invalide.");
 if(root.stats.mana){const rows=spells(root.id),sel=h.spells.map(name=>rows.find(s=>s[1]===name));if(sel.some(s=>!s||s[0]>rank(n)))fail("Sort inaccessible au niveau "+n+".");if(sel.filter(s=>s[0]===0).length!==2||sel.filter(s=>s[0]>0).length!==3+Math.min(n-1,4))fail("Choisissez deux tours de magie et "+(3+Math.min(n-1,4))+" sorts.");if(n>1&&knownSpells.filter(s=>!h.spells.includes(s)).length>1)fail("Un seul sort connu peut être remplacé par niveau.");}
 else if(h.spells.length)fail("Pas de grimoire de base pour cette classe.");
 knownSpells=[...h.spells];
}
const n=ch.history.length,m=master(n),c=C.get(ch.history.at(-1).classId),g=ch.gear;
if(!obj(g)||!D.weapons.some(x=>x.name===g.weapon)||!["none","legere","intermediaire","lourde"].includes(g.armor)||typeof g.shield!=="boolean"||!["one","two"].includes(g.grip)||!int(g.coins)||g.coins<0||g.coins>1e12||typeof g.inventory!=="string"||g.inventory.length>50000)fail("Équipement ou monnaie invalide.");
const hp=Math.max(1,root.stats.hp+at.CON)+(n-1)*Math.max(1,root.stats.growth+at.CON);
let magicAttr=root.stats.mana?root.stats.manaAttr:special?.magic?.type==="hybrid"?special.magic.attribute:null;
let pm=root.stats.mana?Math.max(1,root.stats.mana+at[magicAttr]+2*(n-1)):magicAttr?Math.max(1,special.magic.base+at[magicAttr]+special.magic.growth*(n-6)):0;
const weapon=D.weapons.find(x=>x.name===g.weapon),two=weapon.two||weapon.versatile&&g.grip==="two",shield=g.shield&&!two;
const armorAllowed=g.armor==="none"||root.stats.armor.startsWith("Toutes")||g.armor==="legere"&&root.stats.armor.includes("Légère")||g.armor==="intermediaire"&&root.stats.armor.includes("intermédiaire")||armorExtra.has(g.armor);
const shieldAllowed=!shield||root.stats.armor.toLowerCase().includes("bouclier");
const mastered=root.stats.weapons==="Toutes"&&weapon.name!=="Mains nues"||root.stats.weapons.split(",").map(x=>x.trim()).includes(weapon.name)||weaponExtra.has(weapon.name);
let def=g.armor==="none"?10+at.AGI+(monk&&!shield?at.SAG:0):g.armor==="legere"?12+Math.min(2,at.AGI):g.armor==="intermediaire"?14+Math.min(1,at.AGI):16;if(shield)def+=2;if(params.style==="Défense"&&g.armor!=="none"&&armorAllowed)def++;
const attackAttr=weapon.ranged?"AGI":weapon.name==="Mains nues"&&monk?"AGI":weapon.finesse&&at.AGI>at.FOR?"AGI":"FOR",family=weapon.ranged?"Distance":two?"Mêlée à deux mains":"Mêlée à une main";
const favorite=[params.favorite,params.secondFamily].includes(family)?1:0,damageBonus=params.style==="Duel"&&!weapon.ranged&&!two?1:params.style==="Arme lourde"&&!weapon.ranged&&two?1:0;
const dice=monk&&g.armor==="none"&&!shield&&weapon.name==="Mains nues"?"1d8":two&&weapon.versatile?weapon.versatile:weapon.damage;
const warnings=[];if(!armorAllowed||!shieldAllowed)warnings.push("Armure ou bouclier non maîtrisé : désavantage aux attaques et tests FOR/AGI ; magie impossible.");if(g.shield&&two)warnings.push("Le bouclier est inactif pendant l’utilisation de l’arme à deux mains.");if(!mastered)warnings.push("Arme non maîtrisée : pas de bonus de maîtrise.");if(g.armor==="lourde")warnings.push("Armure lourde : désavantage en Discrétion.");
const spent=Object.values(sk).reduce((a,b)=>a+b,0);
return {n,c,root,special,advanced,lineage,attributes:at,skills:sk,skillTotals:D.skills.map(([name,attr,description])=>({name,attr,rank:sk[name],bonus:at[attr]+sk[name]+(params.expertise?.includes(name)?1:0)+(params.debro?.includes(name)?1:0),description})),saves:A.map(attr=>({attr,bonus:at[attr]+(root.stats.save.split(",").map(x=>x.trim()).includes(attr)?m:0)})),spent,remaining:points(n)-spent,known:[...known],parameters:params,spells:knownSpells,abilities,hp,pm,magicAttr,magicAttack:magicAttr?at[magicAttr]+m:null,magicDD:magicAttr?10+at[magicAttr]+m:null,def,speed:speed+(g.armor!=="lourde"?speedNoHeavy:0)+(monk&&g.armor==="none"&&!shield?3:0),initiative:at.AGI,mastery:m,attack:{weapon:weapon.name,attr:attackAttr,bonus:at[attackAttr]+(mastered?m:0)+favorite,damage:dice+sign(at[attackAttr]+damageBonus),mastered},warnings};
}
return {A,C,O,skills,cap,points,master,rank,sign,clone,available,row,spells,attrs,startingSkills,defaultGear,cost,owned,initialGear,draft,paramOptions,derive};
};
