import sys,os,json,time,math,functools,http.server,threading,pathlib
from playwright.sync_api import sync_playwright
ROUND=sys.argv[1] if len(sys.argv)>1 else 'resgate'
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
 def interact(x,y):
  if not move(x,y):raise RuntimeError('unexpected overlay '+page.locator('#overlay').inner_text())
  btn('Interagir')
 def close_if(n):btn(n)
 try:
  page.locator('#character-name').fill('Resgate');btn('Começar a caçada');btn('Levantar e começar');zone('room')
  x0,y0=pos();page.keyboard.down('d');page.wait_for_timeout(380);page.keyboard.up('d');page.wait_for_timeout(300);assert pos()[0]>x0+15,('keyboard',pos());log(('keyboard ok',pos()))
  interact(195,520);zone('guild');interact(220,225);btn('Ervas para a guilda');btn('Voltar à guilda');interact(325,395);btn('Atravessar o portal');zone('forest')
  interact(440,817);assert 'h1' in state()['portal']['collected'];move(288,678)
  page.reload();page.wait_for_timeout(1200);zone('forest');assert 'h1' in state()['portal']['collected'];shot('01-mid-portal-reopened');log(('portal reload',state()['portal']['collected'],pos(),state()['attributes']['hp']))
  # collect second herb; then intentionally stay within the warrior's attack zone
  interact(214,570);assert len(state()['portal']['collected'])>=2
  move(345,350,30);page.get_by_role('button',name='Noah!',exact=True).wait_for(timeout=5000);btn('Noah!');btn('Seguir sozinho');btn('Fugir para o sul')
  move(345,290,25)
  page.get_by_role('dialog',name='Resgatado').wait_for(timeout=20000);shot('02-resgate');s=state();assert s['day']==2 and s['zone']=='market' and s['portal'] is None and s['choices']['noah']=='alone';assert s['inventory'].get('forest_herb')==1,s;assert s['attributes']['hp']==55;log(('rescue ok',s['day'],s['inventory'],s['attributes']['hp']))
  btn('Ir ao mercado');interact(195,254);btn('Vender todo o saque');btn('Poção pequena');shot('03-pot-purchased');assert state()['inventory']['small_potion']==1
  btn('Sair do balcão');btn('Usar poção');page.wait_for_timeout(350);assert state()['attributes']['hp']==100 and 'small_potion' not in state()['inventory'];log(('potion ok',state()['attributes']['hp']))
  interact(305,520);zone('room');interact(95,265);btn('Dormir até amanhã');assert state()['day']==3;log(('sleep ok',state()['day']))
  # measure browser animation cadence; not a real-device performance measurement.
  fps=page.evaluate('''() => new Promise(resolve=>{let n=0,start=performance.now();function step(t){n++;if(t-start>=1500)resolve(n/((t-start)/1000));else requestAnimationFrame(step)}requestAnimationFrame(step)})''');log(('headless rAF fps',round(fps,1)))
  page.evaluate('navigator.serviceWorker.ready');assert page.evaluate("navigator.serviceWorker.controller!==null");page.context.set_offline(True);page.reload(wait_until='load');page.wait_for_timeout(900);zone('room');assert state()['day']==3 and state()['choices']['noah']=='alone';shot('04-offline');log(('offline reload ok',state()['day'],errors))
  assert not errors
 except Exception as e:
  log(('FAIL',str(e),pos(),state(),errors));shot('99-falha');raise
 finally:b.close()
