import Phaser from 'phaser';
import {DEFAULT_LOOK,Direction,Pose} from '../core/types';
import {texture} from './art';
import {Controls} from './input';
export class World extends Phaser.Scene {
 player!:Phaser.GameObjects.Sprite; controls!:Controls; direction:Direction='down'; look=DEFAULT_LOOK; pos={x:195,y:250};
 constructor(){super('world');}
 create(){
 const g=this.add.graphics();g.fillStyle(0x34444c).fillRect(0,0,390,570);
 for(let y=0;y<570;y+=40)for(let x=0;x<390;x+=40){g.fillStyle((x/40+y/40)%2?0x3c4d53:0x405058).fillRect(x+1,y+1,38,38);}
 g.fillStyle(0x253444).fillRect(0,0,390,100).fillRect(0,0,24,570).fillRect(366,0,24,570);
 g.fillStyle(0x8d7157).fillRoundedRect(37,113,96,134,7);g.fillStyle(0x768daa).fillRoundedRect(44,130,82,110,6);g.fillStyle(0xb9c4c6).fillRoundedRect(52,136,66,29,5);
 g.fillStyle(0x725e48).fillRect(242,112,107,45);g.fillStyle(0x243c50).fillRect(258,118,45,24);
 this.add.text(195,76,'QUARTO • DIA 1',{fontSize:'17px',fontStyle:'bold',color:'#e5e2cf'}).setOrigin(.5);
 this.player=this.add.sprite(this.pos.x,this.pos.y,texture(this,'player',this.look,this.direction,'idle',0)).setOrigin(.5,.91).setScale(.83).setDepth(100);
 this.cameras.main.setBounds(0,0,390,570);this.cameras.main.startFollow(this.player,true,.12,.12);
 this.controls=new Controls(this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,J,SPACE,K,SHIFT,E') as Record<string,Phaser.Input.Keyboard.Key>);
 }
 update(time:number,dt:number){if(!this.controls)return;const i=this.controls.read(),moving=Math.hypot(i.x,i.y)>.1;let pose:Pose=moving?'walk':'idle';if(moving){this.direction=Math.abs(i.x)>Math.abs(i.y)?(i.x>0?'right':'left'):(i.y>0?'down':'up');this.pos.x=Phaser.Math.Clamp(this.pos.x+i.x*140*dt/1000,40,350);this.pos.y=Phaser.Math.Clamp(this.pos.y+i.y*140*dt/1000,150,545);}if(i.attack)pose='attack';if(i.dodge)pose='dodge';this.player.setPosition(this.pos.x,this.pos.y).setTexture(texture(this,'player',this.look,this.direction,pose,Math.floor(time/130)%4));if(i.interact)document.querySelector('#hint')!.textContent='Você está no seu quarto.';}
}
