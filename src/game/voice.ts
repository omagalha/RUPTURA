import {sound} from './sound';
// Narração da série no jogo. Tempos (s) medidos nas pausas de cada MP3.
// *palavra* vira destaque amarelo, como nas legendas dos episódios.
export type Line='abertura'|'portal'|'noah'|'derrota';
const CAPTIONS:Record<Line,[number,string][]>={
 abertura:[[0,'*Cento e oitenta reais* no bolso.'],[2.1,'*Aluguel* atrasado.'],[3.8,'E uma espada que *nem é sua*.']],
 portal:[[0,'*Rank F.*'],[1.15,'O mais fraco de todos.'],[3.2,'Ainda assim, tem gente que *não volta*.']],
 noah:[[0,'*Corre!*'],[.95,'Ele tá vindo!']],
 derrota:[[0,'Você *sobreviveu*.'],[1.75,'O saque,'],[2.8,'*nem tanto*.']],
};
class Voice{
 private token=0;private timers:number[]=[];
 preload(){for(const l of Object.keys(CAPTIONS) as Line[])void sound.loadVoice(l);}
 stop(){this.token++;this.timers.forEach(t=>window.clearTimeout(t));this.timers=[];sound.stopVoice();this.caption('');}
 // Sem som ligado, ou se o arquivo falhar, o jogo segue normalmente em silêncio.
 async say(line:Line){this.stop();const mine=this.token;if(!sound.enabled)return;
 const length=await sound.playVoice(line,()=>mine===this.token);if(!length||mine!==this.token)return;
 for(const [at,text] of CAPTIONS[line])this.timers.push(window.setTimeout(()=>this.caption(text),at*1000));
 this.timers.push(window.setTimeout(()=>this.caption(''),length*1000+350));}
 private caption(text:string){const el=document.getElementById('caption');if(!el)return;el.replaceChildren();text.split('*').forEach((part,i)=>{if(!part)return;const s=document.createElement(i%2?'b':'span');s.textContent=part;el.append(s);});el.classList.toggle('visible',!!text);}
}
export const voice=new Voice();
sound.onMute=()=>voice.stop();
window.addEventListener('pointerdown',()=>voice.preload(),{once:true,passive:true});
