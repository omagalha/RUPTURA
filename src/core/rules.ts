import itemsJson from '../../data/items.json';
import enemiesJson from '../../data/enemies.json';
import contractsJson from '../../data/contracts.json';
import maps from '../../data/maps.json';
import {Layout,Style,STYLE_HP,firstLayout,makeLayout,hashSeed} from './layout';
import {Appearance,DEFAULT_LOOK,HAIR_COLORS,SHIRTS,SKINS} from './types';
export const ITEMS=itemsJson, ENEMIES=enemiesJson, CONTRACTS=contractsJson, MAPS=maps;
export const item=(id:string)=>ITEMS.find(i=>i.id===id);
export const enemy=(id:string)=>ENEMIES.find(i=>i.id===id)!;
export type Zone=keyof typeof MAPS;
export type Choice='help'|'alone'|null;
export type Bag=Record<string,number>;
export interface PortalRun {id:number; kills:string[]; collected:string[]; loot:Bag; progress:Bag; enemies:Record<string,{hp:number;x:number;y:number}>; encounter:boolean;layout?:Layout}
export const RENT=360;
export const portalLayout=(p:PortalRun):Layout=>p.layout||firstLayout();
export const spawnHp=(type:string,style?:Style)=>type==='goblin'&&style?STYLE_HP[style]:enemy(type).hp;
export interface Save {version:1;name:string;appearance:Appearance; choices:{noah:Choice}; attributes:{level:number;xp:number;hp:number;maxHp:number;stamina:number;cash:number;durability:number}; day:number; rent:{amount:number;dueDay:number;paid:number}; inventory:Bag; weapon:'old_sword'|'iron_sword'; zone:Zone; position:{x:number;y:number}; contract:string|null; portal:PortalRun|null; completed:number; lastResult:string}
export const SAVE_KEY='ruptura.save.v1';
export function createSave(name:string,appearance:Appearance=DEFAULT_LOOK):Save {return {version:1,name:name.trim().slice(0,20)||'Caçador',appearance:{...appearance},choices:{noah:null},attributes:{level:1,xp:0,hp:100,maxHp:100,stamina:100,cash:180,durability:30},day:1,rent:{amount:RENT,dueDay:0,paid:0},inventory:{},weapon:'old_sword',zone:'room',position:{x:195,y:365},contract:null,portal:null,completed:0,lastResult:''};}
export const xpGoal=(level:number)=>100+(level-1)*65;
export function gainXP(s:Save,amount:number){let levels=0;s.attributes.xp+=Math.max(0,amount);while(s.attributes.xp>=xpGoal(s.attributes.level)){s.attributes.xp-=xpGoal(s.attributes.level);s.attributes.level++;s.attributes.maxHp+=8;s.attributes.hp=Math.min(s.attributes.maxHp,s.attributes.hp+8);levels++;}return levels;}
export function add(b:Bag,id:string,n=1){b[id]=(b[id]||0)+n;if(b[id]<=0)delete b[id];}
export function canSpend(s:Save,amount:number){return Number.isFinite(amount)&&amount>=0&&s.attributes.cash>=amount;}
export function spend(s:Save,amount:number){if(!canSpend(s,amount))return false;s.attributes.cash-=amount;return true;}
export function moveZone(s:Save,zone:Zone){const [x,y]=MAPS[zone].spawn;s.zone=zone;s.position={x,y};}
export function acceptContract(s:Save,id:string){if(s.portal||s.contract||!CONTRACTS.some(c=>c.id===id))return false;s.contract=id;return true;}
export function startPortal(s:Save){if(s.zone!=='guild'||!s.contract||s.portal)return false;const enemies:PortalRun['enemies']={};const layout=s.completed===0&&s.day===1?firstLayout():makeLayout(hashSeed(s.name+'|'+s.day+'|'+s.completed));layout.enemies.forEach(e=>enemies[e.id]={hp:spawnHp(e.type,e.style),x:e.x,y:e.y});s.portal={id:s.completed+s.day,kills:[],collected:[],loot:{},progress:{},enemies,encounter:false,layout};moveZone(s,'forest');return true;}
export function attackCost(s:Save){if(s.attributes.stamina<16||s.attributes.durability<=0)return false;s.attributes.stamina-=16;return true;}
export function dodgeCost(s:Save){if(s.attributes.stamina<25)return false;s.attributes.stamina-=25;return true;}
export function regenerate(s:Save,dt:number){s.attributes.stamina=Math.min(100,s.attributes.stamina+22*dt);}
export function weaponDamage(s:Save){return Math.max(1,Math.floor((item(s.weapon)?.damage||14)*(s.attributes.durability<=8?.7:1))+(s.attributes.level-1)*2);}
export function wear(s:Save){s.attributes.durability=Math.max(0,s.attributes.durability-1);}
export function dealDamage(s:Save,n:number){s.attributes.hp=Math.max(0,s.attributes.hp-Math.max(n,0));return s.attributes.hp===0;}
export function kill(s:Save,id:string,type:string){const p=s.portal;if(!p||p.kills.includes(id))return 0;p.kills.push(id);delete p.enemies[id];const en=enemy(type);add(p.loot,en.loot);add(p.progress,type);return gainXP(s,en.xp);}
export function collect(s:Save,id:string,type:string){const p=s.portal;if(!p||p.collected.includes(id)||!item(type))return false;p.collected.push(id);add(p.loot,type);add(p.progress,type);gainXP(s,type==='raw_crystal'?10:6);return true;}
export function chooseNoah(s:Save,c:Exclude<Choice,null>){if(s.choices.noah!==null||!s.portal)return false;s.choices.noah=c;s.portal.encounter=true;return true;}
export function contractProgress(s:Save){const c=CONTRACTS.find(c=>c.id===s.contract);return {contract:c,count:c?Math.min(c.count,s.portal?.progress[c.target]||0):0};}
export function exitPortal(s:Save,defeated=false){
 if(!s.portal)return null;const p=s.portal;const {contract,count}=contractProgress(s);let reward=0,lost=0,levels=0,held=0;const carried:Bag={};
 for(const [id,n] of Object.entries(p.loot)){const kept=defeated?Math.floor(n/2):n;lost+=n-kept;if(kept){add(s.inventory,id,kept);carried[id]=kept;}}
 if(!defeated&&contract&&count>=contract.count){reward=contract.reward;if(isLate(s)){held=Math.min(rentBalance(s),Math.floor(reward/2));s.rent.paid+=held;if(!rentBalance(s))s.rent.dueDay=s.day;}s.attributes.cash+=reward-held;levels=gainXP(s,contract.xp);s.completed++;}
 s.day++;renewRent(s);if(defeated){s.attributes.hp=Math.round(s.attributes.maxHp*.55);}s.attributes.stamina=100;s.contract=null;s.portal=null;moveZone(s,'market');
 s.lastResult=defeated?'Resgatado pela guilda. Você perdeu '+lost+' item(ns) e um dia.':reward?'Contrato concluído. A guilda pagou R$ '+reward+'.'+(held?' R$ '+held+' foram retidos para o aluguel atrasado.':''):'Você saiu vivo, mas o contrato não foi concluído.';
 return {reward,held,lost,carried,levels,defeated};
}
export function sell(s:Save,id:string,n:number){const i=item(id);if(!i||i.kind!=='loot'||!Number.isInteger(n)||n<=0||(s.inventory[id]||0)<n)return false;add(s.inventory,id,-n);s.attributes.cash+=i.value*n;return true;}
export function sellAll(s:Save){let total=0;for(const [id,n] of Object.entries(s.inventory)){const i=item(id);if(i?.kind==='loot'&&sell(s,id,n))total+=n*i.value;}return total;}
export function repairQuote(s:Save){const points=Math.min(20,100-s.attributes.durability);return {points,cost:points*2};}
export function repair(s:Save){const {points,cost}=repairQuote(s);if(!points||!spend(s,cost))return false;s.attributes.durability+=points;return true;}
export function buyPotion(s:Save){if(!spend(s,120))return false;add(s.inventory,'small_potion');return true;}
export function usePotion(s:Save){if(!s.inventory.small_potion||s.attributes.hp>=s.attributes.maxHp)return false;add(s.inventory,'small_potion',-1);s.attributes.hp=Math.min(s.attributes.maxHp,s.attributes.hp+50);return true;}
export function buySword(s:Save){if(s.weapon==='iron_sword'||!spend(s,520))return false;s.weapon='iron_sword';s.attributes.durability=100;return true;}
export function rentBalance(s:Save){return Math.max(0,s.rent.amount-s.rent.paid);}
export function payRent(s:Save){const balance=rentBalance(s);if(!balance||!spend(s,balance))return false;s.rent.paid=s.rent.amount;s.rent.dueDay=s.day;return true;}
export function graceDays(s:Save){return Math.max(0,s.rent.dueDay+3-s.day);}
// Aluguel é semanal: quitou, o próximo vence 7 dias depois do vencimento atual.
// Sem isso o ciclo do jogo acabava no primeiro pagamento.
export function renewRent(s:Save){if(s.rent.paid>=s.rent.amount&&s.day>=s.rent.dueDay+7){s.rent={amount:RENT,dueDay:s.rent.dueDay+7,paid:0};return true;}return false;}
// Passou da tolerância: o proprietário cobra na guilda e o descanso rende menos.
export function isLate(s:Save){return rentBalance(s)>0&&s.day>s.rent.dueDay+3;}
export function nextRentDay(s:Save){return s.rent.dueDay+7;}
export function sleep(s:Save){if(s.zone!=='room')return false;s.day++;renewRent(s);s.attributes.hp=isLate(s)?Math.max(s.attributes.hp,Math.round(s.attributes.maxHp*.6)):s.attributes.maxHp;s.attributes.stamina=100;return true;}
export function serialize(s:Save){return JSON.stringify(s);}
const finite=(v:unknown)=>typeof v==='number'&&Number.isFinite(v);
const integer=(v:unknown)=>finite(v)&&Number.isInteger(v);
const isBag=(v:unknown):v is Bag=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(n=>integer(n)&&Number(n)>=0);
function validAttributes(a:Save['attributes']){return !!a&&[a.level,a.xp,a.hp,a.maxHp,a.stamina,a.cash,a.durability].every(finite)&&integer(a.level)&&a.level>=1&&integer(a.xp)&&a.xp>=0&&a.xp<xpGoal(a.level)&&a.maxHp>=100&&a.hp>=0&&a.hp<=a.maxHp&&a.stamina>=0&&a.stamina<=100&&integer(a.cash)&&a.cash>=0&&integer(a.durability)&&a.durability>=0&&a.durability<=100;}
function validLayout(l:Layout){return !!l&&Array.isArray(l.nodes)&&Array.isArray(l.enemies)&&l.nodes.every(n=>!!n&&typeof n.id==='string'&&!!item(n.type)&&finite(n.x)&&finite(n.y))&&l.enemies.every(e=>!!e&&typeof e.id==='string'&&ENEMIES.some(k=>k.id===e.type)&&e.style in STYLE_HP&&finite(e.x)&&finite(e.y));}
function validPortal(p:PortalRun){return integer(p.id)&&Array.isArray(p.kills)&&p.kills.every(x=>typeof x==='string')&&Array.isArray(p.collected)&&p.collected.every(x=>typeof x==='string')&&isBag(p.loot)&&isBag(p.progress)&&typeof p.encounter==='boolean'&&(p.layout===undefined||validLayout(p.layout))&&!!p.enemies&&typeof p.enemies==='object'&&Object.values(p.enemies).every(e=>!!e&&[e.hp,e.x,e.y].every(finite)&&e.hp>0);}

