import Phaser from 'phaser';
import {MAPS,Zone} from '../core/rules';
type C=CanvasRenderingContext2D;
const palette={floor:'#8a6a4f',wall:'#d9c9a8',edge:'#241c14',wood:'#7a5a3e',light:'#f2e8d5',metal:'#4a4238'};
const INK='#241c14';
function rect(c:C,x:number,y:number,w:number,h:number,fill:string,stroke?:string,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.stroke();}}
function poly(c:C,p:number[][],fill:string,stroke?:string){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=2;c.strokeStyle=stroke;c.lineJoin='round';c.stroke();}}
function ln(c:C,p:number[][],color:string,width=1){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
function rng(seed:number){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function wall(c:C,w:number){rect(c,0,0,w,110,palette.wall);rect(c,0,101,w,12,'#5d4a33');rect(c,0,0,18,570,'#c9b48d');rect(c,w-18,0,18,570,'#c9b48d');for(let x=18;x<w-18;x+=56){rect(c,x,14,52,82,'#e2d2b2','#b89a6e',3);}ln(c,[[18,101],[w-18,101]],INK,2.5);}
function floor(c:C,w:number,h:number,tone='#8a6a4f'){rect(c,0,0,w,h,tone);for(let y=112;y<h;y+=34){rect(c,18,y,w-36,32,(y/34)%2>1?'#93755a':'#85664c');ln(c,[[18,y+32],[w-18,y+32]],'#6b4f36',2);for(let x=60+((y*7)%90);x<w-30;x+=128)ln(c,[[x,y+3],[x,y+29]],'#6b4f3688',1.6);}rect(c,0,h-11,w,11,'#4a3826');}
function shadow(c:C,x:number,y:number,w:number,h:number){ellipse(c,x,y,w,h,'#0d1b2455');}
function furniture(c:C,x:number,y:number,w:number,h:number,color='#765e48'){shadow(c,x+w/2,y+h+9,w*.57,10);rect(c,x,y,w,h+15,'#453b37','#25313b',4);rect(c,x,y,w,h,color,'#332f30',4);rect(c,x+4,y+4,w-8,6,'#ffffff22');}
function door(c:C,x:number,y:number,name:string){rect(c,x-36,y-25,72,44,'#241c14',INK,6);rect(c,x-27,y-18,54,31,'#4a3826','#7a5a3e',4);c.fillStyle='#ffd23f';c.font='900 13px system-ui';c.textAlign='center';c.fillText('▲',x,y+4);void name;}
function indoor(c:C,zone:Zone,w:number,h:number,paid=false){floor(c,w,h);wall(c,w);
 if(zone==='room'){
  rect(c,42,25,91,60,'#4a3826',INK,3);rect(c,49,31,77,47,'#b8d4e2');rect(c,50,32,76,20,'#d8ecf5');ln(c,[[88,31],[88,78]],'#4a3826',3);ln(c,[[49,55],[126,55]],'#4a3826',3);poly(c,[[50,80],[126,80],[185,184],[93,184]],'#ffe9a833');
  furniture(c,42,120,99,122);rect(c,48,125,87,111,'#e8e0cc',INK,6);rect(c,54,130,75,29,'#f7f2e2',INK,5);rect(c,51,162,81,70,'#6e4a8a',INK,4);ln(c,[[54,172],[129,172]],'#8a65ff',3);ln(c,[[55,224],[129,224]],'#54386e',4);
  furniture(c,240,119,108,62);rect(c,252,124,40,30,'#203447','#162737',2);rect(c,256,128,32,22,'#627c8a');rect(c,299,135,34,25,'#ded2ae','#635c52',2);ln(c,[[304,142],[328,142]],'#a36356');ln(c,[[304,148],[328,148]],'#796c60');
  rect(c,252,43,87,48,'#726354','#252f3a',3);rect(c,258,48,75,38,'#e0cca3');c.fillStyle=paid?'#416955':'#855651';c.font='bold 11px system-ui';c.textAlign='center';c.fillText('ALUGUEL',295,66);c.font='10px system-ui';c.fillText(paid?'QUITADO':'VENCIDO',295,79);
  rect(c,102,287,186,148,'#7a3049',INK,8);for(let i=0;i<6;i++)rect(c,111+i*27,294,15,132,'#8a3a55');rect(c,111,297,168,128,'#00000000','#d9a84e',5);
  furniture(c,27,387,48,49,'#5c5346');rect(c,33,393,36,36,'#705c4b','#403e3b');ln(c,[[33,393],[69,429]],'#98816c',3);
  door(c,195,532,'GUILDA');
 }else if(zone==='guild'){
  rect(c,89,25,262,57,'#241c14',INK,5);c.fillStyle='#ffd23f';c.font='900 22px system-ui';c.textAlign='center';c.fillText('GUILDA',220,51);c.font='700 11px system-ui';c.fillStyle='#f2e8d5';c.fillText('REGISTRO DE CAÇADORES',220,70);
  furniture(c,125,119,190,73,'#8a6238');rect(c,134,125,172,66,'#6e4f33',INK,4);rect(c,143,131,38,25,'#d3c2a5','#585b56',2);ln(c,[[148,137],[175,137]],'#7b7770');rect(c,259,130,37,23,'#1c3745');rect(c,263,134,28,15,'#538996');
  rect(c,334,117,77,103,'#58483f','#2d343b',4);rect(c,340,124,65,90,'#dfc29b');ellipse(c,372,157,19,24,'#968576');rect(c,348,194,49,11,'#b06d57');c.font='bold 9px system-ui';c.fillStyle='#453d39';c.fillText('DANTE ALVES',372,202);
  furniture(c,31,113,54,65,'#584d49');rect(c,36,118,44,17,'#a6aa99');rect(c,36,138,44,17,'#747e78');rect(c,36,158,44,17,'#9b8e75');
  furniture(c,31,251,103,34,'#766354');furniture(c,29,397,100,33,'#766354');
  rect(c,155,271,120,236,'#43305e',INK,10);rect(c,162,279,106,220,'#4f3a6e','#8a65ff',5);for(let y=295;y<480;y+=32)ln(c,[[176,y],[254,y]],'#8a65ff55',2);
  portalBase(c,325,359);
  door(c,92,550,'QUARTO');door(c,345,563,'MERCADO');
 }else{
  rect(c,86,23,218,56,'#241c14',INK,4);c.font='900 21px system-ui';c.fillStyle='#ffd23f';c.textAlign='center';c.fillText('MERCADO',195,54);c.font='700 11px system-ui';c.fillStyle='#f2e8d5';c.fillText('REPAROS E MATERIAIS',195,70);
  for(let x=29;x<365;x+=54){furniture(c,x,116,47,48,'#63574a');rect(c,x+6,126,14,22,'#78917d',undefined,3);rect(c,x+24,133,12,17,'#a49a72',undefined,3);}
  furniture(c,70,173,250,58,'#796550');rect(c,84,181,50,30,'#3e4c54');poly(c,[[94,187],[119,183],[127,188],[105,202]],'#a9b9bd','#343b40');rect(c,240,179,54,36,'#43515a');ellipse(c,258,197,8,12,'#af615e','#343e47');ellipse(c,279,197,8,12,'#7bb7a2','#343e47');
  rect(c,90,289,182,166,'#31594a',INK,8);rect(c,100,299,162,146,'#3a6b55','#d9a84e',6);for(let i=0;i<4;i++)ln(c,[[113,315+i*38],[249,315+i*38]],'#d9a84e44',3);
  door(c,84,530,'GUILDA');door(c,305,530,'QUARTO');
 }
 // wall lamps
 for(const x of [22,w-23]){ellipse(c,x,91,22,32,'#e9c88a16');ellipse(c,x,91,10,15,'#e9c88a26');rect(c,x-5,76,10,18,'#d9bf83','#6c6250',3);}
}
function portalBase(c:C,x:number,y:number){shadow(c,x,y+33,56,19);ellipse(c,x,y+29,56,19,'#526275','#182d3f');ellipse(c,x,y+26,46,14,'#30384e','#9793c7');ellipse(c,x,y+26,36,10,'#6651a0','#b8a3f2');}
function grass(c:C,x:number,y:number,s:number,clr:string){for(let i=-1;i<2;i++)poly(c,[[x+i*3*s,y],[x+i*5*s-3*s,y-10*s],[x+i*4*s+3*s,y-4*s]],clr);}
function forest(c:C,w:number,h:number){const r=rng(71);rect(c,0,0,w,h,'#1e4636');
 for(let i=0;i<240;i++){const x=r()*w,y=r()*h,rad=16+r()*54;ellipse(c,x,y,rad,rad*.55,['#26523f','#224c3a','#2c5c45','#1c4232'][i%4]);}
 // Winding path
 c.lineCap='round';c.lineJoin='round';const trail=[[345,1000],[345,860],[285,740],[355,625],[315,505],[380,384],[345,260],[340,50]];
 const curve=(clr:string,width:number)=>{c.beginPath();c.moveTo(trail[0][0],trail[0][1]);for(let j=1;j<trail.length-1;j++){const a=trail[j],b=trail[j+1];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}c.lineTo(340,50);c.strokeStyle=clr;c.lineWidth=width;c.stroke();};
 curve('#143327',122);curve('#6e5a3e',100);curve('#7d6a4a',82);curve('#8a785655',52);
 for(let i=0;i<650;i++){const x=r()*w,y=r()*h,clr=i%3===0?'#67805a':i%3===1?'#9c9a7355':'#244d42';if(Math.abs(x-345)>73||i%5===0)grass(c,x,y,.5+r()*.65,clr);else ellipse(c,x,y,1+r()*3,1+r()*1.6,'#585f4e80');}
 for(let i=0;i<700;i++){const x=r()*w,y=r()*h;ellipse(c,x,y,.55+r()*1.3,.45+r()*.8,i%2?'#d6d0a623':'#122e2b24');}
 for(let i=0;i<260;i++){const y=r()*h,x=345+(r()-.5)*86;ellipse(c,x,y,1.5+r()*3.4,1+r()*2,i%3?'#57523f88':'#8b8468aa');if(i%4===0)grass(c,x+(r()-.5)*30,y,.45+r()*.4,'#5d7a52');}
 for(let i=0;i<70;i++){const x=r()*w,y=r()*h;if(Math.abs(x-345)<85)continue;const fern=['#6d9b70','#487e58','#92ad73'][i%3];ln(c,[[x,y],[x+2,y-15]],'#93a874',1.3);for(let j=0;j<4;j++){const yy=y-j*4;poly(c,[[x,yy],[x-10+j,yy-7],[x-2,yy-3],[x,yy-2]],fern);poly(c,[[x,yy],[x+10-j,yy-7],[x+2,yy-3],[x,yy-2]],fern);}}
 for(const [x,y,rx] of [[100,250,104],[510,440,127],[270,657,103],[580,815,91],[230,147,97]]){c.save();c.translate(x,y);c.scale(1,.64);const sun=c.createRadialGradient(0,0,4,0,0,rx);sun.addColorStop(0,'#dce9ae29');sun.addColorStop(1,'#dce9ae00');c.fillStyle=sun;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();}
 for(let i=0;i<41;i++){const x=r()*w,y=r()*h;if(Math.abs(x-345)<106)continue;shadow(c,x,y+8,15,5);poly(c,[[x-15,y],[x-9,y-14],[x+8,y-18],[x+18,y-6],[x+9,y+7]],'#63766a','#344b44');poly(c,[[x-9,y-14],[x+8,y-18],[x+13,y-8],[x-3,y-6]],'#879284');}
 for(let i=0;i<30;i++){const x=r()*w,y=r()*h;if(Math.abs(x-345)<90)continue;for(let j=0;j<3;j++){ellipse(c,x+j*8,y-j*3,10,5,'#48735b','#2c513f');ellipse(c,x+j*8,y-j*3,2,3,'#c2a16e');}}
 portalBase(c,345,890);
 // northern clearing and broken ruin
 for(const [x,y] of [[90,165],[590,160],[567,765],[130,855]]){shadow(c,x,y,34,12);rect(c,x-28,y-20,56,25,'#5f7469','#273f3d',4);poly(c,[[x-28,y-20],[x-20,y-36],[x+25,y-30],[x+28,y-20]],'#839084','#42584d');grass(c,x-16,y-27,1.2,'#598669');}
}
export function mapTexture(scene:Phaser.Scene,zone:Zone,paid=false){const key='map-'+zone+(zone==='room'&&paid?'-paid':'');if(scene.textures.exists(key))return key;const m=MAPS[zone],t=scene.textures.createCanvas(key,m.width,m.height)!;if(zone==='forest')forest(t.context,m.width,m.height);else indoor(t.context,zone,m.width,m.height,paid);t.refresh();return key;}
export function treeTexture(scene:Phaser.Scene,variant:number){const key='tree-'+variant;if(scene.textures.exists(key))return key;const t=scene.textures.createCanvas(key,138,170)!,c=t.context,r=rng(50+variant);
 shadow(c,69,157,35,9);poly(c,[[57,154],[61,75],[78,69],[82,154],[94,161],[76,158],[66,164],[43,161]],'#604d3b','#263c35');ln(c,[[65,149],[68,87]],'#9b7d54',6);
 for(let i=0;i<14;i++){const x=25+r()*88,y=28+r()*82;ellipse(c,x,y,24+r()*10,19+r()*7,['#1c4634','#265c40','#2f6e4a','#3a7d52'][i%4],'#12291e');}
 for(let i=0;i<19;i++){const x=23+r()*92,y=15+r()*94;ellipse(c,x,y,7+r()*8,4+r()*5,i%3===0?'#68966b':'#4b815c');}
 for(let i=0;i<7;i++){const x=22+r()*90,y=27+r()*72;ln(c,[[x,y],[x+9,y-3]],'#8aab7670',2);}
 t.refresh();return key;}
export function portalEffect(scene:Phaser.Scene,x:number,y:number){const g=scene.add.graphics().setPosition(x,y).setDepth(y-5); const ring=scene.add.graphics().setDepth(y-4);return {g,ring,x,y,draw(t:number){g.clear();ring.clear();for(let i=0;i<6;i++){const a=.08+(5-i)*.018;g.fillStyle(0x8a65ff,a).fillEllipse(0,-35,100-i*9,131-i*12);}g.fillStyle(0x231b49,.96).fillEllipse(0,-35,57,93);g.lineStyle(4,0x9b77fa,.9).strokeEllipse(0,-35,60,96);g.lineStyle(1.5,0xe4d1ff,.95).strokeEllipse(0,-35,52,86);for(let j=0;j<4;j++){const a=t/450+j*Math.PI/2;g.lineStyle(1.5,0xb49af7,.45);g.beginPath();for(let k=0;k<28;k++){const ang=a+k*.22,rr=3+k*.8;const px=Math.cos(ang)*rr,py=-35+Math.sin(ang)*rr*1.5;if(k===0)g.moveTo(px,py);else g.lineTo(px,py);}g.strokePath();}
 for(let i=0;i<14;i++){const a=t/650+i*2.39;const rr=12+(i%5)*4;const xx=Math.cos(a)*rr,yy=-35+Math.sin(a)*41;g.fillStyle(i%3?0xb28afa:0xffffff,.6).fillCircle(xx,yy,1.5+i%3*.45);}for(let j=0;j<6;j++){const a=t/700+j*Math.PI/3;g.fillStyle(0xe1c9ff,.55).fillCircle(Math.cos(a)*36,-35+Math.sin(a)*52,1.5);}ring.lineStyle(2,0x9675f7,.6).strokeEllipse(x,y+21,88+Math.sin(t/350)*4,25);}};}
export function nodeTexture(scene:Phaser.Scene,type:string){const key='node-'+type;if(scene.textures.exists(key))return key;const t=scene.textures.createCanvas(key,50,52)!,c=t.context;
 shadow(c,25,45,17,5);if(type==='forest_herb'){for(const [x,y] of [[12,23],[24,9],[36,23]]){ln(c,[[25,44],[x,y]],'#95c47d',3);ellipse(c,x,y,8,13,'#7ea568','#365845');ln(c,[[x,y-8],[x,y+8]],'#b9d39b',1.5);}ellipse(c,23,10,4,4,'#e2c89c');}else if(type==='hunter_pack'){poly(c,[[10,18],[39,16],[43,43],[7,45]],'#8a6238',INK);ellipse(c,25,16,16,6,'#a1764a',INK);poly(c,[[16,28],[33,27],[34,38],[17,39]],'#7a5230',INK);}else {poly(c,[[9,44],[5,31],[15,15],[23,22],[28,5],[38,15],[43,40],[30,48]],'#8a65ff',INK);poly(c,[[28,5],[38,15],[30,39],[21,28]],'#c4a8ff',INK);poly(c,[[15,15],[23,22],[19,38],[9,44]],'#6e4fe0');}t.refresh();return key;}
