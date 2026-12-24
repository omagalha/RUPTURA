"""Mede o combate na build real: injeta só a posição inicial, joga por teclado.
Uso: npm run build && python tests/e2e_combat.py"""
import http.server,threading,functools,json,pathlib,sys
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
root=pathlib.Path(__file__).parent.parent
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}'
out=root/'test-results'/'combat';out.mkdir(parents=True,exist_ok=True)
HP={'brute':72,'wary':54,'thrower':38}
def save(enemies,x,y,warrior=False):
    en={e['id']:{'hp':HP[e['style']],'x':e['x'],'y':e['y']} for e in enemies}
    if warrior: en['warrior']={'hp':420,'x':345,'y':260}
    return {'version':1,'name':'T','appearance':{'body':0,'skin':1,'hair':0,'hairColor':'#20252f','shirtColor':'#305d85'},'choices':{'noah':'help' if warrior else None},'attributes':{'level':1,'xp':0,'hp':100,'maxHp':100,'stamina':100,'cash':180,'durability':90},'day':2,'rent':{'amount':360,'dueDay':0,'paid':0},'inventory':{},'weapon':'old_sword','zone':'forest','position':{'x':x,'y':y},'contract':'f_limpeza','portal':{'id':1,'kills':[],'collected':[],'loot':{},'progress':{},'enemies':en,'encounter':warrior,'layout':{'nodes':[],'enemies':enemies}},'completed':0,'lastResult':''}
def g(i,style,x,y):return {'id':f'g{i}','type':'goblin','x':x,'y':y,'style':style}
# O jogador-robô reage ao que está na tela via window.__ruptura (somente leitura).
BOT="""(mode)=>{const w=window.__ruptura;const key=(k,d)=>window.dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{keyCode:k,bubbles:true}));
 const tap=k=>{key(k,true);setTimeout(()=>key(k,false),45)};let last=0,held={};const hold=(k,d)=>{if(!!held[k]!==d){held[k]=d;key(k,d)}};
 window.__perf=0;const op=w.perfect.bind(w);w.perfect=()=>{window.__perf++;op()};
 window.__bot=setInterval(()=>{if(w.paused||!w.mobs.length){[87,65,83,68].forEach(k=>hold(k,false));return}
  const p=w.s.position,now=performance.now(),m=[...w.mobs].sort((a,b)=>Math.hypot(a.pos.x-p.x,a.pos.y-p.y)-Math.hypot(b.pos.x-p.x,b.pos.y-p.y))[0];const d=Math.hypot(m.pos.x-p.x,m.pos.y-p.y);
  if(mode==='mash'){if(now-last>120){last=now;tap(74)}return}
  const boss=m.type==='goblin_warrior';
  const danger=w.mobs.some(o=>o.style!=='thrower'&&o.state==='windup'&&o.until-w.sim<200&&Math.hypot(o.pos.x-p.x,o.pos.y-p.y)<76)||w.rocks.some(r=>Math.hypot(r.x-p.x,r.y-p.y)<62);
  if(danger&&now-last>90&&w.sim>w.dodgeUntil){last=now;const s=(m.id.charCodeAt(1)%2)?65:68;hold(s,true);tap(75);setTimeout(()=>hold(s,false),150);return}
  const open=w.sim<w.counterUntil||['recover','stun'].includes(m.state)||m.style==='thrower'||(!boss&&m.state!=='windup');
  const go=d>66&&(open||!boss||d>100);hold(68,go&&m.pos.x-p.x>14);hold(65,go&&m.pos.x-p.x<-14);hold(83,go&&m.pos.y-p.y>14);hold(87,go&&m.pos.y-p.y<-14);
  if(open&&d<86&&w.s.attributes.stamina>40&&now-last>130){last=now;tap(74)}
 },16)}"""
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-sandbox'])
    def run(label,s,mode,secs,shot=False):
        if sys.argv[1:] and sys.argv[1] not in label:return
        c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block');page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL+'?qa');page.evaluate("s=>localStorage.setItem('ruptura.save.v1',s)",json.dumps(s));page.reload();page.wait_for_function("window.__ruptura&&window.__ruptura.player");page.wait_for_timeout(200)
        if mode=='hold':page.keyboard.down('j')
        else:page.evaluate(BOT,mode)
        r=None
        for i in range(int(secs*5)):
            page.wait_for_timeout(200)
            if shot and i in (4,8,12,18):page.screenshot(path=str(out/f'{label.replace(" ","-")}-{i}.png'))
            r=page.evaluate("()=>{const w=window.__ruptura;return {zone:w.s.zone,hp:w.s.attributes.hp,left:w.mobs.map(m=>m.id+':'+m.hp),perf:window.__perf||0,t:Math.round(w.sim/100)/10}}")
            if r['zone']!='forest' or not r['left']:break
        dead=r['zone']!='forest';print(f"{label:28} {mode:5} {'DERROTA' if dead else 'venceu' if not r['left'] else 'não terminou'} | HP {0 if dead else r['hp']} | perfeitas {r['perf']} | {r['t']}s | {r['left']} {errors or ''}",flush=True);c.close()
    one=lambda st:[g(1,st,345,600)]
    for st in HP:
        for mode in ('hold','mash','skill'):run('1 '+st,save(one(st),345,690),mode,14,mode=='skill')
    duo=[g(1,'brute',300,590),g(2,'wary',400,590)];mix=[g(1,'brute',300,590),g(2,'thrower',420,560)]
    for mode in ('mash','skill'):run('dupla',save(duo,345,690),mode,22,mode=='skill');run('bruto + pedra',save(mix,345,690),mode,22,mode=='skill')
    for mode in ('mash','skill'):run('guerreiro',save([],345,400,True),mode,70,mode=='skill')
    b.close()
