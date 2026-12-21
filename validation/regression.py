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
 p.click('#cards button');fill('age','11');select('warranty','Expired');select('repairs','0');select('urgency','Today');p.click('#calculate')
 fill('symptom','abc');fill('started','anything');select('safety','Clear');p.click('#calculate')
 print('abc + anything reached costs:',p.is_visible('#price'))
 assert not p.is_visible('#price')
 print('matrix',len(p.evaluate(Path('validation/cases.js').read_text())))
 assert not errors,errors
 rows=p.evaluate(Path('validation/cases.js').read_text())
 Path('validation/matrix.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1))
 for w in [360,1440]:
  p.set_viewport_size({'width':w,'height':960})
  p.click('#calculate')
  assert p.evaluate("document.activeElement.id")=='symptom'
  for k in ['symptom','started']:
   assert p.get_attribute('#'+k,'aria-invalid')=='true' and p.get_attribute('#'+k,'aria-describedby')
  layout();p.mouse.move(0,0);p.screenshot(path='validation/inline-'+str(w)+'.png')
 select('safety','Smoke');assert 'Stop using' in p.inner_text('#warning') and not p.is_visible('#calculate')
 select('safety','Clear');fill('symptom','Not cooling');fill('started','Yesterday')
 assert p.get_attribute('#symptom','aria-invalid')=='false'
 p.click('#calculate');select('currency','LKR');fill('price','10,000')
 p.locator('#costs details').first.locator('summary').click();fill('saving','11,000')
 p.click('#calculate');assert p.get_attribute('#ack','aria-invalid')=='true'
 select('ack','yes');fill('price','10,001');assert not p.input_value('#ack')
 select('ack','yes')
 p.locator('#comparison summary').nth(1).click();fill('partsB','900')
 p.locator('#comparison summary').nth(1).click();p.click('#calculate')
 assert p.evaluate("document.activeElement.id")=='quoteB' and p.input_value('#partsB')=='900'
 fill('quoteB','1,000');p.click('#calculate');p.wait_for_selector('.stamp.Q')
 print('inline correction, immediate smoke, grouped price, acknowledgment reset, hidden quote focus OK')
 p.click('.mainAction')
 draft=p.locator('#report textarea');original=draft.input_value()
 for invalid in ['', '123', 'bad\u0007data','x'*4001]:
  draft.fill(invalid);click('Email');assert not p.is_visible('dialog')
 draft.fill(original+'\nThank you')
 for provider,kind,bad,good in [('WhatsApp','tel','++42','+12025550199'),('Email','email','bad@domain','tech@example.invalid')]:
  p.evaluate('window.sent=null');click('Email' if kind=='email' else 'WhatsApp the brief')
  field=p.locator('input[type='+kind+']');field.fill(bad);click('Open '+provider)
  assert not p.evaluate('window.sent')
  field.fill(good);fill('recipientName','!!!');click('Open '+provider);assert not p.evaluate('window.sent')
  fill('recipientName','Alex');click('Open '+provider)
  link=url.unquote(p.evaluate('window.sent'));assert 'Hello Alex' in link and good.strip('+') in link
  click('Close ×')
 print('empty, numeric, control, oversized brief blocked; valid multiline, name, phone and email intercepted OK')
 p.click('#fresh');p.click('#example')
 previous=p.evaluate("()=>{const x=read();delete x.ack;return x}")
 old=dict(list(previous.items())[:23])
 for obj in [old,previous]:
  p.click('#cases')
  p.locator('input[type=file]').set_input_files({'name':'case.json','mimeType':'application/json','buffer':json.dumps({'version':1,'data':obj}).encode()})
  p.wait_for_selector('dialog',state='hidden')
  assert p.text_content('.stamp')=='Replace likely'
 print('original and guided legacy schemas imported OK')
 assert not errors,errors
 p.reload();p.click('#calculate')
 assert p.evaluate('document.activeElement===document.querySelector("#cards button")')
 assert p.get_attribute('#urgency','aria-invalid')=='true'
 p.click('#cards button');fill('age','2');select('warranty','Covered');select('repairs','0');select('urgency','Flexible');p.click('#calculate')
 select('safety','Smoke');assert 'Stop using' in p.inner_text('#warning')
 fill('symptom','No power');fill('started','Today');select('safety','Clear');p.click('#calculate')
 assert p.text_content('.stamp')=='Warranty first' and not p.is_visible('#price')
 print('required explicit choices, safety before unrelated fields and warranty without price OK')
 p.reload();p.click('#example');p.get_by_text('What-if calculator & outlook',exact=True).click()
 for bad in ['-1','1e3','0','1,23','1..2','1.009','9999999999999']:
  fill('scenario',bad);assert p.get_attribute('#scenario','aria-invalid')=='true'
 fill('scenario','80,000.01');assert 'Borderline' in p.inner_text('#report')
 assert p.input_value('#quote')=='145000'
 print('invalid scenarios suppressed, grouped cents accepted, case unchanged')
 p.click('.mainAction');click('Photo checklist')
 for mime,size in [('image/svg+xml',10),('image/jpeg',10000001)]:
  p.locator('input[type=file]').set_input_files({'name':'sample','mimeType':mime,'buffer':b'x'*size})
  assert p.locator('#panel img').is_hidden()
 print('wrong image type and oversized local photo blocked')
 assert not errors,errors
 server.shutdown()
