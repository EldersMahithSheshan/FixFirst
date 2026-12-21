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
 callout:['Callout','decimal'],parts:['Parts','decimal'],labour:['Labour','decimal'],months:['Repair warranty (months)','numeric'],saving:['Annual energy / water saving','decimal']
}
const quoteKeys=['quote','callout','parts','labour','months','timing','notes','technician']
Object.assign(fields,{technician:['Technician label'],timing:['Completion time'],notes:['Quote notes','text',1]})
for(const suffix of ['B','C'])for(const k of quoteKeys)fields[k+suffix]=fields[k]
const amounts=['quote','price','delivery','install','disposal','callout','parts','labour','saving']
for(const suffix of ['B','C'])for(const k of ['quote','callout','parts','labour'])amounts.push(k+suffix)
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
 for(const suffix of ['B','C'])if(x['months'+suffix]&&!/^\d{1,3}$/.test(x['months'+suffix]))throw Object.assign(Error('Use whole warranty months.'),{key:'months'+suffix})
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
 const risk=$('safety').value, unsafe=risk&&risk!=='Clear'
 $('error').textContent=''
 $('warning').replaceChildren()
 if(unsafe){
  element('strong','! Safety stop',$('warning')).className='stamp S'
  element('p',stop,$('warning'))
 }
 $('photos').hidden=!!unsafe;$('photos').disabled=risk!=='Clear'
 $('calculate').hidden=!!unsafe
 ticket.replaceChildren();$('report').replaceChildren()
 if(unsafe){element('h2','! Safety stop',ticket).className='stamp S';element('p',stop,ticket);return}
 const top=element('div',undefined,ticket);top.className='strip'
 element('small','Job ticket · '+$('number').textContent,top)
 element('div',undefined,top).className='code'
}
function load(x,id=''){
 document.getElementById("status").textContent=''
 current=id;dirty=false
 for(const key of Object.keys(fields))$(key).value=x[key]
 lastCurrency=x.currency
 $('number').textContent=String(serial++).padStart(4,'0')
 step=0;form.querySelectorAll('details').forEach(d=>d.open=false);form.querySelectorAll('[type=checkbox]').forEach(c=>c.checked=false)
 resetView()
 showStep()
 if(modal.open)modal.close()
 window.scrollTo(0,0)
}
function discard(){return !dirty||confirm('Discard unsaved changes?')}
form.oninput=e=>{
 if(!Object.hasOwn(fields,e.target.id))return
 if(e.target.id==='currency'&&lastCurrency!==e.target.value){
  if(amounts.some(k=>$(k).value)&&!confirm('Changing currency clears all amounts. Continue?')){$('currency').value=lastCurrency;return}
  amounts.forEach(k=>$(k).value='');lastCurrency=e.target.value
 }
 if(e.target.id==='appliance'){$('life').value=lives[e.target.value];if($('safety').value==='Clear')$('safety').value=''}
 dirty=true;resetView();showStep()
}
$('fresh').onclick=()=>{if(discard()){load(blank);cards[0].focus();say('New unsaved case')}}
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
function handoff(x,provider,draft=document.querySelector('#report textarea')?.value??brief(x)){
 const p=dialog('Review '+provider+' brief')
 element('p',provider==='local'?'Copy or download locally. No photos attached.':'Only continue if you want to share this text with '+provider+'. No photos attached. Attach any safe photos yourself.',p)
 let text=draft
 const area=element('textarea',undefined,element('label','Brief to share',p))
 area.oninput=()=>text=area.value;area.rows=9;area.value=text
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
function renderTicket(x){
 resetView()
 const r=decide(x)
 step=3;showStep();if(r.code==='S')return
 $('calculate').className=''
 const fmt=n=>money(n,x.currency)
 const stamp=element('h2',titles[r.code],ticket);stamp.className='stamp '+r.code;stamp.dataset.symbol=({R:'✓',X:'↻',Q:'?',W:'◇',B:'≈'})[r.code]
 element('small',x.appliance+' · '+x.age+' years · '+x.warranty,ticket).className='subtitle'
 if(r.code!=='W'){
  const percent=(n,d)=>divide(n*100n,d)+'%'
  const known=r.code!=='Q'
  const ratio=known?percent(r.quote,r.total):'No quote'
  const age=percent(r.age,r.life)
  const reason=!known?'A repair quote is still missing.':r.quote*2n>=r.total?'The quote reaches at least half the replacement cost.':r.repeat?'Two or more recent major repairs raise the risk of repeated costs.':r.age*100n>=r.life*85n?'Age has reached 85% of the planning life.':r.code==='R'?'Both cost and age are within the repair limits.':'The quote or age exceeds the repair limits.'
  element('p',reason,ticket)
  const facts=element('dl',undefined,ticket)
  for(const [label,value] of [['Quote share',ratio],['Planning life used',age],['Planning ceiling',fmt(r.limit)]]){
   const group=element('div',undefined,facts);element('dt',label,group);element('dd',value,group)
  }
  analytics(x,r,fmt);const table=element('table',undefined,ticket)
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
  element('div','30% of full replacement, rounded down. Even at this limit, age or repeat failures can favour replacement. Two major repairs in two years trigger Replace likely at just 25%. No outcome is guaranteed.',box)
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
  const detail=$('math'),prior=detail?.open
  if(detail)detail.open=true
  say('Print requested · Choose Save as PDF or download the brief.')
  window.print()
  if(detail)detail.open=prior
 })
 const extra=buttons(ticket)
 for(const name of ['Gmail','Email','Copy / download'])button(extra,name,()=>handoff(x,name==='Copy / download'?'local':name))
 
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
form.onsubmit=advance
$('photos').onclick=()=>{
 const x=read()
 if(x.safety!=='Clear')return
 const p=dialog(x.appliance+' photo checklist')
 element('p','Only if already safe and visible. Attach manually in your chosen app. Nothing here uploads or saves photos.',p)
 const specific={Fridge:'Visible frost or ice',Oven:'Visible door damage','Washing machine':'Visible water marks','Air conditioner':'Visible ice or water marks'}
 const photos=element('input',undefined,element('label','Preview one local photo (cleared on close)',p))
 photos.type='file';photos.accept='image/jpeg,image/png,image/webp'
 const image=element('img',undefined,p);image.alt='Local preview';image.hidden=true
 let url
 function clear(){if(url)URL.revokeObjectURL(url);image.removeAttribute('src');image.hidden=true}
 photos.onchange=()=>{clear();const f=photos.files[0];if(f&&['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<=10000000){url=URL.createObjectURL(f);image.src=url;image.hidden=false}else say('Choose a JPEG, PNG or WebP up to 10 MB.')}
 modal.addEventListener('close',()=>{clear();photos.value=''}, {once:true})
 const list=element('ul',undefined,p)
 for(const item of ['Whole appliance','Visible brand and model label','Display or error code','Controls and settings','Access space',specific[x.appliance],/leak|water/i.test(x.symptom)?'Visible leak area':/cool|ice/i.test(x.symptom)?'Temperature display or visible frost':'Visible damage'])element('li',item,list)
}
const key='fixfirst.v1'
function migrate(data){
 if(data&&Object.keys(data).length===23&&Object.keys(blank).slice(0,23).every(k=>Object.hasOwn(data,k)))return {...blank,...data}
 return data
}
function storage(action){
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(rows))throw Error()
  for(const row of rows){row.data=validate(migrate(row.data));if(typeof row.id!=='string')throw Error()}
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
   const data=validate(migrate(parsed.data))
   if(modal.open&&file.isConnected&&discard()){load(data);dirty=true;render(data);say('Imported for review. Save to keep it.')}
  }catch{say('Invalid case. Choose an unmodified FixFirst JSON export.');file.value=''}
 }
 storage(rows=>{
  const search=element('input',undefined,element('label','Find by model or symptom',p))
  const filter=element('select',undefined,element('label','Filter by verdict',p))
  filter.add(new Option('All verdicts',''))
  for(const code in titles)filter.add(new Option(titles[code],code))
  const count=element('p','',p)
  const items=[]
  function update(){
   for(const item of items)item.hidden=!(item.textContent.toLowerCase().includes(search.value.toLowerCase())&&(!filter.value||filter.value===item.dataset.code))
   count.textContent=rows.length?items.filter(i=>!i.hidden).length+' matching cases':'No saved cases yet. Save a ticket to find it here.'
  }
  search.oninput=filter.onchange=update
  for(const {data,id} of rows){
   const item=element('section',undefined,p);items.push(item);item.dataset.code=decide(data).code
   element('small',titles[item.dataset.code],item)
   element('p',data.appliance+' · '+data.model+' · '+data.symptom,item)
   const row=buttons(item)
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
  update()
 })
}
//INIT
if(location.protocol!=='file:'){
 const manifest=element('link');manifest.rel='manifest';manifest.href='manifest.webmanifest';document.head.append(manifest)
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('offline').textContent='Offline files ready.').catch(()=>$('offline').textContent='Offline cache unavailable.')
}
let step=0
ticket.parentElement.prepend(ticket)
$('controls').before($('back'))
const sections=['first','fault','costs','report']
const shapes=['M14 4h36v56H14zM14 26h36M21 13v7m0 13v9','M9 5h46v54H9zM9 18h46M17 11h7M32 24a14 14 0 1 0 .1 0','M4 11h56v26H4zM10 30h44M16 45l-4 9m20-9v12m16-12 4 9','M7 6h50v52H7zM15 23h34v26H15zM16 14h3m10 0h3m10 0h3']
const cards=Object.keys(lives).map((name,i)=>{
 const b=button($('cards'),name,()=>{$('appliance').value=name;changed('appliance')})
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',shapes[i]);svg.append(path);b.prepend(svg);return b
})
$('appliance').parentElement.hidden=true
for(const k of ['symptom','started','errorCode','access'])$('observations').append($(k).parentElement)
$('observations').append(hazardList,$('safety').parentElement)
for(const text of ['Not cooling','No power','Noisy','Leaking','Not heating','Not spinning']){
 button($('chips'),text,()=>{const s=$('symptom');s.value=(s.value?s.value+', ':'')+text;changed('symptom');s.focus()})
}
function changed(k){$(k).dispatchEvent(new Event('input',{bubbles:true}))}
const slots=['','B','C']
const editors=slots.map((suffix,i)=>{
 const details=element('details',undefined,$('comparison'))
 const title=element('summary','',details)
 const group=element('div',undefined,details);group.className='fields'
 for(const k of quoteKeys)group.append($(k+suffix).parentElement)
 const actions=buttons(details)
 if(i)button(actions,'Use this quote',()=>{
  for(const k of quoteKeys){
   const a=$(k),b=$(k+suffix);[a.value,b.value]=[b.value,a.value]
  }
  changed('quote');editors[0].details.open=true;editors[0].title.focus();say('Selected quote moved to the first slot.')
 })
 button(actions,'Remove quote',()=>{
  if(confirm('Clear this quote?')){for(const k of quoteKeys)$(k+suffix).value='';changed('quote');title.focus()}
 })
 return {details,title}
})
editors[0].details.open=false
const compare=element('section')
function compareQuotes(){
 compare.replaceChildren()
 const x=read()
 slots.forEach((suffix,i)=>{
  const get=k=>x[k+suffix]
  const missing=quoteKeys.filter(k=>!get(k)).map(k=>fields[k][0].replace(' (optional)',''))
  let total='No total'
  try{if(get('quote'))total=money(cents(get('quote')),x.currency)}catch{total='Check total'}
  const name=get('technician')||'Quote '+(i+1)
  editors[i].title.textContent=i?'Additional repair quote '+(i+1)+(get('quote')?' · '+total:''):'Repair quote (optional)'+(get('quote')?' · '+total:'')
  if(missing.length===quoteKeys.length)return
  element('strong',name+' · '+total,compare)
  element('p',quoteKeys.slice(1,-1).filter(get).map(k=>fields[k][0]+' '+get(k)).join(' · '),compare)
  element('p',missing.length?'Missing: '+missing.join(', '):'All fields supplied. Confirm the scope and terms.',compare)
 })
 element('p','The first quote drives the ticket. Compare coverage, timing and fees as well as price. Breakdown amounts are included in the total.',compare)
}
const optional=fold($('costs'),'Delivery, installation, disposal & savings')
optional.append($('extras'))
$('costs').insertBefore(optional,$('comparison'))
const checklist=element('details',undefined,$('costs'))
element('summary','Replacement checklist',checklist)
for(const name of ['Confirm delivered price and access','Confirm installation and warranty','Confirm old appliance removal and disposal']){
 const l=element('label',name,checklist);const c=element('input',undefined,l);c.type='checkbox';l.prepend(c)
}
element('p','Checks are temporary. Enter optional annual energy and water savings together in your case currency.',checklist)
function showStep(){
 const x=read(),unsafe=x.safety&&x.safety!=='Clear'
 sections.forEach((id,i)=>{
  $(id).hidden=i!==step
  const li=$('steps').children[i]
  if(i===step)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')
 })
 cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===$('appliance').selectedIndex)))
 $('back').hidden=!step
 $('calculate').hidden=(!!unsafe&&step===1)||step===3
 $('controls').hidden=step===3
 ticket.hidden=step!==3
 $('warning').hidden=step!==1
 $('calculate').textContent='Continue →'
 $('files').hidden=true
 $('photos').hidden=true
 $('examples').hidden=step!==0
 document.querySelector('h1').hidden=step!==0
 if(step===2)compareQuotes()
}
function go(n){
 step=n;resetView();showStep()
 const dest=$(sections[n]);dest.tabIndex=-1;dest.focus({preventScroll:true});$('steps').scrollIntoView()
}
$('back').onclick=()=>go(step===3&&($('warranty').value==='Covered'||$('safety').value!=='Clear')?1:step-1)
function advance(e){
 e.preventDefault()
 if(step===3)return
 const x=read()
 if(step===0){
  try{if(cents(x.age)>10000n)throw Error()}catch{$('error').textContent='Enter age from 0 to 100 years.';$('age').focus();return}
  for(const k of ['warranty','repairs'])if(!x[k]){$('error').textContent='Choose '+fields[k][0].toLowerCase()+'.';$(k).focus();return}
  go(1);return
 }
 if(step===1){
  for(const k of ['symptom','started','safety'])if(!x[k]){$('error').textContent='Complete '+fields[k][0]+'.';$(k).focus();return}
  if(x.safety!=='Clear')return
  if(x.warranty!=='Covered'){go(2);return}
 }
 const data=checked()
 if(data){render(data);$('steps').scrollIntoView();ticket.focus({preventScroll:true})}
}
function analytics(x,r,fmt){
 const root=fold($('report'),'What-if calculator & outlook')
 element('h2','What if the quote changes?',root)
 const custom=element('input',undefined,element('label','Try any repair amount ('+x.currency+')',root))
 custom.id='scenario';custom.inputMode='decimal';custom.value=x.quote
 custom.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()})
 custom.oninput=()=>{
  try{
   const quote=custom.value.trim()
   const amount=cents(quote)
   draw({amount,code:decide({...x,quote}).code})
  }catch{out.textContent='Use a positive amount or zero, with up to two decimals and no commas.'}
 }
 const out=element('div',undefined,root);out.setAttribute('aria-live','polite')
 const controls=buttons(root)
 const scenarios=r.range?[r.range[0],{amount:r.quote,code:r.code},r.range[1]]:[]
 function draw(v){
  out.replaceChildren()
  const pair=element('div',undefined,out);pair.className='pair'
  for(const [name,value] of [['Repair',v?fmt(v.amount):'Pending'],['Replace',fmt(r.total)]]){
   const box=element('div',undefined,pair);element('small',name,box);element('strong',value,box)
  }
  if(v)element('h3',titles[v.code]+' · '+divide(v.amount*100n,r.total)+'% of replacement',out)
  for(const [label,n,d] of [['Quote · 30% / 50% thresholds',v?.amount||0n,r.total],['Age · '+x.age+' of '+x.life+' years',r.age,r.life]]){
   if(!v&&d===r.total&&label.startsWith('Quote'))continue
   const bar=element('progress',undefined,element('label',label,out));bar.max=100;bar.value=Math.min(100,Number(divide(n*100n,d)))
  }
  element('p','Repair per remaining year · '+(v&&r.left?fmt(divide(v.amount*100n,r.left)):'Unavailable'),out)
  for(const [i,b] of [...controls.children].entries())b.setAttribute('aria-pressed',String(scenarios[i]===v))
 }
 scenarios.forEach((v,i)=>button(controls,['−20%','Quoted','+20%'][i],()=>{custom.value=String(v.amount/100n)+'.'+String(v.amount%100n).padStart(2,'0');draw(v)}))
 draw(scenarios[1])
 element('p',r.range?'Try a scenario above. The job ticket and outlook keep your selected quote.':'This estimate does not change your case.',root)
 element('h3','Planning outlook',root)
 element('p','Upfront repair vs full replacement less annual energy / water savings of '+fmt(cents(x.saving||'0'))+'. No further repairs, price changes or resale value assumed. Estimates only.',root)
 for(const n of [1,3,5]){
  const values=outlook(x,n)
  element('p',n+' yr · '+(values?values.map(fmt).join(' vs '):'Incomplete — '+(x.quote?'planning life ends sooner. Later replacement excluded.':'quote needed.')),root)
 }
}

