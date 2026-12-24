import sys,os,json,time,math,functools,http.server,threading,pathlib
from playwright.sync_api import sync_playwright
ROUND=sys.argv[1] if len(sys.argv)>1 else 'r1'
CHOICE=sys.argv[2] if len(sys.argv)>2 else 'help'
out=pathlib.Path('test-results')/ROUND;out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='dist'));threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as p:
 opts={'args':['--no-sandbox','--disable-dev-shm-usage']}
 if os.getenv('CHROMIUM_PATH'):opts.update(executable_path=os.environ['CHROMIUM_PATH'],args=opts['args']+['--disable-gpu','--single-process','--no-zygote'])
 b=p.chromium.launch(**opts)
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
 errors=[];page.on('pageerror',lambda x:errors.append(str(x)))
 page.goto(url);page.locator('#character-name').wait_for()
 def shot(n):page.screenshot(path=str(out/(n+'.png')))
 def btn(n):page.get_by_role('button',name=n,exact=False).first.tap(timeout=4000);page.wait_for_timeout(150)
 def pos():return tuple(int(page.locator('#game').get_attribute('data-'+i) or 0) for i in ['x','y'])
 def state():return page.evaluate("JSON.parse(localStorage.getItem('ruptura.save.v1'))")
 def log(s):print(s,flush=True)
 def zone(z):page.wait_for_function("z=>document.querySelector('#game').dataset.zone===z",arg=z,timeout=3500);log(('zone',z,pos()))
 cdp=page.context.new_cdp_session(page)
 def touch(typ,pts):cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':pts})
 def move(x,y,tol=33,maxiter=33):
  for k in range(maxiter):
   if page.locator('#overlay').evaluate("(el)=>el.classList.contains('open')"):return False
   a,bp=pos();dx,dy=x-a,y-bp;d=math.hypot(dx,dy)
   if d<=tol:return True
   duration=min(.50,max(.13,(d-tol/2)/148))
   box=page.locator('#joystick').bounding_box();cx=box['x']+box['width']/2;cy=box['y']+box['height']/2
   tx=cx+dx/d*box['width']*.41;ty=cy+dy/d*box['height']*.41
   touch('touchStart',[{'x':cx,'y':cy,'id':1}]);touch('touchMove',[{'x':tx,'y':ty,'id':1}]);page.wait_for_timeout(duration*1000);touch('touchEnd',[]);page.wait_for_timeout(275)
  raise RuntimeError(f'Move stalled: current {pos()} target {(x,y)}')
 def zone_now():return page.locator('#game').get_attribute('data-zone')
 def interact(x,y):
  if not move(x,y):raise RuntimeError('unexpected overlay '+page.locator('#overlay').inner_text())
  btn('Interagir')
 def close_if(n):btn(n)
 try:
  page.locator('#character-name').fill('Thales '+CHOICE);page.get_by_role('button',name='B',exact=True).tap();page.get_by_role('button',name='Tom 3',exact=True).tap();page.get_by_role('button',name='Franja',exact=True).tap();shot('01-criacao');btn('Começar a caçada');btn('Levantar e começar');zone('room');shot('02-quarto')
  interact(290,220);shot('03-aluguel-inicial');btn('Voltar')
  interact(195,520);zone('guild');shot('04-guilda')
  interact(90,340);shot('05-noah');btn('Até logo')
  move(220,335);interact(220,225);shot('06-contratos');btn('Ervas para a guilda');btn('Voltar à guilda')
  move(300,300);interact(365,260);shot('07-cartaz');btn('Deixar o cartaz')
  interact(325,395);btn('Atravessar o portal');zone('forest');shot('08-portal')
  interact(440,817);log(('coleta1',state()['portal']['collected']))
  # Move to common goblin area and strike. Real touch input has no game-state injection.
  move(285,722,36);shot('09-combate')
  for k in range(14):
   btn('Ataque');page.wait_for_timeout(220)
   if 'g1' in state()['portal']['kills']:break
  log(('combate',state()['portal']['kills'],state()['attributes']))
  assert 'g1' in state()['portal']['kills'],'O teste de combate não derrotou o goblin.'
  # move toward second herb; if goblin survives, avoid him
  if page.locator('#overlay').evaluate("(el)=>el.classList.contains('open')"):raise RuntimeError('Unexpected overlay in combat')
  interact(214,570);log(('coleta2',state()['portal']['collected']))
  move(345,350,30)
  page.get_by_role('button',name='Noah!',exact=True).wait_for(timeout=5000);shot('10-guerreiro');btn('Noah!');shot('11-decisao');btn('Ajudar Noah a escapar' if CHOICE=='help' else 'Seguir sozinho');shot('12-escolha');btn('Fugir para o sul');log(('choice',state()['choices']))
  shot('13-fuga')
  # retreat to portal via central path, dodge on the way
  if not move(350,680,33):raise RuntimeError('overlay in retreat: '+page.locator('#overlay').inner_text())
  btn('Esquiva');page.wait_for_timeout(350)
  interact(345,927);shot('14-saida');btn('Sair do portal');shot('15-resultado');btn('Ir ao mercado');zone('market')
  interact(195,254);shot('16-mercado');btn('Vender todo o saque');shot('17-venda')
  btn('Sair do balcão')
  interact(315,350);shot('18-noah-mercado');btn('Até logo')
  # Uma incursão não paga o aluguel: descansa e faz outra, agora com selva sorteada.
  for n in range(2,6):
   interact(305,520);zone('room');interact(290,220);shot('19-aluguel-dia-'+str(state()['day']))
   if page.get_by_role('button',name='Pagar R$ 360').is_enabled():break
   btn('Voltar');interact(95,265);btn('Dormir até amanhã');interact(195,520);zone('guild')
   move(220,335);interact(220,225);btn('Ervas para a guilda');btn('Voltar à guilda');interact(325,395);btn('Atravessar o portal');zone('forest')
   L=state()['portal']['layout'];herbs=sorted([h for h in L['nodes'] if h['type']=='forest_herb' and h['y']>400],key=lambda h:-h['y'])[:2];log(('incursao',n,'inimigos',[(e['style'],e['x'],e['y']) for e in L['enemies']]))
   for h in herbs:
    if zone_now()!='forest':break
    interact(h['x'],h['y'])
   shot('incursao-'+str(n));log(('ervas',state()['portal'] and state()['portal']['collected'],'hp',state()['attributes']['hp']))
   if zone_now()=='forest':interact(345,927);btn('Sair do portal')
   btn('Ir ao mercado');zone('market');interact(195,254);btn('Vender todo o saque');btn('Sair do balcão');log(('saldo',state()['attributes']['cash'],'dia',state()['day']))
  btn('Pagar R$ 360');shot('20-aluguel-quitado');assert state()['rent']['paid']==360,state()
  btn('Continuar jogando');page.reload();page.wait_for_timeout(900);zone('room');shot('21-reaberto');s=state();assert s['rent']['paid']==360 and s['choices']['noah']==CHOICE
  log(('PASS',s['day'],s['attributes'],s['choices'],s['rent'],s['appearance'],errors))
  assert not errors
 except Exception as e:
  log(('FAIL',str(e),pos(),state(),errors));shot('99-falha');raise
 finally:b.close()
