export interface Point{x:number;y:number}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function withinArc(origin:Point,target:Point,dir:Point,reach=84,halfAngle=1.05){const d=distance(origin,target);return d<=reach&&(d<20||((target.x-origin.x)*dir.x+(target.y-origin.y)*dir.y)/Math.max(1,d)>=Math.cos(halfAngle));}
export function toward(a:Point,b:Point){const d=distance(a,b)||1;return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};}
export function evadeHit(player:Point,origin:Point,range:number,invulnerable:boolean){return invulnerable||distance(player,origin)>range;}

export const shieldDamage=(damage:number,blocked:boolean)=>blocked?Math.max(1,Math.floor(damage*.25)):damage;

// Combo de 3 golpes: o terceiro é o finalizador, com dano e empurrão maiores.
// step 0,1,2 -> multiplicador. Fora do combo volta ao golpe base.
export const comboMultiplier=(step:number)=>step>=2?1.5:step===1?1.15:1;
export const comboKnockback=(step:number)=>step>=2?26:step===1?8:6;
// Esquiva perfeita abre uma janela curta de contra-ataque, que fura o escudo.
export const COUNTER_MULT=2.5;
export const COUNTER_WINDOW=1300;
export const PERFECT_WINDOW=420;
export const isPerfectDodge=(now:number,start:number,from:Point,origin:Point,range:number)=>now-start<=PERFECT_WINDOW&&distance(from,origin)<=range+14;
