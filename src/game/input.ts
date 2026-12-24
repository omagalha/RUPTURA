import Phaser from 'phaser';
export class Controls {
 x=0;y=0; attack=false; dodge=false; interact=false; held=false; enabled=true;
 private pad:HTMLElement;private knob:HTMLElement;private pointer:number|null=null;
 constructor(private keys:Record<string,Phaser.Input.Keyboard.Key>){
 this.pad=document.querySelector('#joystick')!;this.knob=document.querySelector('#knob')!;
 this.pad.addEventListener('pointerdown',e=>{if(!this.enabled)return;this.pointer=e.pointerId;this.pad.setPointerCapture(e.pointerId);this.move(e);});
 this.pad.addEventListener('pointermove',e=>{if(e.pointerId===this.pointer)this.move(e);});
 const end=(e:PointerEvent)=>{if(e.pointerId===this.pointer)this.resetMove();};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>this.pad.addEventListener(ev,end as EventListener));
 for(const [id,key] of [['attack','attack'],['dodge','dodge'],['interact','interact']] as const){const b=document.getElementById(id)!;b.addEventListener('pointerdown',e=>{e.preventDefault();if(!this.enabled)return;this[key]=true;if(key==='attack'){this.held=true;b.setPointerCapture(e.pointerId);}});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{if(key==='attack')this.held=false;});}
 window.addEventListener('blur',()=>this.clear());
 }
 private move(e:PointerEvent){const r=this.pad.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.31),y=(e.clientY-r.top-r.height/2)/(r.height*.31);const n=Math.max(1,Math.hypot(x,y));this.x=x/n;this.y=y/n;this.knob.style.transform='translate('+this.x*30+'px,'+this.y*30+'px)';}
 resetMove(){this.pointer=null;this.x=this.y=0;this.knob.style.transform='translate(0,0)';}
 clear(){this.resetMove();this.attack=this.dodge=this.interact=this.held=false;}
 read(){if(!this.enabled)return {x:0,y:0,attack:false,dodge:false,interact:false};let x=this.x+Number(this.keys.D.isDown||this.keys.RIGHT.isDown)-Number(this.keys.A.isDown||this.keys.LEFT.isDown);let y=this.y+Number(this.keys.S.isDown||this.keys.DOWN.isDown)-Number(this.keys.W.isDown||this.keys.UP.isDown);const n=Math.max(1,Math.hypot(x,y));const out={x:x/n,y:y/n,attack:this.attack||this.held||this.keys.J.isDown||this.keys.SPACE.isDown,dodge:this.dodge||Phaser.Input.Keyboard.JustDown(this.keys.K)||Phaser.Input.Keyboard.JustDown(this.keys.SHIFT),interact:this.interact||Phaser.Input.Keyboard.JustDown(this.keys.E)};this.attack=this.dodge=this.interact=false;return out;}
}
