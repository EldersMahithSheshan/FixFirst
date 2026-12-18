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
 p.goto(origin+'/index.html');p.wait_for_selector('#life')
 def click(text):p.get_by_role('button',name=text,exact=True).first.click()
 def fill(k,v):p.fill('#'+k,v)
 def select(k,v):p.select_option('#'+k,v)
 def layout():
  wrong=p.evaluate("""[...document.querySelectorAll('button,input,select,summary,textarea')].filter(n=>n.checkVisibility()&&(n.offsetWidth<44||n.offsetHeight<44)).map(n=>n.outerHTML.slice(0,80))""")
  assert not wrong,wrong
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 def snap(name):p.screenshot(path='screenshots/'+name+'.png',full_page=True)
 for w in [360,390,768,1024,1280,1440]:
  p.set_viewport_size({'width':w,'height':900});p.click('#example');p.wait_for_timeout(120)
  assert p.inner_text('.stamp').lower()=='replace likely',p.inner_text('.stamp')
  for s in ['51%','92%','85,500']:assert s in p.inner_text('#ticket')
  layout()
  if w in [390,1440]:
   p.mouse.move(0,0);snap(str(w))
  p.locator('summary').first.click();layout()
  p.locator('#ticket summary').first.click();layout()
  click('WhatsApp the brief');layout();click('Close ×')
  for value in p.locator('#safety option').all_text_contents()[2:]:
   select('safety',value)
   assert 'Safety stop' in p.inner_text('#ticket') and not p.locator('#ticket button').count() and not p.is_visible('#photos')
   layout()
  if w==390:snap('stop')
  print(w,'layout, details, preview, all safety options OK')
 print('errors',errors)
 p.click('#example')
 click('Photo checklist');assert 'frost' in p.inner_text('#panel');click('Close ×')
 fill('access','Side door & stairs');fill('errorCode','E07');p.click('#calculate')
 expected=p.locator('.print').text_content()
 for word in ['E07','Side door & stairs','145,000','Yesterday','Double-door','parts','warranty']:assert word in expected
 for name,provider,prefix in [('WhatsApp the brief','WhatsApp','https://wa.me/'),('Gmail','Gmail','https://mail.google.com/mail/'),('Email','Email','mailto:')]:
  p.evaluate('window.sent=null');click(name);assert p.evaluate('window.sent')==None
  if provider!='WhatsApp':p.locator('input[type=email]').fill('tech+test@example.invalid')
  click('Open '+provider)
  link=p.evaluate('window.sent');assert link.startswith(prefix)
  if provider!='WhatsApp':assert 'tech+test@example.invalid' in url.unquote(link)
  assert url.parse_qs(url.urlsplit(link).query)['text' if provider=='WhatsApp' else 'body']==[expected]
  assert 'Nothing sent' in p.inner_text('#feedback')
  click('Close ×')
 click('Copy / download');click('Copy brief');p.wait_for_selector('#feedback')
 assert p.evaluate('navigator.clipboard.readText()')==expected
 p.evaluate("()=>{navigator.clipboard.writeText=async()=>{throw Error()}}")
 click('Copy brief');assert 'unavailable' in p.inner_text('#feedback')
 for name in ['Download text','Download Markdown']:
  with p.expect_download() as event:click(name)
  assert expected in event.value.path().read_text().replace('    ','')
 click('Close ×');click('Print job ticket')
 assert p.evaluate('window.printed')==expected
 p.pdf(path=d+'/test.pdf')
 pdf=subprocess.check_output(['pdftotext',d+'/test.pdf','-']).decode()
 assert 'E07' in pdf and 'Side door' in pdf and '85,500' in pdf
 for term in ['parts','manual']:
  click('Search '+term);assert url.parse_qs(url.urlsplit(p.evaluate('window.sent')).query)['q']==['Double-door fridge '+term]
 print('exact previewed provider URLs, optional email, copy + rejection, downloads, print hook, PDF content, searches OK')
 p.click('#save')
 with p.expect_download() as event:p.click('#export')
 data=event.value.path().read_bytes()
 p.click('#fresh');p.click('#cases');click('Duplicate')
 assert p.get_by_text('Reopen').count()==2
 click('Delete');click('Reopen');assert p.input_value('#access')=='Side door & stairs'
 p.click('#cases');click('Delete')
 assert json.loads(p.evaluate("localStorage.getItem('fixfirst.v1')"))==[]
 def upload(value):p.locator('input[type=file]').set_input_files({'name':'case.json','mimeType':'application/json','buffer':value})
 upload(data.replace(b'145000',b'-1'));p.get_by_text('Invalid case.',exact=False).wait_for()
 upload(data);p.wait_for_selector('dialog',state='hidden');assert p.input_value('#quote')=='145000'
 select('currency','EUR');assert not p.input_value('#quote') and not p.input_value('#price')
 fill('price','-10');p.click('#calculate');assert 'minus' in p.inner_text('#error')
 fill('price','100');fill('quote','25');select('repairs','2 or more');p.click('#calculate');assert 'Replace' in p.text_content('.stamp')
 select('warranty','Covered');p.click('#calculate');assert 'Warranty' in p.text_content('.stamp')
 select('safety','Gas smell');assert not p.locator('#ticket table').count() and 'Safety stop' in p.inner_text('#ticket')
 print('save duplicate reopen delete, JSON reject + round-trip, currency reset, negative, repeat, warranty, safety OK')
 p.set_viewport_size({'width':360,'height':800})
 p.reload();p.wait_for_selector('#appliance')
 def tab(target):
  for _ in range(50):
   p.keyboard.press('Tab')
   if p.evaluate('document.activeElement.id')==target:
    assert p.evaluate('parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3')
    return
  raise Exception(target)
 tab('appliance');p.keyboard.press('ArrowDown')
 assert p.input_value('#life')=='10'
 for key,value in [('age','3'),('warranty',1),('repairs',1),('symptom','Stalled spin'),('started','Yesterday'),('safety',1),('price','100000'),('calculate',None)]:
  tab(key)
  if value==1:p.keyboard.press('ArrowDown')
  elif value:p.keyboard.type(value)
  else:p.keyboard.press('Enter')
 assert p.text_content('.stamp')=='Get a quote first' and '30,000' in p.inner_text('#ticket')
 layout();fill('quote','20000');p.click('#calculate');assert p.text_content('.stamp')=='Repair likely'
 fill('quote','32000');p.click('#calculate');assert 'Borderline' in p.text_content('.stamp');layout()
 for appliance,life in [('Air conditioner','12'),('Oven','15')]:
  select('appliance',appliance);assert p.input_value('#life')==life and p.input_value('#safety')==''
  select('safety','Clear');click('Photo checklist');layout();click('Close ×')
  fill('model','<img src=x onerror=alert(1)>');p.click('#calculate')
  assert p.locator('#ticket img').count()==0
  click('Email');click('Open Email');assert p.evaluate('window.sent').startswith('mailto:?');click('Close ×')
 print('borderline, AC + oven, safety reset, literal markup, blank recipient OK')
 ctx.set_offline(True);p.reload();p.click('#example');assert p.text_content('.stamp')=='Replace likely'
 print('360 keyboard-only new washer to missing quote; repair, cached offline reload OK')
 assert not errors,errors
 assert all(s.startswith(origin+'/') and s.split('/')[-1] in ['index.html','ticket.js','mark.svg','rules.js','paper.css','manifest.webmanifest','sw.js'] for s in hits),hits
 print('observed requests',sorted(set(hits)),'no page errors')
 server.shutdown()