function fold(parent,title){
 const details=element('details',undefined,parent)
 element('summary',title,details)
 return details
}
function render(x){
 renderTicket(x)
 const code=decide(x).code,root=$('report')
 if(code==='S'){
  ticket.querySelector('p').textContent=stop
  return
 }
 const [actions,extra,links]=ticket.querySelectorAll('.buttons')
 const recommendation=ticket.querySelector('p:last-of-type')
 if(code!=='W'){
  const math=fold(root,'Full maths & decision rules')
  math.id='math'
  const rules=ticket.querySelector('details')
  math.append(ticket.querySelector('table'),ticket.querySelector('.limit'),...[...rules.querySelectorAll('p')])
  rules.remove()
  root.prepend(math)
  const quotes=fold(root,'Compare technician quotes')
  compareQuotes();quotes.append(compare)
  button(quotes,'Edit or select quotes',()=>go(2))
 }
 const briefPanel=fold(root,'Edit brief, share & photo checklist')
 briefPanel.id='brief'
 if(code!=='W')briefPanel.append(recommendation)
 const draft=element('textarea',undefined,element('label','Technician brief',briefPanel))
 draft.rows=8;draft.value=brief(x)
 const sync=()=>ticket.querySelector('.print').textContent=draft.value
 draft.oninput=sync
 button(briefPanel,'Draft quote clarification',()=>{
  draft.value+='\nCould you clarify '+(x.technician||'this quote')+' ('+(x.quote?money(cents(x.quote),x.currency):'total pending')+')? Please confirm '+(quoteKeys.slice(1,-1).filter(k=>!x[k]).map(k=>fields[k][0]).join(', ')||'the terms in writing')+'.'
  sync();draft.focus()
 })
 briefPanel.append(actions,extra)
 button(briefPanel,'Photo checklist',()=>$('photos').click())
 const files=fold(root,'Save, export & print')
 files.id='storage'
 button(files,'Save case',()=>$('save').click())
 button(files,'Export JSON',()=>$('export').click())
 files.append(actions.lastElementChild)
 if(links)files.append(links)
 button(ticket,code==='Q'?'Prepare quote request':code==='W'?'Prepare provider brief':'Review technician brief',()=>{
  briefPanel.open=true;draft.focus();draft.scrollIntoView({block:'center'})
 },'mainAction '+code)

}
const examples=element('div',undefined,document.querySelector('.intro'));examples.id='examples';examples.append($('example'))
const samples=button($('examples'),'Six examples',()=>{
 const panel=dialog('Fictional examples')
 for(const [code,patch] of Object.entries({R:{},X:{age:'11',quote:'145000'},B:{quote:'110000'},W:{warranty:'Covered'},Q:{quote:''},S:{safety:'Smoke'}})){
  button(panel,titles[code],()=>{
   if(!discard())return
   const data={...blank,model:'Double-door fridge',age:'3',warranty:'Expired',repairs:'0',symptom:'Not cooling, motor runs constantly',started:'Yesterday',safety:'Clear',quote:'50000',price:'285000',...patch}
   load(data);dirty=true;render(data);$('steps').scrollIntoView()
  })
 }
})
load(blank)

