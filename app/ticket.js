'use strict'
const $=id=>document.getElementById(id)
const form=$('worksheet'), ticket=$('ticket'), modal=document.querySelector('dialog')
const lives={Fridge:'12','Washing machine':'10','Air conditioner':'12',Oven:'15'}
const risks=['','Clear','Gas smell','Smoke','Sparks','Burning smell','Shock or tingling','Water reaching electrical parts','Repeated breaker trips','Refrigerant hiss or leak signs','Damaged power cord or plug','Other danger or unsure']
const stop='Stop using the appliance. Contact a qualified professional or the relevant emergency or utility service where appropriate.'
const titles={S:'Safety stop',W:'Warranty first',Q:'Get a quote first',R:'Repair likely',B:'Borderline — get a second quote',X:'Replace likely'}
const next={W:'Check your own warranty documents and contact your provider before approving work.',Q:'Request an itemised fixed quote before deciding.',R:'Confirm the fixed price and repair warranty before deciding.',B:'Compare a second written quote, including fees and warranty.',X:'Compare delivered prices and confirm removal of the old appliance before deciding.'}
const fields={
 appliance:['Appliance',Object.keys(lives)],model:['Brand / model (optional)'],
 age:['Age in years','decimal'],warranty:['Warranty',['','Expired','Covered','Unsure']],
 repairs:['Major repairs in past 2 years',['','0','1','2 or more']],urgency:['Needed',['Today','This week','Flexible']],
 symptom:['Main symptom','text',1],started:['When did it start?'],errorCode:['Error code (optional)'],
 safety:['Any warning signs? Check the full list.',risks,1],
 access:['Access notes (optional)','text',1],
 currency:['Currency',['LKR','USD','EUR','GBP','INR','AUD']],life:['Planning life (years, estimate)','decimal'],
 quote:['Total repair quote (optional)','decimal'],price:['Replacement price','decimal'],
 delivery:['Delivery','decimal'],install:['Installation','decimal'],disposal:['Disposal','decimal'],
 callout:['Callout','decimal'],parts:['Parts','decimal'],labour:['Labour','decimal'],months:['Repair warranty (months)','numeric'],saving:['Annual saving estimate','decimal']
}
const amounts=['quote','price','delivery','install','disposal','callout','parts','labour','saving']
function element(tag,text,parent){
 const node=document.createElement(tag)
 if(text!==undefined)node.textContent=text
 if(parent)parent.append(node)
 return node
}
function button(parent,text,action,style=''){
 const b=element('button',text,parent)
 b.type='button';b.className=style;b.onclick=action
 return b
}
function buttons(parent){const row=element('div',undefined,parent);row.className='buttons';return row}
for(const [key,[label,type,wide]] of Object.entries(fields)){
 const group=key==='currency'||key==='life'||['price','quote'].includes(key)?'prices':amounts.includes(key)||key==='months'?'extras':'info'
 const l=element('label',label,$(group))
 if(wide)l.className='wide'
 const select=Array.isArray(type)
 const input=element(select?'select':'input',undefined,l)
 input.id=input.name=key
 if(['age','symptom','warranty','repairs','started','safety','life'].includes(key))input.setAttribute('aria-required','true')
 if(key==='safety')input.setAttribute('aria-describedby','hazards')
 if(select)for(const value of type)input.add(new Option(value==='Clear'?'None of these signs':value||'Choose…',value))
 else {input.inputMode=type||'text';input.maxLength=key==='symptom'?180:80}
 if(group==='extras')input.placeholder='Optional'
}
const hazardList=element('div',risks.slice(2).join(' · '))
hazardList.className='wide';hazardList.id='hazards'
$('safety').parentElement.before(hazardList)
const read=()=>Object.fromEntries(Object.keys(fields).map(k=>[k,$(k).value.trim()]))
const blank={...read(),life:'12'}
let current='',dirty=false,timer,serial=1,lastCurrency='LKR'
function say(message){
 clearTimeout(timer)
 if(modal.open){
  let msg=$('feedback')||element('p',undefined,$('panel'))
  msg.id='feedback';msg.setAttribute('role','status');msg.textContent=message;msg.scrollIntoView({block:'nearest'})
 }else{
  $('status').textContent=message
  timer=setTimeout(()=>$('status').textContent='',5000)
 }
}
function dialog(title){
 $('panel').replaceChildren();$('dialogTitle').textContent=title
 if(!modal.open)modal.showModal()
 return $('panel')
}
$('close').onclick=()=>modal.close()
function validate(x){
 if(!x||typeof x!=='object'||Object.keys(x).length!==Object.keys(fields).length)throw Error('Invalid case structure.')
 for(const [key,[label,type]] of Object.entries(fields)){
  const value=x[key]
  if(typeof value!=='string'||value.length>(key==='symptom'?180:80)||value!==value.trim()||/[\u0000-\u001f]/.test(value)||(Array.isArray(type)&&!type.includes(value)))throw Error('Invalid '+label)
 }
 const fail=(key,msg)=>{throw Object.assign(Error(fields[key][0]+' — '+msg),{key})}
 for(const key of ['safety','age','warranty','repairs','symptom','started'])if(!x[key])fail(key,'please enter or select a value.')
 for(const key of [...amounts,'age','life']){
  if(!x[key])continue
  try{cents(x[key])}catch{fail(key,'use up to 12 digits and two decimal places, without commas or minus signs.')}
 }
 if(cents(x.age)>10000n)fail('age','enter 0 to 100 years.')
 if(!x.life||cents(x.life)<100n||cents(x.life)>10000n)fail('life','enter 1 to 100 years.')
 if(x.months&&!/^\d{1,3}$/.test(x.months))fail('months','enter whole months, 0 to 999.')
 if(x.safety==='Clear'&&x.warranty!=='Covered'&&(!x.price||!cents(x.price)))fail('price','enter a price above zero.')
 return x
}
function checked(){
 try{return validate(read())}catch(e){
  $('error').textContent=e.message
  if(e.key){const input=$(e.key);const details=input.closest('details');if(details)details.open=true;input.focus()}
 }
}
function resetView(){
 $('calculate').className='orange'
 $('calculate').textContent='Make job ticket →'
 const risk=$('safety').value, unsafe=risk&&risk!=='Clear'
 $('error').textContent=''
 $('warning').textContent=unsafe?'Safety stop · '+stop:''
 $('costs').hidden=!!unsafe||$('warranty').value==='Covered'
 $('photos').hidden=!!unsafe;$('photos').disabled=risk!=='Clear'
 $('calculate').hidden=!!unsafe
 ticket.replaceChildren()
 if(unsafe){element('h2','Safety stop',ticket);element('p',stop,ticket);return}
 const top=element('div',undefined,ticket);top.className='strip'
 element('small','Job ticket · '+$('number').textContent,top)
 element('div',undefined,top).className='code'
 element('h2','Start with what you noticed',ticket)
 element('p','Enter the appliance details and check every warning sign. Use a delivered price or add the extras separately. Leave the repair quote blank if you’re waiting for one.',ticket)
 element('p','Planning life is an editable assumption. Optional costs default to zero. Cases stay unsaved until you choose Save case.',ticket)
}
function load(x,id=''){
 current=id;dirty=false
 for(const key of Object.keys(fields))$(key).value=x[key]
 lastCurrency=x.currency
 $('number').textContent=String(serial++).padStart(4,'0')
 $('extras').parentElement.open=false
 resetView()
 if(modal.open)modal.close()
 window.scrollTo(0,0)
}
function discard(){return !dirty||confirm('Discard unsaved changes?')}
form.oninput=e=>{
 if(e.target.id==='currency'&&lastCurrency!==e.target.value){
  if(amounts.some(k=>$(k).value)&&!confirm('Changing currency clears all amounts. Continue?')){$('currency').value=lastCurrency;return}
  amounts.forEach(k=>$(k).value='');lastCurrency=e.target.value
 }
 if(e.target.id==='appliance'){$('life').value=lives[e.target.value];if($('safety').value==='Clear')$('safety').value=''}
 dirty=true;resetView()
}
$('fresh').onclick=()=>{if(discard()){load(blank);$('appliance').focus();say('New unsaved case')}}
$('example').onclick=()=>{
 if(!discard())return
 load({...blank,model:'Double-door fridge',age:'11',warranty:'Expired',repairs:'0',urgency:'This week',symptom:'Not cooling, motor runs constantly',started:'Yesterday',safety:'Clear',quote:'145000',price:'285000'})
 dirty=true;render(read())
 ticket.querySelector('.strip small').textContent='Example · '+$('number').textContent
 if(matchMedia('(max-width:900px)').matches)ticket.scrollIntoView()
}
function brief(x){
 const q=x.quote?money(cents(x.quote),x.currency):'Requested in '+x.currency
 return [
  x.appliance+' · '+(x.model||'Model unknown')+' · '+x.age+' years old',
  x.symptom+' · Started '+x.started+(x.errorCode?' · Code '+x.errorCode:''),
  'Needed: '+x.urgency+'. Warranty: '+x.warranty+'. Major repairs in 2 years: '+x.repairs+'.',
  'Repair quote: '+q+(x.months?' · '+x.months+' months of repair warranty':''),
  x.access?'Access: '+x.access:'',
  'What are the diagnosis and callout fees? Is the quote fixed? Please split parts and labour. Are parts genuine or compatible? What warranty and completion time do you offer?',
  'If replacing, what do delivery, installation, disposal and old-appliance removal cost?'
 ].filter(Boolean).join('\n')
}
function download(name,data,type='text/plain'){
 const a=element('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);say('Download requested · '+name)
}
function handoff(x,provider){
 const p=dialog('Review '+provider+' brief')
 element('p',provider==='local'?'Copy or download locally. No photos attached.':'Only continue if you want to share this text with '+provider+'. No photos attached. Attach any safe photos yourself.',p)
 const text=brief(x)
 const area=element('textarea',undefined,element('label','Brief to share',p))
 area.readOnly=true;area.rows=9;area.value=text
 let recipient
 if(!['WhatsApp','local'].includes(provider)){
  recipient=element('input',undefined,element('label','Technician email (optional)',p))
  recipient.type='email';recipient.autocomplete='off';recipient.maxLength=200
 }
 const row=buttons(p)
 if(provider!=='local')button(row,'Open '+provider,()=>{
  if(recipient&&!recipient.reportValidity())return
  const to=encodeURIComponent(recipient?.value||''),body=encodeURIComponent(text)
  const url=provider==='WhatsApp'?'https://wa.me/?text='+body:provider==='Gmail'?'https://mail.google.com/mail/?view=cm&fs=1&to='+to+'&su=Appliance%20quote&body='+body:'mailto:'+to+'?subject=Appliance%20quote&body='+body
  say('Open requested. Nothing sent by FixFirst. If it fails, copy or download below.')
  window.open(url,'_blank','noopener,noreferrer')
 },'green')
 button(row,'Copy brief',async()=>{
  try{await navigator.clipboard.writeText(text);say('Brief copied.')}
  catch{area.focus();area.select();say('Copy unavailable. Copy the selected text or download it.')}
 })
 button(row,'Download text',()=>download('brief.txt',text))
 button(row,'Download Markdown',()=>download('brief.md','# Appliance quote\n\n'+text.split('\n').map(s=>'    '+s).join('\n'),'text/markdown'))
}
function render(x){
 resetView()
 const r=decide(x)
 if(r.code==='S')return
 $('calculate').className=''
 $('calculate').textContent='View job ticket'
 ticket.querySelector('h2').remove()
 ticket.querySelectorAll('p').forEach(p=>p.remove())
 const fmt=n=>money(n,x.currency)
 const stamp=element('h2',titles[r.code],ticket);stamp.className='stamp '+r.code
 element('small',x.appliance+' · '+x.age+' years · '+x.warranty,ticket).className='subtitle'
 if(r.code!=='W'){
  const percent=(n,d)=>divide(n*100n,d)+'%'
  const known=r.code!=='Q'
  const ratio=known?percent(r.quote,r.total):'No quote'
  const age=percent(r.age,r.life)
  const reason=!known?'A repair quote is still missing.':r.quote*2n>=r.total?'The quote reaches at least half the replacement cost.':r.repeat?'Two or more recent major repairs raise the risk of repeated costs.':r.age*100n>=r.life*85n?'Age has reached 85% of the planning life.':r.code==='R'?'Both cost and age are within the repair limits.':'The quote or age exceeds the repair limits.'
  element('p',reason+' About '+age+' of the assumed '+x.life+' years have elapsed.',ticket)
  const table=element('table',undefined,ticket)
  function row(label,value){const tr=element('tr',undefined,table);element('th',label,tr).scope='row';element('td',value,tr)}
  row('Repair quote',known?fmt(r.quote):'Pending')
  row('Full replacement',fmt(r.total))
  row('Quote / replacement',ratio)
  row('Age / planning life',age)
  row('Estimated time left',String(Number(r.left)/100)+(r.left===100n?' year':' years'))
  row('Repair / extra year',known&&r.left?fmt(divide(r.quote*100n,r.left)):'Unavailable')
  row('Replacement / year',fmt(divide(r.total*100n,r.life)))
  const box=element('div',undefined,ticket);box.className='limit'
  element('small','Repair planning ceiling',box)
  element('strong',fmt(r.limit),box).className='amount'
  element('div','30% of full replacement, rounded down. Even at this limit, age or repeat failures can favour replacement. No outcome is guaranteed.',box)
  const details=element('details',undefined,ticket)
  element('summary','What could change the verdict?',details)
  element('p','Replacement = price + delivery + installation + disposal: '+['price','delivery','install','disposal'].map(k=>fmt(cents(x[k]||'0'))).join(' + ')+'. Repair assumes all remaining years. Replacement uses a full planning life. Percentages are rounded for display only.',details)
  if(known)r.range.forEach((v,i)=>element('p',(i?'+20%':'−20%')+' · '+fmt(v.amount)+' · '+titles[v.code],details))
  element('p','Repair likely up to 30% cost and 60% age without repeat failures. Replace likely at 50% cost, at 30% cost with at least 85% age, or at 25% cost with two or more major repairs in two years. Otherwise get a second quote.',details)
  element('p','Optional breakdown (included in your total quote): '+['callout','parts','labour'].map(k=>k+' '+(x[k]?fmt(cents(x[k])):'unknown')).join(', ')+'. Estimated annual saving: '+(x.saving?fmt(cents(x.saving)):'unknown')+'. These notes do not change the verdict.',details)
 }
 element('p',next[r.code]+(x.warranty==='Unsure'?' Check your warranty documents or provider first.':''),ticket)
 const actions=buttons(ticket)
 button(actions,'WhatsApp the brief',()=>handoff(x,'WhatsApp'),'green')
 button(actions,'Print job ticket',()=>{
  const detail=ticket.querySelector('details'),prior=detail?.open
  if(detail)detail.open=true
  say('Print requested · Choose Save as PDF or download the brief.')
  window.print()
  if(detail)detail.open=prior
 })
 const extra=buttons(ticket)
 for(const name of ['Gmail','Email','Copy / download'])button(extra,name,()=>handoff(x,name==='Copy / download'?'local':name))
 const info=element('details',undefined,ticket)
 element('summary','Technician brief & questions',info)
 element('pre',brief(x),info)
 element('pre',brief(x),ticket).className='print'
 if(x.model){
  const links=buttons(ticket);links.classList.add('screen')
  for(const term of ['manual','parts'])button(links,'Search '+term+'',()=>{
   if(confirm('Send the model “'+x.model+'” to Google for a '+term+' search? Compatibility and availability are unverified.')){
    window.open('https://www.google.com/search?q='+encodeURIComponent(x.model+' '+term),'_blank','noopener,noreferrer');say('Search requested. Check your pop-up settings if blocked.')
   }
  })
 }
}
form.onsubmit=e=>{e.preventDefault();const x=checked();if(x){render(x);ticket.focus();ticket.scrollIntoView()}}
$('photos').onclick=()=>{
 const x=read()
 if(x.safety!=='Clear')return
 const p=dialog(x.appliance+' photo checklist')
 element('p','Only if already safe and visible. Attach manually in your chosen app. Nothing here uploads or saves photos.',p)
 const specific={Fridge:'Visible frost or ice',Oven:'Visible door damage','Washing machine':'Visible water marks','Air conditioner':'Visible ice or water marks'}
 const list=element('ul',undefined,p)
 for(const item of ['Whole appliance','Visible brand and model label','Display or error code','Controls and settings','Access space',specific[x.appliance],/leak|water/i.test(x.symptom)?'Visible leak area':/cool|ice/i.test(x.symptom)?'Temperature display or visible frost':'Visible damage'])element('li',item,list)
}
const key='fixfirst.v1'
function storage(action){
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(rows))throw Error()
  for(const row of rows){validate(row.data);if(typeof row.id!=='string')throw Error()}
  action(rows)
 }catch{say('Local cases unavailable. Export JSON to keep your work.')}
}
function write(rows){localStorage.setItem(key,JSON.stringify(rows))}
$('save').onclick=()=>{
 const data=checked();if(!data)return
 storage(rows=>{
  const id=current||crypto.randomUUID()
  write([{data,id},...rows.filter(r=>r.id!==id)])
  current=id;dirty=false;say('Saved in this browser.')
 })
}
$('export').onclick=()=>{
 const data=checked()
 if(data)download('FixFirst.json',JSON.stringify({version:1,data},null,2),'application/json')
}
$('cases').onclick=()=>{
 const p=dialog('My cases')
 element('p','Saved in this browser only. Export a backup before clearing browser data.',p)
 const file=element('input',undefined,element('label','Import case JSON',p))
 file.type='file';file.accept='.json'
 file.onchange=async()=>{
  try{
   const f=file.files[0]
   if(!f||f.size>20000)throw Error()
   const parsed=JSON.parse(await f.text())
   if(parsed.version!==1||Object.keys(parsed).length!==2)throw Error()
   const data=validate(parsed.data)
   if(modal.open&&file.isConnected&&discard()){load(data);dirty=true;render(data);say('Imported for review. Save to keep it.')}
  }catch{say('Invalid case. Choose an unmodified FixFirst JSON export.');file.value=''}
 }
 storage(rows=>{
  if(!rows.length)element('p','No saved cases yet.',p)
  for(const {data,id} of rows){
   element('p',data.appliance+' · '+data.model+' · '+data.symptom,p)
   const row=buttons(p)
   button(row,'Reopen',()=>{if(discard()){load(data,id);render(data);say('Case reopened.')}})
   button(row,'Duplicate',()=>storage(all=>{write([{data,id:crypto.randomUUID()},...all]);$('cases').click();say('Duplicate saved.')}))
   button(row,'Delete',()=>{
    if(confirm('Delete this saved case?'))storage(all=>{
     write(all.filter(r=>r.id!==id))
     if(current===id){current='';if(!dirty)load(blank)}
     $('cases').click();say('Saved case deleted.')
    })
   })
  }
 })
}
load(blank)
if(location.protocol!=='file:'){
 const manifest=element('link');manifest.rel='manifest';manifest.href='manifest.webmanifest';document.head.append(manifest)
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('offline').textContent='Offline files ready.').catch(()=>$('offline').textContent='Offline cache unavailable.')
}
