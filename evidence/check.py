from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,zipfile,threading,http.server,functools
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
 with zipfile.ZipFile('FixFirst.zip','w',zipfile.ZIP_DEFLATED) as z:z.write('design/index.html','index.html')
 with zipfile.ZipFile('FixFirst.zip') as z:z.extractall(d)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url='http://127.0.0.1:%d/index.html'%server.server_port
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 print(browser.version)
 for k in 'ABC':
  for w in [360,390,768,1280,1440]:
   p=browser.new_page(viewport={'width':w,'height':844 if w<500 else 960})
   errors=[]
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
   p.on('request',lambda r:errors.append(r.url) if r.url.split('#')[0]!=url else None)
   p.goto(url);p.locator('nav a').nth('ABC'.index(k)).click();p.wait_for_timeout(80)
   def check(state):
    p.wait_for_function("s=>location.hash.includes(s)",arg=state if state!='entry' else k)
    p.wait_for_timeout(50)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(k,w,state)
    assert p.evaluate('[...document.querySelectorAll("a,button,summary")].every(x=>x.offsetWidth>=44&&x.offsetHeight>=44)'),(k,w,state)
    if w in [390,1440] and state in ['entry','stop','result','check']:p.screenshot(path=f'evidence/{k}-{w}-{state}.png',full_page=True)
   def key(label):
    for i in range(12):
     p.keyboard.press('Tab')
     if label in p.evaluate('document.activeElement.innerText') and p.evaluate('document.activeElement.matches("a,button,summary")'):break
    else:raise AssertionError(label)
    assert p.evaluate('parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3')
    p.keyboard.press('Enter')
   check('entry')
   if k=='B':key('Check warning');check('check')
   key('Smoke reported');p.get_by_text('Safety stop',exact=True).wait_for();check('stop')
   assert 'LKR' not in p.locator('article').inner_text()
   key('Restart')
   if k=='B':key('Check warning');check('check')
   p.locator('.primary').filter(has_text='No signs').wait_for();key('No signs')
   p.get_by_text('Repair likely',exact=True).wait_for();check('result')
   if k=='C':
    key('+20%');p.get_by_text('36,000 · 24%').wait_for()
    key('−20%');p.get_by_text('24,000 · 16%').wait_for()
   key('How the costs');p.get_by_text('LKR 140,000',exact=False).wait_for();check(k)
   key('Technician questions');p.get_by_text('Ask before you agree').wait_for();check('questions')
   key('Back to decision');p.get_by_text('Repair likely',exact=True).wait_for()
   assert not errors,errors
   print(k,w,'entry stop restart verdict sensitivity/details questions back OK')
   p.close()
 server.shutdown()
