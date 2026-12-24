export type Direction='down'|'up'|'left'|'right';
export type Pose='idle'|'walk'|'attack'|'dodge'|'hurt';
export interface Appearance {body:0|1; skin:number; hair:number; hairColor:string; shirtColor:string}
export const SKINS=['#f1c29f','#c99065','#926140','#52352c'];
export const HAIR_COLORS=['#20252f','#5e3629','#bc8249','#d6d5dd','#7c426b'];
export const SHIRTS=['#7a5230','#305d85','#252b35','#526a4b','#9a4549','#d5b46a','#ddd0b8'];
export const DEFAULT_LOOK:Appearance={body:0,skin:1,hair:0,hairColor:HAIR_COLORS[0],shirtColor:SHIRTS[0]};
export const NOAH:Appearance={body:0,skin:1,hair:0,hairColor:'#1c1c1e',shirtColor:'#7a5230'};
export const MAYA:Appearance={body:1,skin:2,hair:4,hairColor:'#422d2d',shirtColor:'#79705c'};
