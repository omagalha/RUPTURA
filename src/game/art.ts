import Phaser from 'phaser';
import {Appearance,Direction,Pose,SKINS} from '../core/types';
type C=CanvasRenderingContext2D;
// Direção visual da série (instrução permanente do Thales): 2D simples,
// contorno escuro grosso, cores chapadas, sombra simples, rosto redondo,
// olhos pequenos pretos e sobrancelhas expressivas. Sem degradê nem brilho.
const INK='#211c16';
function path(c:C,pts:number[][],fill:string,stroke=INK,width=2.2){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(width){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}}
function oval(c:C,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2.2;c.stroke();}}
function line(c:C,pts:number[][],color:string,width:number){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
export function drawHunter(c:C,a:Appearance,dir:Direction='down',pose:Pose='idle',frame=0,kind:'human'|'goblin'|'warrior'='human',armed=true,weapon='old_sword'){
 c.clearRect(0,0,100,106);c.save();c.translate(50,99);
 const walk=pose==='walk'?Math.sin(frame*Math.PI/2)*5:0;
 const bob=pose==='walk'?Math.abs(walk)*.22:pose==='idle'?Math.sin(frame*Math.PI/2)*.7:0;
 const attack=pose==='attack',dodge=pose==='dodge',side=dir==='left'||dir==='right',back=dir==='up';
 const facing=dir==='left'?-1:1;if(side)c.scale(facing,1);c.translate(0,-bob);
 if(dodge){c.rotate(.24);c.scale(1,.88);}
 const monster=kind!=='human',warrior=kind==='warrior';
 const skin=monster?(warrior?'#7d9c5c':'#86b06e'):SKINS[a.skin]||SKINS[0];
 const shirt=monster?(weapon==='wary'?'#46606b':weapon==='thrower'?'#8a4a35':'#6b543c'):a.shirtColor;
 const torso=a.body===1?12.5:14;
 if(warrior)c.scale(1.14,1.06);
 // sombra simples
 oval(c,0,0,19,5,'rgba(20,16,12,.28)');
 // mochila atrás do corpo (caçador armado), com rolo em cima igual ao Noah da série
 if(!monster&&armed){
   const px=side?-13:0;
   path(c,[[px-17,-64],[px+15,-64],[px+17,-34],[px-15,-34]],'#8a6238');
   oval(c,px-1,-66,15,6.5,'#a1764a',INK);
   oval(c,px-14,-66,4.5,5.5,'#7a5230',INK);
   path(c,[[px-17,-48],[px-9,-48],[px-9,-36],[px-17,-36]],'#7a5230');
 }
 // pernas: calça cargo escura + tênis cinza de sola branca
 for(const [x,w] of [[-8,walk],[8,-walk]]){
   path(c,[[x-6.5,-34],[x+6.5,-34],[x+5.5,-9+w],[x-5.5,-9+w]],monster?'#4c4238':'#2e3a47');
   if(!monster)path(c,[[x+(x<0?-6.5:1),-24+w*.4],[x+(x<0?-1:6.5),-24+w*.4],[x+(x<0?-1:6.5),-16+w*.4],[x+(x<0?-6.5:1),-16+w*.4]],'#26313d');
   path(c,[[x-6,-10+w],[x+5,-10+w],[x+8.5,-3+w],[x+8.5,-.5+w],[x-6,-.5+w]],monster?'#3a332c':'#8d8d89');
   if(!monster){line(c,[[x-6,-2.5+w],[x+8.5,-2.5+w]],'#f2efe6',2.6);line(c,[[x-1,-8+w],[x+4,-8+w]],'#f2efe6',1.8);}
 }
 // torso chapado
 path(c,[[-torso,-60],[torso,-60],[torso+1,-34],[10,-30],[-11,-30],[-torso-1,-36]],shirt);
 line(c,[[-torso+1,-33],[torso,-33]],INK,2);
 // alças da mochila sobre os ombros
 if(!monster&&armed&&!back){
   line(c,[[-torso+3,-59],[-torso+5,-38]],'#7a5230',4.5);
   line(c,[[torso-3,-59],[torso-5,-38]],'#7a5230',4.5);
 }
 // braços: manga da camiseta + pele, mão redonda
 const l=side?-10:-torso-2,r=side?10:torso+2;
 const handY=attack?-62:-31,handX=attack?(frame%2?34:26):r+4;
 line(c,[[l,-56],[l-4,-44-walk*.5],[l-2,-33-walk*.7]],INK,10.5);
 line(c,[[l,-56],[l-4,-44-walk*.5],[l-2,-33-walk*.7]],skin,7);
 line(c,[[l,-56],[l-3,-47-walk*.5]],shirt,8.5);
 oval(c,l-2,-32-walk*.7,4.6,5,skin,INK);
 line(c,[[r,-56],[r+4,-46],[handX,handY]],INK,10.5);
 line(c,[[r,-56],[r+4,-46],[handX,handY]],skin,7);
 line(c,[[r,-56],[r+3,-48]],shirt,8.5);
 oval(c,handX,handY,4.6,4.8,skin,INK);
 // arma
 if(!monster&&armed){
   const tipX=attack?handX+17:handX+7,tipY=attack?handY-20:handY+24;
   path(c,[[handX-2.5,handY-4],[handX+3,handY-5],[tipX+2.5,tipY],[tipX-1,tipY+3],[tipX-3.5,tipY-2]],weapon==='iron_sword'?'#cfd8de':'#b9bcb4');
   if(weapon==='old_sword'){oval(c,handX+4,handY+6,2.4,4,'#a86a3c');oval(c,tipX-2,tipY-7,1.8,3.4,'#96592f');}
   line(c,[[handX-6,handY-4],[handX+8,handY-6]],'#5d4a38',4);
   path(c,[[handX-1.5,handY-3],[handX+3.5,handY-3.5],[handX+4,handY+5],[handX-1,handY+5]],'#6e4f33');
 }else if(monster&&weapon==='thrower'){
   oval(c,handX+3,handY-7,7.5,7,'#9b8f7c',INK);
 }else if(monster){
   line(c,[[handX,handY+3],[handX+6,handY-26]],'#6e4f33',7);
   path(c,[[handX+2,handY-14],[handX+14,handY-31],[handX+9,handY-37],[handX-2,handY-25]],'#9aa08c');
 }
 // escudo azul do Guerreiro, chapado
 if(warrior){
   path(c,[[-32,-56],[-13,-64],[4,-54],[0,-24],[-18,-12],[-33,-26]],'#2f66b8');
   path(c,[[-16,-50],[-8,-37],[-16,-24],[-23,-37]],'#bcd9f5');
 }
 // orelhas
 if(monster){path(c,[[-12,-84],[-29,-93],[-22,-72],[-11,-72]],skin);path(c,[[12,-84],[29,-93],[22,-72],[11,-72]],skin);}
 else{oval(c,-15,-76,3.6,6,skin,INK);oval(c,15,-76,3.6,6,skin,INK);}
 // cabeça redonda
 oval(c,0,-77,side?13.5:16,16.5,skin,INK);
 if(!back){
   const eye=side?7:6.5;
   for(const ex of side?[eye]:[-eye,eye]){
     oval(c,ex,-75,2.1,3.1,monster?'#3d2c14':INK);
     // sobrancelha expressiva, inclinada de preocupação/determinação
     line(c,[[ex-4,-82.5],[ex+3.5,-80.8]],monster?'#33482c':INK,2.6);
   }
   line(c,[[side?6:-3,-66],[side?11:3.5,-66]],'#6b4632',2);
   if(monster){path(c,[[-8,-67],[-5.5,-61],[-3,-67]],'#f5e8c8',INK,1.4);path(c,[[3,-67],[5.5,-61],[8,-67]],'#f5e8c8',INK,1.4);}
 }
 // cabelo chapado
 const hc=monster?'#3c4a3a':a.hairColor;
 const hairs=[
  [[-16,-74],[-20,-88],[-11,-92],[-8,-99],[0,-93],[9,-100],[10,-92],[19,-88],[16,-72],[10,-84],[3,-78],[0,-87],[-8,-78],[-10,-86]],
  [[-16,-78],[-16,-90],[-6,-96],[10,-95],[16,-89],[17,-78],[9,-85],[-8,-85]],
  [[-16,-75],[-19,-89],[-8,-95],[11,-95],[19,-87],[15,-75],[4,-88],[-4,-78],[-9,-84]],
  [[-16,-75],[-19,-88],[-12,-92],[-6,-98],[2,-94],[8,-99],[16,-93],[19,-87],[16,-74],[8,-84],[-3,-84]],
  [[-17,-70],[-20,-89],[-9,-96],[11,-95],[20,-87],[18,-56],[11,-57],[12,-79],[0,-86],[-11,-80],[-11,-55],[-18,-56]],
  [[-15,-76],[-18,-87],[-8,-92],[8,-92],[16,-87],[17,-76],[9,-84],[-11,-84]]
 ];
 path(c,back?[[-16,-68],[-18,-88],[-8,-96],[9,-96],[18,-87],[16,-68],[7,-60],[-9,-61]]:hairs[a.hair%6],hc);
 if(monster&&weapon==='wary')path(c,[[-17,-80],[-12,-96],[0,-101],[12,-96],[17,-80],[8,-88],[-8,-88]],'#46606b');
 if(monster&&weapon==='thrower')path(c,[[-16,-86],[16,-86],[16,-80],[-16,-80]],'#8a4a35');
 if(monster&&warrior)path(c,[[-19,-86],[-15,-97],[0,-102],[15,-97],[19,-86],[10,-88],[0,-93],[-10,-88]],'#5d6d72');
 if(pose==='hurt'){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,84,64,.42)';c.fillRect(-46,-104,92,108);}
 c.restore();
}
export function portrait(a:Appearance,kind:'human'|'goblin'|'warrior'='human',armed=true,close=false):HTMLCanvasElement{const cv=document.createElement('canvas');cv.width=200;cv.height=212;const ctx=cv.getContext('2d')!;ctx.scale(2,2);drawHunter(ctx,a,'down','idle',0,kind,armed);if(!close)return cv;const out=document.createElement('canvas');out.width=200;out.height=212;out.getContext('2d')!.drawImage(cv,24,0,152,160,0,0,200,212);return out;}
export function texture(scene:Phaser.Scene,key:string,a:Appearance,dir:Direction,pose:Pose,frame:number,kind:'human'|'goblin'|'warrior'='human',armed=true,weapon='old_sword'){
 const id=key+'-'+dir+'-'+pose+'-'+frame+'-'+armed+'-'+weapon;if(!scene.textures.exists(id)){const cv=scene.textures.createCanvas(id,100,106)!;drawHunter(cv.context,a,dir,pose,frame,kind,armed,weapon);cv.refresh();}return id;
}

export function itemIcon(id:string){const cv=document.createElement('canvas');cv.width=80;cv.height=80;const c=cv.getContext('2d')!;c.scale(1.6,1.6);if(id==='forest_herb'){for(const [x,y] of [[12,19],[24,8],[36,19]]){line(c,[[25,45],[x,y]],'#5d8a4c',3);oval(c,x,y,7,11,'#6fa35c',INK);line(c,[[x,y-7],[x,y+7]],'#a8cc8f',1.6);}oval(c,24,8,4,4,'#ffd23f',INK);}else if(id==='raw_crystal'){path(c,[[6,42],[8,21],[21,13],[27,3],[38,14],[44,36],[28,47]],'#8a65ff');path(c,[[27,3],[38,14],[30,38],[19,26]],'#c4a8ff');}else if(id==='hunter_pack'){path(c,[[10,15],[40,15],[43,44],[7,44]],'#8a6238');oval(c,25,13,16,6,'#a1764a',INK);path(c,[[17,27],[33,27],[33,38],[17,38]],'#7a5230');}else if(id==='small_potion'){path(c,[[19,5],[31,5],[31,17],[38,27],[38,42],[12,42],[12,27],[19,17]],'#cfe3ea');path(c,[[15,28],[35,28],[35,39],[15,39]],'#d84a6b');line(c,[[18,8],[32,8]],'#c99a5b',5);}else{path(c,[[9,9],[26,6],[39,12],[35,27],[22,45],[23,27],[13,20]],'#e8dcc0');}return cv;}
