import http.server,tempfile,zipfile,threading,functools,subprocess,json,urllib.parse as url
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
 with zipfile.ZipFile('Workshop.zip') as z:z.extractall(d)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 origin='http://127.0.0.1:%d'%server.server_port
 browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 print(browser.version)
 ctx=browser.new_context(permissions=['clipboard-read','clipboard-write'])
 p=ctx.new_page();p.set_default_timeout(3000)
 try:p.goto(Path(d,'index.html').as_uri());p.click('#example');print('file',p.inner_text('.stamp'))
 except Exception as e:print(str(e).splitlines()[0])
 errors=[];hits=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 ctx.on('request',lambda r:hits.append(r.url))
 ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
 p.on('dialog',lambda dialog:dialog.accept())
 p.add_init_script("window.open=(u)=>{window.sent=u;return null};window.print=()=>window.printed=document.querySelector('.print').innerText")
 p.goto(origin+'/index.html');p.wait_for_selector('#cards button')
 print('local navigation ms',p.evaluate('performance.getEntriesByType("navigation")[0].duration'))
 def click(text):p.get_by_role('button',name=text,exact=True).first.click()
 def fill(k,v):p.fill('#'+k,v)
 def select(k,v):p.select_option('#'+k,v)
 def layout():
  wrong=p.evaluate("""[...document.querySelectorAll('button,input,select,summary,textarea')].filter(n=>n.checkVisibility()&&(n.offsetWidth<44||n.offsetHeight<44)).map(n=>n.outerHTML.slice(0,80))""")
  assert not wrong,wrong
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 import sys
 phase=sys.argv[1];folder=Path('quiet',phase);folder.mkdir(exist_ok=True)
 def shot(name):
  p.mouse.move(0,0);p.evaluate('scrollTo(0,0)');p.wait_for_timeout(80);layout()
  print(w,name,p.evaluate("""()=>{let all=[...document.body.querySelectorAll('*')].filter(x=>x.checkVisibility()&&!x.matches('option,script,style'));return [all.filter(x=>x.matches('input,select,textarea,summary,button')).length,all.flatMap(x=>[...x.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent)).join(' ').trim().split(/\\s+/).length]}"""))
  p.set_viewport_size({'width':w,'height':max(850,p.evaluate('document.documentElement.scrollHeight'))})
  p.screenshot(path=str(folder/f'{w}-{name}.png'),full_page=True)
  p.set_viewport_size({'width':w,'height':850})
 for w in [360,1440]:
  p.set_viewport_size({'width':w,'height':850});p.reload();p.wait_for_selector('#cards button');shot('appliance')
  fill('age','11');select('warranty','Expired');select('repairs','0');p.click('#calculate');shot('fault')
  fill('symptom','Not cooling');fill('started','Yesterday');select('safety','Clear');p.click('#calculate');shot('costs')
  p.reload();p.click('#example');shot('X')
  for i,code in enumerate(['R','X','B','W','Q','S']):
   if code=='X':continue
   p.reload();click('Six examples');p.locator('#panel button').nth(i).click();shot(code)
 assert not errors,errors
