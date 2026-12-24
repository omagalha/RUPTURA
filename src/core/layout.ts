import maps from '../../data/maps.json';
// Incursões variadas: a primeira é autoral (MAPS); as seguintes são sorteadas
// por seed e gravadas no save. Função pura, portável para GDScript.
export type Style='brute'|'wary'|'thrower';
export interface NodeSpot {id:string;type:string;x:number;y:number}
export interface EnemySpot {id:string;type:string;x:number;y:number;style:Style}
export interface Layout {nodes:NodeSpot[];enemies:EnemySpot[]}
export const STYLE_HP:Record<Style,number>={brute:72,wary:54,thrower:38};
const HERBS=[[440,817],[214,570],[465,410],[500,690],[190,690],[240,340],[470,530],[300,480]];
const CRYSTALS=[[345,230],[200,205],[490,205]];
const GOBLINS=[[252,665],[435,585],[230,430],[475,300],[430,680],[300,560],[380,440],[250,310],[490,480]];
const PACKS=[[190,470],[510,370],[500,620]];
export function hashSeed(text:string){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function random(seed:number){let a=seed>>>0;return ()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle<T>(list:T[],rnd:()=>number){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export function firstLayout():Layout{const styles:Style[]=['brute','brute','thrower','wary'];return {nodes:maps.forest.nodes.map(n=>({...n})),enemies:maps.forest.enemies.map((e,i)=>({...e,style:styles[i]}))};}
export function makeLayout(seed:number):Layout{
 const rnd=random(seed);
 const nodes:NodeSpot[]=shuffle(HERBS,rnd).slice(0,3+(rnd()<.35?1:0)).map(([x,y],i)=>({id:'h'+(i+1),type:'forest_herb',x,y}));
 const [cx,cy]=shuffle(CRYSTALS,rnd)[0];nodes.push({id:'c1',type:'raw_crystal',x:cx,y:cy});
 if(rnd()<.4){const [x,y]=shuffle(PACKS,rnd)[0];nodes.push({id:'p1',type:'hunter_pack',x,y});}
 const spots:number[][]=[];for(const s of shuffle(GOBLINS,rnd))if(spots.length<5&&spots.every(o=>Math.hypot(o[0]-s[0],o[1]-s[1])>105))spots.push(s);
 const count=Math.min(spots.length,rnd()<.4?5:4);
 // Sempre há ao menos dois brutos; no máximo dois arremessadores.
 const styles=shuffle<Style>(['brute','brute',rnd()<.5?'thrower':'wary','thrower','wary'].slice(0,count) as Style[],rnd);
 return {nodes,enemies:spots.slice(0,count).map(([x,y],i)=>({id:'g'+(i+1),type:'goblin',x,y,style:styles[i]}))};
}
