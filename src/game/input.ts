import Phaser from 'phaser';
export class Controls {
 x=0;y=0; attack=false; dodge=false; interact=false; enabled=true;
 private prevAttack=false;private prevDodge=false;private prevInteract=false;
 private pad:HTMLElement;private knob:HTMLElement;private pointer:number|null=null;
 constructor(private keys:Record<string,Phaser.Input.Keyboard.Key>){
 this.pad=document.querySelector('#joystick')!;this.knob=document.querySelector('#knob')!;
 this.pad.addEventListener('pointerdown',e=>{if(!this.enabled)return;this.pointer=e.pointerId;this.pad.setPointerCapture(e.pointerId);this.move(e);});
 this.pad.addEventListener('pointermove',e=>{if(e.pointerId===this.pointer)this.move(e);});
 const end=(e:PointerEvent)=>{if(e.pointerId===this.pointer)this.resetMove();};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>this.pad.addEventListener(ev,end as EventListener));
 for(const [id,key] of [['attack','attack'],['dodge','dodge'],['interact','interact']] as const){const b=document.getElementById(id)!;b.addEventListener('pointerdown',e=>{e.preventDefault();if(!this.enabled)return;b.classList.add('pressed');this[key]=true;if(key==='attack')b.setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{b.classList.remove('pressed');});}
 window.addEventListener('blur',()=>this.clear());
 }
 private move(e:PointerEvent){const r=this.pad.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.31),y=(e.clientY-r.top-r.height/2)/(r.height*.31);const n=Math.max(1,Math.hypot(x,y));this.x=x/n;this.y=y/n;this.knob.style.transform='translate('+this.x*30+'px,'+this.y*30+'px)';}
 resetMove(){this.pointer=null;this.x=this.y=0;this.knob.style.transform='translate(0,0)';}
 clear(){this.resetMove();this.attack=this.dodge=this.interact=false;}
 read(){if(!this.enabled)return {x:0,y:0,attack:false,dodge:false,interact:false};let x=this.x+Number(this.keys.D.isDown||this.keys.RIGHT.isDown)-Number(this.keys.A.isDown||this.keys.LEFT.isDown);let y=this.y+Number(this.keys.S.isDown||this.keys.DOWN.isDown)-Number(this.keys.W.isDown||this.keys.UP.isDown);const n=Math.max(1,Math.hypot(x,y));const attackKey=this.keys.J.isDown||this.keys.SPACE.isDown,dodgeKey=this.keys.K.isDown||this.keys.SHIFT.isDown,interactKey=this.keys.E.isDown;
 // Cada golpe exige um toque: segurar não repete.
 // Borda própria em vez de JustDown: toque rápido de tecla entre frames não se perde.
 const out={x:x/n,y:y/n,attack:this.attack||(attackKey&&!this.prevAttack),dodge:this.dodge||(dodgeKey&&!this.prevDodge),interact:this.interact||(interactKey&&!this.prevInteract)};
 this.prevAttack=attackKey;this.prevDodge=dodgeKey;this.prevInteract=interactKey;this.attack=this.dodge=this.interact=false;return out;}
}
