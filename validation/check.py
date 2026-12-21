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
 def snap(name):p.evaluate('scrollTo(0,0)');p.wait_for_timeout(60);p.screenshot(path='validation/'+name+'.png',full_page=True)
 p.emulate_media(reduced_motion='reduce')
 assert p.evaluate("[...document.querySelectorAll('*')].every(n=>getComputedStyle(n).animationName==='none')")
 assert p.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches')
 def back():p.click('#back')
 def go():p.click('#calculate')
 for w in [360,390,768,1280,1440]:
  p.set_viewport_size({'width':w,'height':900});p.reload();p.wait_for_selector('#cards button');layout()

  assert not p.is_visible('#costs'), 'Costs visible during Appliance'
  p.click('#example');layout()
  assert all(s in p.inner_text('#ticket') for s in ['51%','92%','85,500'])
  if w in [390,1440]:p.mouse.move(0,0);snap(str(w))
  p.get_by_text('What-if calculator & outlook',exact=True).click()
  p.focus('#scenario');p.keyboard.press('Control+a');p.keyboard.type('80000.01')
  assert 'Borderline' in p.inner_text('#report') and p.input_value('#quote')=='145000'
  assert 'Replace likely' in p.text_content('.stamp')
  layout()
  click('−20%');assert '116,000' in p.inner_text('#report') and 'Replace likely' in p.inner_text('#report')
  click('+20%');assert '174,000' in p.inner_text('#report')
  p.locator('#math summary').click();layout()
  p.get_by_text('Compare technician quotes',exact=True).click();layout()
  p.click('.mainAction');layout();click('WhatsApp the brief');layout();click('Close ×')
  back();layout();back();layout()
  select('safety','');assert not p.locator('.stamp').count()
  for value in p.locator('#safety option').all_text_contents()[2:]:
   select('safety',value)
   assert 'Safety stop' in p.inner_text('#warning').capitalize() or 'SAFETY STOP' in p.inner_text('#warning')
   assert not p.is_visible('#calculate') and not p.locator('#ticket button,#ticket table,#report textarea').count() and not p.is_visible('#photos')
   layout()
  print(w,'layout, scenarios, preview, all safety options OK')
 for code in ['R','X','B','W','Q','S']:
  p.reload();click('Six examples');p.locator('#panel button').nth(['R','X','B','W','Q','S'].index(code)).click()
  p.wait_for_selector('.stamp.'+code);layout();snap(code)
  if code=='S':snap('stop')
 p.click('#fresh');p.locator('#cards button').nth(2).click();assert p.input_value('#life')=='12';p.locator('#cards button').nth(3).click();assert p.input_value('#life')=='15'
 p.click('#example');p.click('.mainAction');click('Photo checklist')
 p.locator('input[type=file]').set_input_files('screenshots/390.png');p.wait_for_selector('#panel img')
 click('Close ×');p.wait_for_selector('#panel img[src]',state='detached')
 back();back();fill('access','Side door & stairs');fill('errorCode','E07');go()
 p.locator('#comparison summary').first.click();fill('technician','Workshop A');fill('timing','Friday')
 for suffix,amount in [('B','80000'),('C','98000')]:
  p.locator('#comparison summary').nth(1 if suffix=='B' else 2).click()
  fill('quote'+suffix,amount);fill('technician'+suffix,'Workshop '+suffix);fill('months'+suffix,'6')
 p.locator('#comparison summary').nth(1).click();p.locator('#comparison summary').nth(2).click()
 snap('quotes')
 p.locator('#comparison summary').nth(1).click();click('Use this quote');go()
 assert p.locator('.stamp.B').count()
 back();click('Use this quote');p.locator('#comparison details').nth(1).get_by_text('Remove quote').click()
 assert not p.input_value('#quoteB');go()
 p.click('.mainAction');click('Draft quote clarification')
 assert 'Workshop A' in p.input_value('#report textarea')
 p.locator('#report textarea').fill(p.input_value('#report textarea')+' Edited.')
 expected=p.locator('.print').text_content()
 for word in ['Edited.','E07','Side door & stairs','145,000','Yesterday','Double-door','parts','warranty']:assert word in expected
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
 click('Close ×');p.click('#storage summary');click('Print job ticket')
 assert p.evaluate('window.printed')==expected
 p.pdf(path=d+'/test.pdf')
 pdf=subprocess.check_output(['pdftotext',d+'/test.pdf','-']).decode()
 assert 'E07' in pdf and 'Side door' in pdf and '85,500' in pdf
 for term in ['parts','manual']:
  click('Search '+term);assert url.parse_qs(url.urlsplit(p.evaluate('window.sent')).query)['q']==['Double-door fridge '+term]
 print('exact previewed provider URLs, optional email, copy + rejection, downloads, print hook, PDF content, searches OK')
 click('Save case')
 with p.expect_download() as event:click('Export JSON')
 data=event.value.path().read_bytes()
 p.click('#fresh');p.click('#cases');click('Duplicate')
 assert p.get_by_text('Reopen').count()==2
 p.screenshot(path='validation/saved.png');p.locator('#panel input:not([type=file])').fill('missing');assert not p.get_by_text('Reopen').first.is_visible();p.locator('#panel input:not([type=file])').fill('motor');p.locator('#panel select').select_option('X');assert p.get_by_text('Reopen').first.is_visible()
 click('Delete');click('Reopen');assert p.input_value('#access')=='Side door & stairs'
 p.click('#cases');click('Delete')
 assert json.loads(p.evaluate("localStorage.getItem('fixfirst.v1')"))==[]
 def upload(value):p.locator('input[type=file]').set_input_files({'name':'case.json','mimeType':'application/json','buffer':value})
 upload(data.replace(b'145000',b'-1'));p.get_by_text('Invalid case.',exact=False).wait_for()
 upload(data);p.wait_for_selector('dialog',state='hidden');assert p.input_value('#quote')=='145000'
 back();select('currency','EUR');assert not p.input_value('#quoteC')
 p.set_viewport_size({'width':360,'height':800});p.reload()
 p.wait_for_selector('#cards button')
 def focus(selector):
  for _ in range(50):
   p.keyboard.press('Tab')
   if p.evaluate('s=>document.activeElement.matches(s)',selector):
    assert p.evaluate("""()=>{let a=document.activeElement,r=a.getBoundingClientRect();return parseFloat(getComputedStyle(a).outlineWidth)>=3&&a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),selector
    return
  raise Exception(selector)
 focus('#cards button:nth-child(2)');p.keyboard.press('Enter')
 for key,value in [('age','3'),('warranty',1),('repairs',1),('urgency',1),('calculate',None),('symptom','Stalled spin'),('started','Yesterday'),('safety',1),('calculate',None),('currency',1),('price','100000'),('calculate',None)]:
  focus('#'+key)
  if value==1:p.keyboard.press('ArrowDown')
  elif value:p.keyboard.type(value)
  else:p.keyboard.press('Enter')
 assert p.text_content('.stamp')=='Get a quote first'
 back();p.locator('#comparison summary').first.click();fill('quote','20000');go();assert p.text_content('.stamp')=='Repair likely';back();fill('price','-1');go();assert 'minus' in p.inner_text('#prices')
 print('case CRUD, imported quotes, search, filter, keyboard focus, no quote OK')
 ctx.set_offline(True);p.reload();p.click('#example');assert p.text_content('.stamp')=='Replace likely';print('offline reload OK')
 assert not errors,errors
 assert all(s.startswith(origin+'/') and s.split('/')[-1] in ['index.html','ticket.js','mark.svg','rules.js','paper.css','manifest.webmanifest','sw.js'] for s in hits),hits
 print('observed requests',sorted(set(hits)),'no page errors')
 server.shutdown()
