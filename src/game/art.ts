import Phaser from 'phaser';
import {Appearance,Direction,Pose,SKINS} from '../core/types';
type C=CanvasRenderingContext2D;
function path(c:C,pts:number[][],fill:string,stroke='#202837',width=1.5){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(width){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}}
function oval(c:C,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
function line(c:C,pts:number[][],color:string,width:number){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
export function drawHunter(c:C,a:Appearance,dir:Direction='down',pose:Pose='idle',frame=0,kind:'human'|'goblin'|'warrior'='human',armed=true,weapon='old_sword'){
 c.clearRect(0,0,100,106);c.save();c.translate(50,97);
 const walk=pose==='walk'?Math.sin(frame*Math.PI/2)*5:0, bob=pose==='walk'?Math.abs(walk)*.25:pose==='idle'?Math.sin(frame*Math.PI/2)*.8:0;
 const attack=pose==='attack', dodge=pose==='dodge', side=dir==='left'||dir==='right', back=dir==='up';
 const facing=dir==='left'?-1:1; if(side)c.scale(facing,1);c.translate(0,-bob);if(dodge){c.rotate(.25);c.scale(1,.86);}
 const monster=kind!=='human', warrior=kind==='warrior',skin=monster?(warrior?'#899c65':'#79ac72'):SKINS[a.skin]||SKINS[0];
 const body=monster?'#5a4b40':a.shirtColor, torso=a.body===1?12:14, h=monster?20:19;
 if(warrior)c.scale(1.13,1.05);
 oval(c,0,0,20,6,'#111a245c');
 // boots and pants kept as independent layers
 for(const [x,w] of [[-8,walk],[8,-walk]]){path(c,[[x-6,-32],[x+6,-32],[x+5,-8+w],[x-5,-8+w]],'#444c50');path(c,[[x-6,-10+w],[x+5,-10+w],[x+8,-2+w],[x-6,0+w]],'#252c35');line(c,[[x-4,-3+w],[x+4,-3+w]],'#69717a',1.4);}
 path(c,[[-torso,-58],[torso,-58],[torso+1,-36],[10,-29],[-11,-29],[-torso-2,-37]],body);
 path(c,[[-torso+2,-55],[-6,-57],[-2,-33],[-11,-31]],'#ffffff20','',0);
 line(c,[[-10,-34],[12,-34]],'#1f2934',2.5);line(c,[[-5,-54],[-5,-39]],'#ffffff14',1.4);if(!monster&&!back)line(c,[[4,-52],[10,-52],[10,-47],[4,-47]],'#00000033',1.2);
 if(!back){path(c,[[ -10,-29],[-2,-29],[-3,-19],[-10,-20]],'#626861');line(c,[[1,-29],[9,-29]],'#28343a',2);}
 // arms and hands
 const l=side?-10:-torso-2,r=side?10:torso+2;
 const handY=attack?-59:-32,handX=attack?(frame%2?35:25):r+3;
 line(c,[[l,-55],[l-4,-43-walk*.5],[l-2,-34-walk*.7]],'#25303a',11);
 line(c,[[l,-55],[l-4,-43-walk*.5]],body,8);oval(c,l-2,-34-walk*.7,5,6,skin,'#26343a');
 line(c,[[r,-55],[r+4,-46],[handX,handY]],'#25303a',10);
 line(c,[[r,-55],[r+4,-46]],body,7);oval(c,handX,handY,5,5,skin,'#25303a');
 if(!monster&&armed){path(c,[[handX-1,handY-3],[handX+4,handY-3],[handX+4,handY+8],[handX-1,handY+8]],'#7b5446');line(c,[[handX-6,handY-4],[handX+8,handY-4]],'#be9f6a',4);
 const tipX=attack?handX+18:handX+4, tipY=attack?handY-17:handY-31;
 path(c,[[handX-2,handY-7],[handX+5,handY-6],[tipX+3,tipY],[tipX,tipY-5],[tipX-4,tipY]],weapon==='iron_sword'?'#d6e3eb':'#aeb7bb','#37454e',1.7);line(c,[[handX+1,handY-8],[tipX,tipY]],'#e5e9dc',1.3);if(weapon==='old_sword')line(c,[[handX+1,handY-15],[handX+4,handY-20]],'#786d62',1.4);}
 else if(monster){line(c,[[handX,handY+3],[handX+5,handY-27]],'#725039',7);path(c,[[handX+2,handY-15],[handX+13,handY-32],[handX+8,handY-37],[handX-2,handY-26]],'#a7ab99');}
 if(warrior){path(c,[[-31,-55],[-12,-62],[4,-53],[0,-25],[-17,-13],[-32,-26]],'#214c8f','#142c50',3);path(c,[[-27,-52],[-13,-57],[-1,-51],[-4,-29],[-17,-19],[-27,-29]],'#407ecb','#a2c7e9',1.8);path(c,[[-15,-49],[-8,-37],[-16,-25],[-22,-37]],'#bddcf2','#234b83');}
 // head, ears and face
 if(monster){path(c,[[-13,-82],[-28,-91],[-22,-71],[-11,-71]],skin);path(c,[[13,-82],[28,-91],[22,-71],[11,-71]],skin);}
 else{oval(c,-15,-72,4,7,skin,'#29313b');oval(c,15,-72,4,7,skin,'#29313b');}
 oval(c,0,-73,side?14:17,h,skin,'#26303b');oval(c,side?7:-8,-78,6,9,'#ffffff14');
 if(!back){path(c,[[-12,-70],[-6,-61],[7,-59],[14,-68],[8,-57],[-6,-57]],'#00000018','',0);
 const eye=side?8:7;for(const ex of side?[eye]:[-eye,eye]){oval(c,ex,-73,4.2,3.5,monster?'#f1d688':'#fff5dd');oval(c,ex+1,-73,1.9,2.6,'#202835');oval(c,ex+.4,-74,0.8,0.8,'#fbf5e3');line(c,[[ex-4,-78],[ex+3,-79]],monster?'#3e553b':'#3e3334',2.2);}
 line(c,[[side?7:-3,-65],[side?12:4,-65]],'#593f35',1.6);if(monster){path(c,[[-9,-66],[-6,-60],[-4,-66]],'#f5e0b8','',0);path(c,[[4,-66],[6,-60],[9,-66]],'#f5e0b8','',0);}
 }
 const hc=monster?'#404c44':a.hairColor;
 const hairs=[
 [[-17,-72],[-20,-88],[-10,-94],[-7,-100],[0,-94],[11,-99],[9,-92],[20,-86],[16,-70],[10,-85],[4,-78],[1,-88],[-9,-79],[-10,-87]],
 [[-17,-76],[-17,-89],[-7,-96],[10,-95],[17,-88],[18,-76],[10,-85],[-8,-85]],
 [[-17,-73],[-20,-89],[-8,-96],[11,-96],[20,-86],[15,-73],[4,-89],[-4,-77],[-9,-85]],
 [[-17,-73],[-20,-88],[-13,-92],[-7,-98],[1,-95],[8,-99],[16,-94],[20,-87],[17,-72],[8,-84],[-3,-84]],
 [[-18,-68],[-21,-89],[-10,-97],[11,-96],[21,-87],[19,-57],[11,-58],[13,-79],[1,-87],[-11,-81],[-11,-56],[-19,-57]],
 [[-16,-74],[-19,-86],[-9,-92],[7,-93],[17,-87],[18,-74],[10,-85],[-12,-84]]
 ];
 path(c,back?[[-17,-66],[-19,-87],[-9,-96],[9,-96],[19,-86],[17,-66],[8,-58],[-9,-59]]:hairs[a.hair%6],hc);
 line(c,[[-13,-88],[-5,-93],[6,-92]],'#ffffff30',2);
 if(monster&&warrior){path(c,[[-20,-84],[-16,-96],[0,-101],[16,-96],[20,-84],[11,-86],[0,-91],[-11,-86]],'#5d7279','#263b43',2);}
 if(pose==='hurt'){c.globalCompositeOperation='source-atop';c.fillStyle='#ff6b5b55';c.fillRect(-45,-100,90,105);}
 c.restore();
}
export function portrait(a:Appearance,kind:'human'|'goblin'|'warrior'='human',armed=true,close=false):HTMLCanvasElement{const cv=document.createElement('canvas');cv.width=200;cv.height=212;const ctx=cv.getContext('2d')!;ctx.scale(2,2);drawHunter(ctx,a,'down','idle',0,kind,armed);if(!close)return cv;const out=document.createElement('canvas');out.width=200;out.height=212;out.getContext('2d')!.drawImage(cv,24,0,152,160,0,0,200,212);return out;}
export function texture(scene:Phaser.Scene,key:string,a:Appearance,dir:Direction,pose:Pose,frame:number,kind:'human'|'goblin'|'warrior'='human',armed=true,weapon='old_sword'){
 const id=key+'-'+dir+'-'+pose+'-'+frame+'-'+armed+'-'+weapon;if(!scene.textures.exists(id)){const cv=scene.textures.createCanvas(id,100,106)!;drawHunter(cv.context,a,dir,pose,frame,kind,armed,weapon);cv.refresh();}return id;
}

export function itemIcon(id:string){const cv=document.createElement('canvas');cv.width=80;cv.height=80;const c=cv.getContext('2d')!;c.scale(1.6,1.6);if(id==='forest_herb'){for(const [x,y] of [[12,19],[24,8],[36,19]]){line(c,[[25,45],[x,y]],'#94bb74',3);oval(c,x,y,7,11,'#729e67','#314b43');line(c,[[x,y-7],[x,y+7]],'#b5d6a1',1.4);}oval(c,24,8,4,4,'#eed49a');}else if(id==='raw_crystal'){path(c,[[6,42],[8,21],[21,13],[27,3],[38,14],[44,36],[28,47]],'#71adcc','#355d78',2);path(c,[[27,3],[38,14],[30,38],[19,26]],'#d7edf6','#82acbe',1);}else if(id==='small_potion'){path(c,[[19,5],[31,5],[31,17],[38,27],[38,42],[12,42],[12,27],[19,17]],'#6a889e','#c7dbea',2);path(c,[[15,28],[35,28],[35,39],[15,39]],'#bd5e78','#884a60',1);line(c,[[18,8],[32,8]],'#e0b17c',5);}else{path(c,[[9,9],[26,6],[39,12],[35,27],[22,45],[23,27],[13,20]],'#ddc8a4','#795d4e',2);}return cv;}
