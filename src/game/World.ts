import Phaser from 'phaser';
import {DEFAULT_LOOK,Direction,Pose,NOAH,MAYA,Appearance} from '../core/types';
import {Save,MAPS,enemy,item,createSave,attackCost,dodgeCost,regenerate,weaponDamage,wear,dealDamage,kill,collect,contractProgress,portalLayout,spawnHp} from '../core/rules';
import type {Style} from '../core/layout';
import {Point,distance,toward,withinArc,evadeHit,shieldDamage,comboMultiplier,comboKnockback,isPerfectDodge,COUNTER_MULT,COUNTER_WINDOW} from '../core/combat';
import {sound,vibrate} from './sound';
import {voice} from './voice';
import {texture} from './art';
import {Controls} from './input';
import {mapTexture,treeTexture,nodeTexture,portalEffect} from './scenery';
export interface Anchor{id:string;label:string;x:number;y:number;kind?:'node';type?:string}
interface Mob {id:string;type:string;hp:number;maxHp:number;pos:Point;home:Point;sprite:Phaser.GameObjects.Sprite;direction:Direction;style:Style;state:'idle'|'chase'|'windup'|'recover'|'stun'|'retreat';hopAt:number;until:number;telegraph:Point;hurt:number;aggro:boolean;bar:Phaser.GameObjects.Graphics}
interface Rock {x:number;y:number;vx:number;vy:number;life:number}
interface Particle {x:number;y:number;vx:number;vy:number;life:number;max:number;color:number;size:number;grav:number}
export interface Hooks {ready:()=>void;change:()=>void;interact:(a:Anchor)=>void;toast:(s:string)=>void;defeat:()=>void;encounter:()=>void;level:()=>void;loot:(id:string)=>void}
const dirVec:Record<Direction,Point>={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
const getDir=(x:number,y:number):Direction=>Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
const goblinLook:Appearance={...DEFAULT_LOOK,hair:1,shirtColor:'#645848'};
const mobKey=(type:string,style:Style)=>type+'-'+style;
export class World extends Phaser.Scene {
 player!:Phaser.GameObjects.Sprite;controls!:Controls;direction:Direction='down';s:Save=createSave('Caçador');hooks!:Hooks;
 anchors:Anchor[]=[];mobs:Mob[]=[];nodes=new Map<string,Phaser.GameObjects.Sprite>();npcs: {sprite:Phaser.GameObjects.Sprite;look:Appearance;key:string}[]=[];portals:ReturnType<typeof portalEffect>[]=[];
 fx!:Phaser.GameObjects.Graphics;mark!:Phaser.GameObjects.Graphics;sim=0;attacked=-1000;attackResolve=0;dodgeUntil=0;lastSpend=-1000;hurtUntil=0;hitstop=0;moveDir:Point={x:0,y:1};attackDir:Point={x:0,y:1};dodgeDir:Point={x:0,y:1};syncAt=0;lastHint='';paused=false;pendingEncounter=false;encounterCooldown=0;toastAt=0;
 rocks:Rock[]=[];attackBuffer=-1;dodgeStart=-9999;dodgeFrom:Point={x:0,y:0};counterUntil=0;slowUntil=0;nextStrike=0;
 combo=0;attackedAt=-9999;lungeUntil=0;particles:Particle[]=[];motes:Particle[]=[];arrowLabel?:Phaser.GameObjects.Text;camOff:Point={x:0,y:0};
 constructor(){super('world');}
 create(){this.controls=new Controls(this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,SPACE,K,SHIFT,E') as Record<string,Phaser.Input.Keyboard.Key>);this.loadZone();this.hooks.ready();}
 setPaused(value:boolean){this.paused=value;if(this.controls){this.controls.enabled=!value;this.controls.clear();}}
 setSave(s:Save){this.s=s;this.loadZone();}
 loadZone(){
 if(!this.controls)return;
 this.children.removeAll(true);this.anchors=[];this.mobs=[];this.nodes.clear();this.npcs=[];this.portals=[];this.sim=0;this.rocks=[];this.attackBuffer=-1;this.dodgeStart=-9999;this.counterUntil=0;this.slowUntil=0;this.nextStrike=0;this.attacked=-1000;this.attackedAt=-9999;this.combo=0;this.lungeUntil=0;this.particles=[];this.motes=[];this.attackResolve=0;this.dodgeUntil=0;this.lastSpend=-1000;this.hurtUntil=0;this.hitstop=0;this.syncAt=0;this.pendingEncounter=false;this.encounterCooldown=this.s.zone==='forest'?2500:0;this.lastHint='';this.controls.clear();
 const m=MAPS[this.s.zone];this.add.image(0,0,mapTexture(this,this.s.zone,this.s.rent.paid>=this.s.rent.amount)).setOrigin(0).setDepth(-100);
 this.anchors=m.anchors.map(a=>({...a}));
 const npc=(key:string,a:Appearance,x:number,y:number,dir:Direction='down')=>{const sprite=this.add.sprite(x,y,texture(this,key,a,dir,'idle',0,'human',key==='noah')).setOrigin(.5,.91).setScale(.8).setDepth(y);this.npcs.push({sprite,look:a,key});};
 if(this.s.zone==='guild'){npc('maya',MAYA,220,210);npc('noah',NOAH,98,350);this.portals.push(portalEffect(this,325,359));}
 if(this.s.zone==='market'){npc('merchant',{...MAYA,body:0,hair:5,hairColor:'#6d6256',shirtColor:'#796745'},195,244);npc('noah',NOAH,315,325);}
 if(this.s.zone==='forest'&&this.s.portal){
 const p=this.s.portal;
 // Canopy at the edges and in pockets, paths remain open.
 const trees=[[52,120],[100,205],[45,320],[75,470],[38,615],[79,770],[48,935],[637,135],[585,220],[652,385],[605,505],[645,665],[607,815],[645,960],[145,72],[520,85],[120,350],[560,600],[145,910],[535,920],[115,615],[590,355]];
 trees.forEach(([x,y],i)=>this.add.image(x,y,treeTexture(this,i%4)).setOrigin(.5,.93).setScale(.9+(i%3)*.12).setDepth(y));
 this.portals.push(portalEffect(this,345,890));
 const layout=portalLayout(p);layout.nodes.forEach(n=>{if(!p.collected.includes(n.id)){this.nodes.set(n.id,this.add.sprite(n.x,n.y,nodeTexture(this,n.type)).setOrigin(.5,.9).setDepth(n.y));this.anchors.push({id:n.id,label:item(n.type)?.name||'Item',x:n.x,y:n.y,kind:'node',type:n.type});}});
 for(const initial of layout.enemies){const saved=p.enemies[initial.id];if(saved&&!p.kills.includes(initial.id))this.spawnMob(initial.id,initial.type,saved.x,saved.y,saved.hp,initial,initial.style);}
 if(p.encounter&&!p.kills.includes('warrior')){const saved=p.enemies.warrior;if(saved)this.spawnMob('warrior','goblin_warrior',saved.x,saved.y,saved.hp,{x:345,y:260});}
 }
 for(const a of this.anchors){if(a.kind==='node')continue;const label=this.add.text(a.x,a.y+9,a.label,{fontFamily:'system-ui',fontSize:this.s.zone==='forest'?'12px':'14px',fontStyle:'900',color:'#ffffff',backgroundColor:'#14100ce6',padding:{x:7,y:4}}).setOrigin(.5,0).setDepth(a.y+3);label.setStroke('#14100c',3);}
 this.player=this.add.sprite(this.s.position.x,this.s.position.y,texture(this,'player-'+this.s.weapon+'-'+JSON.stringify(this.s.appearance),this.s.appearance,this.direction,'idle',0,'human',true,this.s.weapon)).setOrigin(.5,.91).setScale(.98).setDepth(this.s.position.y);
 this.mark=this.add.graphics().setDepth(9998);this.fx=this.add.graphics().setDepth(10000);
 this.arrowLabel=this.add.text(0,0,'',{fontFamily:'system-ui',fontSize:'11px',fontStyle:'bold',color:'#ffd23f',stroke:'#14100c',strokeThickness:4}).setOrigin(.5).setDepth(9999).setVisible(false);
 if(this.s.zone==='forest')for(let i=0;i<30;i++)this.motes.push({x:Math.random()*m.width,y:Math.random()*m.height,vx:(Math.random()-.5)*9,vy:-4-Math.random()*8,life:0,max:1,color:0xb79aff,size:1+Math.random()*1.8,grav:0});
 this.frameCamera();
 this.hooks.change();
 }
 frameCamera(){if(!this.player)return;const m=MAPS[this.s.zone],cam=this.cameras.main;cam.setBounds(0,0,m.width,m.height);if(this.s.zone==='forest'){cam.setZoom(.92);cam.startFollow(this.player,true,.14,.14);cam.centerOn(this.player.x,this.player.y);}else{cam.stopFollow();cam.removeBounds();cam.setZoom(Math.min(cam.width/m.width,cam.height/m.height));cam.centerOn(m.width/2,m.height/2);}}
 spawnMob(id:string,type:string,x:number,y:number,hp:number,home:Point,style:Style='brute'){const e=enemy(type),kind=type==='goblin_warrior'?'warrior':'goblin';const sprite=this.add.sprite(x,y,texture(this,mobKey(type,style),goblinLook,'down','idle',0,kind,true,style)).setOrigin(.5,.91).setScale(type==='goblin_warrior'?1.04:.72).setDepth(y);this.mobs.push({id,type,hp,maxHp:Math.max(hp,type==='goblin'?spawnHp(type,style):e.hp),style,hopAt:0,pos:{x,y},home:{...home},sprite,direction:'down',state:'idle',until:0,telegraph:{x,y},hurt:0,aggro:false,bar:this.add.graphics().setDepth(9997)});if(this.s.portal)this.s.portal.enemies[id]={hp,x,y};}
 spawnWarrior(help:boolean){const p=this.s.portal;if(!p||p.kills.includes('warrior')||this.mobs.some(m=>m.id==='warrior'))return;const x=345,y=260;this.spawnMob('warrior','goblin_warrior',x,y,enemy('goblin_warrior').hp,{x,y});const mob=this.mobs.at(-1)!;if(help){mob.state='recover';mob.until=this.sim+1400;this.float(this.s.position.x,this.s.position.y-66,'Noah escapou!','#b8e8d1');}else{mob.state='recover';mob.until=this.sim+750;}this.encounterCooldown=this.sim+900;this.cameras.main.shake(220,.007);sound.aggro();vibrate(80);}
 private revealEncounter(){
 if(this.s.choices.noah!==null){this.hooks.encounter();return;}
 this.setPaused(true);void voice.say('noah');
 const p=this.s.position,x=p.x+24,y=p.y-80;
 const running=this.add.sprite(x,y,texture(this,'noah',NOAH,'down','walk',0)).setOrigin(.5,.91).setScale(.84).setDepth(9500);
 const threat=this.add.sprite(p.x-10,y-85,texture(this,'goblin_warrior',goblinLook,'down','walk',0,'warrior')).setOrigin(.5,.91).setScale(1.12).setDepth(9499);
 this.cameras.main.shake(230,.005);
 this.tweens.add({targets:running,y:p.y+72,x:p.x+42,duration:650,ease:'Linear',onUpdate:()=>running.setTexture(texture(this,'noah',NOAH,'down','walk',Math.floor(this.time.now/95)%4)),onComplete:()=>running.destroy()});
 this.tweens.add({targets:threat,y:y-15,duration:570,onUpdate:()=>threat.setTexture(texture(this,'goblin_warrior',goblinLook,'down','walk',Math.floor(this.time.now/140)%4)),onComplete:()=>{threat.destroy();this.hooks.encounter();}});
 }
 private float(x:number,y:number,text:string,color='#fff4d2',size=15){const t=this.add.text(x,y,text,{fontFamily:'system-ui',fontSize:size+'px',fontStyle:'bold',color,stroke:'#14100c',strokeThickness:4}).setOrigin(.5).setDepth(12000);this.tweens.add({targets:t,y:y-29,alpha:0,duration:830,ease:'Cubic.easeOut',onComplete:()=>t.destroy()});}
 private burst(x:number,y:number,color:number,n=10,speed=90,size=2.6){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=speed*(.35+Math.random()*.85);this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-36,life:0,max:340+Math.random()*320,color,size:size*(.6+Math.random()*.8),grav:150});}}
 private constrain(p:Point){const m=MAPS[this.s.zone];p.x=Phaser.Math.Clamp(p.x,34,m.width-34);p.y=Phaser.Math.Clamp(p.y,this.s.zone==='forest'?70:155,m.height-24);
 // Furniture collision in safe hubs. Allow approaching from any side.
 if(this.s.zone==='room'){this.block(p,34,110,145,243);this.block(p,234,110,354,194);}if(this.s.zone==='guild'){this.block(p,117,113,323,199);this.block(p,326,114,415,221);}if(this.s.zone==='market'){this.block(p,62,171,327,240);}
 }
 private block(p:Point,x1:number,y1:number,x2:number,y2:number){if(p.x>x1&&p.x<x2&&p.y>y1&&p.y<y2){const dd=[p.x-x1,x2-p.x,p.y-y1,y2-p.y];const min=dd.indexOf(Math.min(...dd));if(min===0)p.x=x1;else if(min===1)p.x=x2;else if(min===2)p.y=y1;else p.y=y2;}}
 private hit(){const p=this.s.position;const step=this.combo;
 // Golpe bem colocado quebra a pedra no ar.
 this.rocks=this.rocks.filter(r=>{if(!withinArc(p,{x:r.x,y:r.y},this.attackDir,92,1.3))return true;this.burst(r.x,r.y-30,0xb8aa94,12,120);this.float(r.x,r.y-54,'QUEBROU!','#ffd23f',14);sound.blocked();return false;});
 const targets=this.mobs.filter(m=>withinArc(p,m.pos,this.attackDir,90,1.11));if(!targets.length)return;
 const counter=this.sim<this.counterUntil;this.counterUntil=0;const heavy=counter||step>=2;
 const damage=Math.max(1,Math.round(weaponDamage(this.s)*(counter?COUNTER_MULT:comboMultiplier(step))));wear(this.s);let levels=0;let anyBlocked=false;
 for(const m of targets){const boss=m.type==='goblin_warrior',winding=m.state==='windup';
 const blocked=boss&&!counter&&m.state!=='recover'&&withinArc(m.pos,p,dirVec[m.direction],100,1.2);anyBlocked=anyBlocked||blocked;
 const dealt=shieldDamage(damage,blocked);m.hp=Math.max(0,m.hp-dealt);m.hurt=this.sim+(winding&&!counter?70:180);
 const v=toward(p,m.pos);const kb=(boss?(heavy?10:3):comboKnockback(counter?2:step))*(winding&&!counter?.15:1);m.pos.x+=v.x*kb;m.pos.y+=v.y*kb;this.constrain(m.pos);
 // Um inimigo que já armou o golpe não é interrompido, só por contra-ataque.
 if(!boss&&(counter||(step>=2&&!winding))){m.state='stun';m.until=this.sim+(counter?620:300);}
 else if(boss&&counter&&winding){m.state='recover';m.until=this.sim+900;}
 this.burst(m.pos.x,m.pos.y-42,blocked?0x9fd0ff:heavy?0xffd27a:0xffe9b8,heavy?18:11,heavy?150:105);
 this.float(m.pos.x,m.pos.y-62,blocked?'ESCUDO −'+dealt:'−'+dealt,blocked?'#a9d5ff':heavy?'#ffd27a':'#ffe4a5',counter?24:step>=2?20:15);
 this.s.portal!.enemies[m.id]={hp:m.hp,x:m.pos.x,y:m.pos.y};
 if(m.hp<=0){levels+=kill(this.s,m.id,m.type);sound.kill();this.burst(m.pos.x,m.pos.y-40,0xb79aff,26,130,3.2);this.burst(m.pos.x,m.pos.y-40,0x9fe8c9,12,80,2.4);this.float(m.pos.x,m.pos.y-98,'+'+enemy(m.type).xp+' XP','#a8e4f0',16);this.float(m.pos.x,m.pos.y-26,'+ '+(item(enemy(m.type).loot)?.name||'saque'),'#ffe9b8',13);m.bar.destroy();this.tweens.add({targets:m.sprite,alpha:0,scaleX:m.sprite.scaleX*.6,scaleY:m.sprite.scaleY*.6,y:m.pos.y-16,duration:300,onComplete:()=>m.sprite.destroy()});}}
 this.mobs=this.mobs.filter(m=>m.hp>0);
 if(anyBlocked)sound.blocked();else sound.hit(counter?3:step);
 if(counter)this.float(p.x,p.y-108,'CONTRA-ATAQUE!','#ffd23f',17);else if(step>=2)this.float(p.x,p.y-108,'FINALIZADOR!','#ffd27a',15);
 vibrate(heavy?35:16);
 this.hitstop=counter?125:step>=2?95:52;this.cameras.main.shake(heavy?130:80,counter?.009:step>=2?.006:.0035);this.hooks.change();if(levels)this.hooks.level();
 }
 private perfect(){this.counterUntil=this.sim+COUNTER_WINDOW;this.slowUntil=this.sim+190;this.combo=0;this.s.attributes.stamina=Math.min(100,this.s.attributes.stamina+25);const p=this.s.position;this.float(p.x,p.y-100,'PERFEITO!','#ffd23f',20);this.burst(p.x,p.y-40,0xffd23f,16,130);sound.perfect();vibrate(25);this.hooks.change();}
 // Resolve um golpe inimigo: acerto, esquiva comum ou esquiva perfeita. Devolve true se o jogador caiu.
 private struck(origin:Point,range:number,damage:number){const p=this.s.position,dodging=this.sim<this.dodgeUntil;
 if(isPerfectDodge(this.sim,this.dodgeStart,this.dodgeFrom,origin,range)&&evadeHit(p,origin,range,dodging)){this.perfect();return false;}
 if(evadeHit(p,origin,range,dodging||this.sim<this.hurtUntil))return false;
 if(dealDamage(this.s,damage)){this.hooks.defeat();return true;}
 this.hurtUntil=this.sim+480;this.attackResolve=0;this.attackBuffer=-1;this.combo=0;this.attackedAt=-9999;this.counterUntil=0;
 const v=toward(origin,p);p.x+=v.x*24;p.y+=v.y*24;this.constrain(p);this.float(p.x,p.y-80,'−'+damage,'#ff867b',18);this.burst(p.x,p.y-44,0xff8a7a,12,110);sound.hurt();vibrate(70);document.getElementById('hurt')?.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-out'});this.cameras.main.shake(170,.009);this.hooks.change();return false;
 }
 private rockTick(dt:number){const p=this.s.position;for(const r of [...this.rocks]){r.x+=r.vx*dt;r.y+=r.vy*dt;r.life-=dt;if(r.life<=0){this.rocks=this.rocks.filter(o=>o!==r);this.burst(r.x,r.y-18,0xb8aa94,6,60);continue;}
 if(distance(p,r)<24){this.rocks=this.rocks.filter(o=>o!==r);if(this.sim-this.dodgeStart<300)this.perfect();else if(this.struck({x:r.x,y:r.y},40,9))return;continue;}
 this.fx.fillStyle(0x14100c,.28).fillEllipse(r.x,r.y,16,6);this.fx.fillStyle(0x9b8f7c,1).fillCircle(r.x,r.y-30,7);this.fx.lineStyle(2,0x211c16,1).strokeCircle(r.x,r.y-30,7);}}
 private mobTick(m:Mob,dt:number){const e=enemy(m.type),p=this.s.position,d=distance(p,m.pos),boss=m.type==='goblin_warrior';let moving=false;let pose:Pose='idle';
 const thrower=!boss&&m.style==='thrower',wary=!boss&&m.style==='wary',windup=thrower?760:e.windup;
 const walk=(v:Point,speed:number)=>{m.pos.x+=v.x*speed*dt;m.pos.y+=v.y*speed*dt;moving=true;};
 // Cauteloso salta para trás ao ver a espada vindo, mas só de vez em quando.
 if(wary&&(m.state==='idle'||m.state==='chase')&&d<105&&this.sim-this.attacked<60&&this.sim>m.hopAt){m.state='retreat';m.until=this.sim+320;m.hopAt=this.sim+2300;}
 if(m.state==='windup'){m.direction=getDir(m.telegraph.x-m.pos.x,m.telegraph.y-m.pos.y);
 // Bote curto na direção travada: andar para o lado ou esquivar evita.
 if(!thrower&&!boss&&m.until-this.sim<150&&distance(m.pos,m.telegraph)>30)walk(toward(m.pos,m.telegraph),170);
 if(this.sim>=m.until){if(thrower){const v=toward(m.pos,m.telegraph);this.rocks.push({x:m.pos.x+v.x*22,y:m.pos.y+v.y*22,vx:v.x*250,vy:v.y*250,life:1.25});sound.swing(0);}else if(this.struck(m.pos,e.range+6,e.damage))return;
 this.nextStrike=this.sim+(boss?0:320);m.state='recover';m.until=this.sim+(boss?1250:thrower?1150:820);pose='attack';}}
 else if(m.state==='retreat'){if(this.sim>=m.until)m.state='idle';else{const v=toward(p,m.pos);walk(v,wary?165:e.speed);m.direction=getDir(-v.x,-v.y);}}
 else if(m.state==='recover'||m.state==='stun'){if(this.sim>=m.until){if(wary&&m.state==='recover'){m.state='retreat';m.until=this.sim+480;}else m.state='idle';}else if(m.state==='recover'&&m.until-this.sim>(boss?900:560))pose='attack';}
 else if(d<(boss?245:thrower?235:150)&&distance(m.pos,m.home)<(boss?410:240)&&this.sim>this.encounterCooldown){
 if(!m.aggro){m.aggro=true;this.float(m.pos.x,m.pos.y-92,'!','#ffd27a',20);sound.aggro();}
 // Só um goblin arma o golpe por vez: dupla pressiona, mas nunca é injusta.
 const turn=boss||(this.sim>this.nextStrike&&!this.mobs.some(o=>o!==m&&o.state==='windup'));
 const v=toward(m.pos,p);m.direction=getDir(v.x,v.y);
 const strike=()=>{m.state='windup';if(boss)sound.warn();m.until=this.sim+windup;m.telegraph={...p};};
 if(thrower){if(d<105&&distance(m.pos,m.home)<200)walk({x:-v.x,y:-v.y},86);else if(turn)strike();}
 else if(d<=e.range+2){if(turn)strike();else walk({x:-v.y*.9-v.x*.5,y:v.x*.9-v.y*.5},52);}
 else if(turn||d>95){walk(v,e.speed*(wary?.92:1));m.state='chase';}
 else walk({x:-v.y,y:v.x},46);
 }else if(distance(m.pos,m.home)>12){m.aggro=false;const v=toward(m.pos,m.home);walk(v,e.speed*.7);m.direction=getDir(v.x,v.y);m.state='idle';}
 if(m.hurt>this.sim)pose='hurt';else if(moving)pose='walk';else if(m.state==='windup')pose='attack';
 for(const other of this.mobs){if(other!==m&&distance(other.pos,m.pos)<44){const v=distance(other.pos,m.pos)<.5?{x:1,y:0}:toward(other.pos,m.pos);m.pos.x+=v.x*1.6;m.pos.y+=v.y*1.6;}}
 this.constrain(m.pos);m.sprite.setPosition(m.pos.x,m.pos.y).setDepth(m.pos.y).setTexture(texture(this,mobKey(m.type,m.style),goblinLook,m.direction,pose,Math.floor(this.sim/130)%4,boss?'warrior':'goblin',true,m.style));
 m.bar.clear();if(d<235||m.hp<m.maxHp){const x=m.pos.x,y=m.pos.y-(boss?110:78);m.bar.fillStyle(0x152534,.9).fillRoundedRect(x-21,y,42,6,3);m.bar.fillStyle(boss?0x6c98e2:0xe69574).fillRoundedRect(x-20,y+1,40*Math.max(0,m.hp)/m.maxHp,4,2);}
 if(m.state==='windup'){const progress=1-Math.max(0,m.until-this.sim)/windup;if(thrower){const v=toward(m.pos,m.telegraph);m.bar.lineStyle(3+progress*4,0xff7a5c,.2+progress*.5).lineBetween(m.pos.x+v.x*24,m.pos.y-14+v.y*24,m.pos.x+v.x*(24+progress*190),m.pos.y-14+v.y*(24+progress*190));}else{m.bar.fillStyle(0xe55f50,.12+progress*.2).fillCircle(m.pos.x,m.pos.y,e.range+8);m.bar.lineStyle(2,boss?0xffbe68:0xe99979,.85).strokeCircle(m.pos.x,m.pos.y,e.range+8);m.bar.lineStyle(3,0xffd992,.95).beginPath().arc(m.pos.x,m.pos.y,e.range+8,-Math.PI/2,-Math.PI/2+Math.PI*2*progress,false).strokePath();}}
 if(boss&&m.state==='recover'&&m.until-this.sim>150&&this.sim>this.encounterCooldown){m.bar.fillStyle(0xffd23f,.9).fillTriangle(m.pos.x-7,m.pos.y-126,m.pos.x+7,m.pos.y-126,m.pos.x,m.pos.y-116);}
 if(this.s.portal)this.s.portal.enemies[m.id]={hp:m.hp,x:m.pos.x,y:m.pos.y};
 }
 nearest(){return this.anchors.filter(a=>distance(a,this.s.position)<=80).sort((a,b)=>distance(a,this.s.position)-distance(b,this.s.position))[0];}
 update(_time:number,delta:number){
 if(!this.controls||!this.player||this.paused)return;
 const dt=Math.min(delta,40)/1000*(this.sim<this.slowUntil?.35:1);if(this.hitstop>0){this.hitstop-=delta;return;}this.sim+=dt*1000;const p=this.s.position,i=this.controls.read();const forest=this.s.zone==='forest';let moving=Math.hypot(i.x,i.y)>.12;
 if(moving){this.moveDir={x:i.x,y:i.y};if(this.sim>=this.dodgeUntil&&this.sim-this.attacked>240)this.direction=getDir(i.x,i.y);}
 if(i.dodge&&this.sim>=this.dodgeUntil&&this.sim-this.attacked>200){if(!forest||dodgeCost(this.s)){this.dodgeUntil=this.sim+255;this.dodgeStart=this.sim;this.dodgeFrom={...p};this.attackBuffer=-1;this.lastSpend=this.sim;sound.dodge();this.combo=0;this.dodgeDir=moving?{x:i.x,y:i.y}:{...dirVec[this.direction]};this.hooks.change();}else this.warn('Sem stamina para esquivar.');}
 if(i.attack)this.attackBuffer=this.sim+230;
 if(this.attackBuffer>=this.sim&&this.sim-this.attacked>340&&this.sim>=this.dodgeUntil&&this.hurtUntil-this.sim<220){this.attackBuffer=-1;
 if(!forest||attackCost(this.s)){this.combo=this.sim-this.attackedAt<1000?(this.combo+1)%3:0;this.attacked=this.sim;this.attackedAt=this.sim;this.lastSpend=this.sim;sound.swing(this.combo);this.attackDir=moving?{x:i.x,y:i.y}:{...dirVec[this.direction]};
 // soft targeting only within the forward semicircle, not through enemies behind
 if(forest){const target=this.mobs.filter(m=>distance(m.pos,p)<118&&(!moving||withinArc(p,m.pos,this.attackDir,110,1.55))).sort((a,b)=>distance(p,a.pos)-distance(p,b.pos))[0];if(target)this.attackDir=toward(p,target.pos);}
 this.direction=getDir(this.attackDir.x,this.attackDir.y);this.attackResolve=this.sim+90;this.lungeUntil=this.sim+130;this.hooks.change();}else this.warn(this.s.attributes.durability===0?'Espada quebrada. Volte ao mercado.':'Sem stamina. Recue um instante.');}
 if(this.attackResolve&&this.sim>=this.attackResolve){this.attackResolve=0;if(forest)this.hit();}
 if(this.paused)return;
 if(this.sim<this.dodgeUntil){p.x+=this.dodgeDir.x*340*dt;p.y+=this.dodgeDir.y*340*dt;this.particles.push({x:p.x,y:p.y-26,vx:-this.dodgeDir.x*26,vy:8,life:0,max:260,color:0x9fc6e8,size:9,grav:0});}
 else if(this.sim<this.lungeUntil){p.x+=this.attackDir.x*215*dt;p.y+=this.attackDir.y*215*dt;}
 else if(moving){const speed=this.sim-this.attacked<240?70:156;p.x+=i.x*speed*dt;p.y+=i.y*speed*dt;}
 this.constrain(p);
 if(forest&&this.sim>=this.dodgeUntil){for(const m of this.mobs){const d=distance(p,m.pos),min=m.type==='goblin_warrior'?48:40;if(d<min){const v=d<.01?dirVec[this.direction]:toward(m.pos,p);p.x=m.pos.x+v.x*min;p.y=m.pos.y+v.y*min;}}this.constrain(p);}
 if(forest&&this.sim-this.lastSpend>500)regenerate(this.s,dt);
 let pose:Pose=this.sim<this.hurtUntil?'hurt':this.sim<this.dodgeUntil?'dodge':this.sim-this.attacked<280?'attack':moving?'walk':'idle';
 this.player.setPosition(p.x,p.y).setDepth(p.y).setTexture(texture(this,'player-'+this.s.weapon+'-'+JSON.stringify(this.s.appearance),this.s.appearance,this.direction,pose,Math.floor(this.sim/125)%4,'human',true,this.s.weapon));if(pose==='dodge')this.player.setAlpha(.72);else this.player.setAlpha(1);
 this.fx.clear();
 for(const mo of this.motes){mo.x+=mo.vx*dt+Math.sin(this.sim/700+mo.y)*.12;mo.y+=mo.vy*dt;if(mo.y<20){mo.y=MAPS.forest.height-20;mo.x=Math.random()*MAPS.forest.width;}if(mo.x<10)mo.x=MAPS.forest.width-10;if(mo.x>MAPS.forest.width-10)mo.x=10;this.fx.fillStyle(mo.color,.34+.26*Math.sin(this.sim/420+mo.x)).fillCircle(mo.x,mo.y,mo.size);}
 if(this.sim-this.attacked<210){const a=Math.atan2(this.attackDir.y,this.attackDir.x),prog=(this.sim-this.attacked)/210,r=58+prog*26,fin=this.combo>=2;this.fx.fillStyle(fin?0xffd27a:0xbfe6f2,(fin?.34:.26)*(1-prog)).slice(p.x,p.y-30,r,a-1.12,a+1.12,false).fillPath();this.fx.lineStyle(fin?5:3.5,fin?0xffe9b8:0xeaf7ff,.95*(1-prog)).beginPath().arc(p.x,p.y-30,r,a-1.1,a+1.1,false).strokePath();}
 this.particles=this.particles.filter(pt=>{pt.life+=dt*1000;if(pt.life>=pt.max)return false;pt.vy+=pt.grav*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;this.fx.fillStyle(pt.color,.85*(1-pt.life/pt.max)).fillCircle(pt.x,pt.y,pt.size*(1-pt.life/pt.max*.55));return true;});
 // câmera olha um pouco à frente do movimento
 if(forest){const tx=moving?i.x*34:0,ty=moving?i.y*34:0;this.camOff.x+=(tx-this.camOff.x)*Math.min(1,dt*4);this.camOff.y+=(ty-this.camOff.y)*Math.min(1,dt*4);this.cameras.main.setFollowOffset(-this.camOff.x,-this.camOff.y);}
 for(const m of [...this.mobs]){this.mobTick(m,dt);if(this.paused||this.s.zone!=='forest')return;}
 if(forest){this.rockTick(dt);if(this.paused||this.s.zone!=='forest')return;}
 if(this.sim<this.counterUntil){const left=(this.counterUntil-this.sim)/COUNTER_WINDOW;this.fx.lineStyle(4,0xffd23f,.9).beginPath().arc(p.x,p.y-38,50,-Math.PI/2,-Math.PI/2+Math.PI*2*left,false).strokePath();}
 this.portals.forEach(g=>g.draw(this.sim));for(const n of this.npcs)n.sprite.setTexture(texture(this,n.key,n.look,'down','idle',Math.floor(this.sim/250)%4,'human',n.key==='noah'));
 this.nodes.forEach(n=>{n.setAlpha(.85+.15*Math.sin(this.sim/255));});
 if(forest&&this.s.portal&&!this.s.portal.encounter&&!this.pendingEncounter&&distance(p,MAPS.forest.encounter)<145){this.pendingEncounter=true;this.revealEncounter();return;}
 const near=this.nearest();this.mark.clear();if(near){this.mark.lineStyle(2,0xc2e8f2,.8).strokeEllipse(near.x,near.y,46+Math.sin(this.sim/200)*5,18);}
 this.drawObjectiveArrow(forest);
 const hint=near?'◇ '+(near.kind==='node'?'Coletar: ':'')+near.label:forest?'Explore a trilha · retorne pelo portal':this.s.zone==='room'?'Cama, aluguel ou saída para a guilda':this.s.zone==='guild'?'Fale com Maya para receber um contrato':'Negocie no balcão ou volte ao quarto';
 if(hint!==this.lastHint){document.getElementById('hint')!.textContent=hint;this.lastHint=hint;}
 if(i.interact){if(near){if(near.kind==='node'){const lv=this.s.attributes.level;if(collect(this.s,near.id,near.type!)){sound.pickup();vibrate(20);this.burst(near.x,near.y-24,near.type==='raw_crystal'?0x9fd8f2:0xa8e6a1,16,95);this.float(near.x,near.y-58,'+ '+(item(near.type!)?.name||'item'),'#c9f2c0',14);this.nodes.get(near.id)?.destroy();this.nodes.delete(near.id);this.anchors=this.anchors.filter(a=>a.id!==near.id);this.hooks.change();this.hooks.loot(near.type!);if(this.s.attributes.level>lv)this.hooks.level();}}else this.hooks.interact(near);}else this.warn('Aproxime-se de um ponto marcado.');}
 if(this.sim-this.syncAt>250){this.syncAt=this.sim;this.hooks.change();}
 }
 private objectiveTarget():Point|null{const {contract,count}=contractProgress(this.s);if(!contract)return null;const p=this.s.position;
 if(count>=contract.count)return {x:345,y:927};
 const cands:Point[]=contract.target==='goblin'?this.mobs.filter(m=>m.type==='goblin').map(m=>m.pos):this.anchors.filter(a=>a.kind==='node'&&a.type===contract.target);
 return cands.sort((a,b)=>distance(p,a)-distance(p,b))[0]||{x:345,y:927};}
 private drawObjectiveArrow(forest:boolean){const label=this.arrowLabel;if(!label)return;const target=forest?this.objectiveTarget():null;const p=this.s.position;
 if(!target||distance(p,target)<155){label.setVisible(false);return;}
 const v=toward(p,target),d=distance(p,target),bob=Math.sin(this.sim/240)*4,ax=p.x+v.x*(64+bob),ay=p.y-34+v.y*(64+bob),a=Math.atan2(v.y,v.x);
 this.mark.fillStyle(0x8a65ff,.92).fillTriangle(ax+Math.cos(a)*13,ay+Math.sin(a)*13,ax+Math.cos(a+2.5)*9,ay+Math.sin(a+2.5)*9,ax+Math.cos(a-2.5)*9,ay+Math.sin(a-2.5)*9);
 this.mark.lineStyle(2,0xe6d9ff,.9).strokeTriangle(ax+Math.cos(a)*13,ay+Math.sin(a)*13,ax+Math.cos(a+2.5)*9,ay+Math.sin(a+2.5)*9,ax+Math.cos(a-2.5)*9,ay+Math.sin(a-2.5)*9);
 label.setPosition(ax,ay-20).setText(Math.round(d/10)+'m').setVisible(true);}
 warn(s:string){if(this.sim-this.toastAt>850||this.toastAt===0){this.toastAt=this.sim;sound.warn();this.hooks.toast(s);}}
}