export function deserialize(raw:string|null):Save|null{if(!raw)return null;try{const s=JSON.parse(raw) as Save;
 if(s.version!==1||typeof s.name!=='string'||!s.name.trim()||s.name.length>20||!Object.prototype.hasOwnProperty.call(MAPS,s.zone)||!s.appearance||![0,1].includes(s.appearance.body)||!integer(s.appearance.skin)||!SKINS[s.appearance.skin]||!integer(s.appearance.hair)||s.appearance.hair<0||s.appearance.hair>5||!HAIR_COLORS.includes(s.appearance.hairColor)||!SHIRTS.includes(s.appearance.shirtColor)||!validAttributes(s.attributes)||!s.rent||![s.rent.amount,s.rent.dueDay,s.rent.paid].every(integer)||s.rent.amount<0||s.rent.paid<0||s.rent.paid>s.rent.amount||!isBag(s.inventory)||!s.choices||![null,'help','alone'].includes(s.choices.noah)||!['old_sword','iron_sword'].includes(s.weapon)||!finite(s.position?.x)||!finite(s.position?.y)||!integer(s.day)||s.day<1||!integer(s.completed)||s.completed<0||typeof s.lastResult!=='string'||(s.contract!==null&&!CONTRACTS.some(c=>c.id===s.contract))||((s.zone==='forest')!==!!s.portal)||s.portal&&(!s.contract||!validPortal(s.portal)))return null;
 const m=MAPS[s.zone];if(s.position.x<0||s.position.x>m.width||s.position.y<0||s.position.y>m.height)return null;
 return s;}catch{return null;}}
