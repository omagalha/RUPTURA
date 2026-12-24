export interface Point{x:number;y:number}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function withinArc(origin:Point,target:Point,dir:Point,reach=84,halfAngle=1.05){const d=distance(origin,target);return d<=reach&&(d<20||((target.x-origin.x)*dir.x+(target.y-origin.y)*dir.y)/Math.max(1,d)>=Math.cos(halfAngle));}
export function toward(a:Point,b:Point){const d=distance(a,b)||1;return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};}
export function evadeHit(player:Point,origin:Point,range:number,invulnerable:boolean){return invulnerable||distance(player,origin)>range;}

export const shieldDamage=(damage:number,blocked:boolean)=>blocked?Math.max(1,Math.floor(damage*.25)):damage;
