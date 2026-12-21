'use strict'
const $=id=>document.getElementById(id)
const form=$('worksheet'), ticket=$('ticket'), modal=document.querySelector('dialog')
const lives={Fridge:'12','Washing machine':'10','Air conditioner':'12',Oven:'15'}
const risks=['','Clear','Gas smell','Smoke','Sparks','Burning smell','Shock or tingling','Water reaching electrical parts','Repeated breaker trips','Refrigerant hiss or leak signs','Damaged power cord or plug','Other danger or unsure']
const stop='Stop using the appliance. Contact a qualified professional or the relevant emergency or utility service where appropriate.'
const titles={S:'Safety stop',W:'Warranty first',Q:'Get a quote first',R:'Repair likely',B:'Borderline — get a second quote',X:'Replace likely'}
const next={W:'Check your own warranty documents and contact your provider before approving work.',Q:'Request an itemised fixed quote before deciding.',R:'Confirm the fixed price and repair warranty before deciding.',B:'Compare a second written quote, including fees and warranty.',X:'Compare delivered prices and confirm removal of the old appliance before deciding.'}
const fields={
 appliance:['Appliance',['',...Object.keys(lives)]],model:['Brand / model (optional)'],
 age:['Age in years','decimal'],warranty:['Warranty',['','Expired','Covered','Unsure']],
 repairs:['Major repairs in past 2 years',['','0','1','2 or more']],urgency:['Needed',['','Today','This week','Flexible']],
 symptom:['Main symptom','text',1],started:['When did it start?'],errorCode:['Error code (optional)'],
 safety:['Any warning signs? Check the full list.',risks,1],
 access:['Access notes (optional)','text',1],
 currency:['Currency',['','LKR','USD','EUR','GBP','INR','AUD']],life:['Planning life (years, estimate)','decimal'],
 quote:['Total repair quote (optional)','decimal'],price:['Replacement price','decimal'],
 delivery:['Delivery','decimal'],install:['Installation','decimal'],disposal:['Disposal','decimal'],
 callout:['Callout','decimal'],parts:['Parts','decimal'],labour:['Labour','decimal'],months:['Repair warranty (months)','numeric'],saving:['Annual energy / water saving','decimal']
}
const quoteKeys=['quote','callout','parts','labour','months','timing','notes','technician']
Object.assign(fields,{technician:['Technician label'],timing:['Completion time'],notes:['Quote notes','text',1]})
for(const suffix of ['B','C'])for(const k of quoteKeys)fields[k+suffix]=fields[k]
fields.ack=['I checked the unusually high annual saving',['','yes'],1]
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
 const group=key==='ack'?'extras':key==='currency'||key==='life'||['price','quote'].includes(key)?'prices':amounts.includes(key)||key==='months'?'extras':'info'
 const l=element('label',label,$(group))
 if(wide)l.className='wide'
 const select=Array.isArray(type)
 const input=element(select?'select':'input',undefined,l)
 input.id=input.name=key
 if(['age','symptom','warranty','repairs','started','safety','life','price','urgency','currency'].includes(key))input.setAttribute('aria-required','true')
 if(key==='safety')input.setAttribute('aria-describedby','hazards')
 if(select)for(const value of type)input.add(new Option(value==='yes'?'Yes, I confirm':value==='Clear'?'None of these signs':value||'Choose…',value))
 else {input.inputMode=type||'text'}
 if(group==='extras')input.placeholder='Optional'
}
const hazardList=element('div',risks.slice(2).join(' · '))
hazardList.className='wide';hazardList.id='hazards'
$('safety').parentElement.before(hazardList)
const read=()=>Object.fromEntries(Object.keys(fields).map(k=>[k,$(k).value]))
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
const starts=['Today','Yesterday','This week','This month','Longer','Unsure']
const times=['Today','Tomorrow','This week','Next week','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Unsure']
for(const [k,list] of [['started',starts],...['','B','C'].map(s=>['timing'+s,times])]){
 const options=element('datalist',undefined,form);options.id=k+'Options'
 for(const choice of list)options.append(new Option(choice,choice))
 $(k).setAttribute('list',options.id)
 $(k).placeholder=k==='started'?'Today or YYYY-MM-DD':'e.g. 2 days'
}
const stages=[['appliance','model','age','warranty','repairs','urgency'],['symptom','started','errorCode','access','safety']]
stages.push(Object.keys(fields).filter(k=>!stages.flat().includes(k)))
$('currency').options[0].textContent='Choose currency (LKR first)'
const touched=new Set()
const illegal=/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u
const words=new Intl.Segmenter(undefined,{granularity:'word'})
function meaningful(v,max){
 return v.length<=max&&!illegal.test(v)&&! /^(?:(?:abc|test|xyz|asdf|123)[\s.!?]*)+$/i.test(v)&& (v.match(/\p{L}/gu)||[]).length>=2
}
function normalizeMoney(v){
 if(!/^(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,2})?$/.test(v))throw Error('Use up to 12 digits, no minus sign and at most two decimals.')
 return v.replaceAll(',','')
}
function dateOK(v){
 if(!/^[1-9]\d{3}-\d\d-\d\d$/.test(v))return false
 const d=new Date(v+'T00:00:00')
 return d<=new Date()&&d.getDate()===Number(v.slice(-2))
}
function audit(raw,active=false){
 const x={...raw},errors={}
 const fail=(k,msg)=>errors[k]??=msg
 const skip=x.warranty==='Covered'||x.safety!=='Clear'
 if(active&&skip)for(const k of stages[2])x[k]=''
 for(const [k,[label,choices]] of Object.entries(fields)){
  if(typeof x[k]!=='string'||illegal.test(x[k])||x[k].length>500){fail(k,'Remove control characters or excess text.');x[k]=''}
  x[k]=x[k].trim()
  if(Array.isArray(choices)&&(!choices.includes(x[k])||(!x[k]&&k!=='ack'&&!(skip&&k==='currency'))))fail(k,'Choose '+label.toLowerCase()+'.')
 }
 if(!/^\d{1,2}(\.\d)?$/.test(x.age)||Number(x.age)>50)fail('age','Enter 0–50 years with at most one decimal.')
 if((!skip||x.life)&&(!/^\d{1,2}(\.\d{1,2})?$/.test(x.life)||Number(x.life)<5||Number(x.life)>25))fail('life','Enter 5–25 years, up to two decimals.')
 if(x.model&&(!/^[\p{L}\p{M}\p{N} /-]{2,60}$/u.test(x.model)||(x.model.match(/[\p{L}\p{N}]/gu)||[]).length<2))fail('model','Use 2–60 letters or digits with spaces, / or -.')
 const parts=[...words.segment(x.symptom)].filter(w=>w.isWordLike&&/\p{L}/u.test(w.segment))
 if(!meaningful(x.symptom,180)||(!['Noisy','Leaking'].includes(x.symptom)&&parts.length<2))fail('symptom','Choose a symptom or describe it in two words or more, up to 180 characters.')
 if(!starts.includes(x.started)&&!dateOK(x.started))fail('started','Choose Today, Yesterday, This week, This month, Longer, Unsure or a past or current date (YYYY-MM-DD).')
 if(x.errorCode&&!/^(?=.*[\p{L}\p{N}])[\p{L}\p{N}-]{1,20}$/u.test(x.errorCode))fail('errorCode','Use up to 20 letters, digits or hyphens.')
 if(x.access&&!meaningful(x.access,180))fail('access','Describe access in up to 180 characters.')
 const values={}
 for(const k of amounts){
  values[k]=0n
  if(x[k])try{x[k]=normalizeMoney(x[k]);values[k]=cents(x[k])}catch(e){fail(k,e.message)}
 }
 if((!skip||x.price)&&!values.price)fail('price','Enter a replacement price above zero.')
 if(values.saving>values.price&&x.ack!=='yes')fail('ack','Confirm the annual saving exceeds the replacement price.')
 for(const s of slots){
  const q='quote'+s,v=k=>x[k+s]
  if(!v('quote')&&quoteKeys.some(v))fail(q,'Enter the total or clear these quote details.')
  if(v('quote')&&!values[q])fail(q,'Use a positive total or leave the quote blank.')
  if(values['parts'+s]+values['labour'+s]+values['callout'+s]>values[q])fail(q,'The breakdown exceeds this total. Check fees, parts and labour.')
  if(v('months')&&(!/^\d{1,3}$/.test(v('months'))||Number(v('months'))>120))fail('months'+s,'Enter 0–120 whole months.')
  if(v('timing')&&!times.includes(v('timing'))&&!/^[1-9]\d{0,2} (hours?|days?|weeks?|months?)$/i.test(v('timing')))fail('timing'+s,'Choose a time or enter a duration like 2 days.')
  for(const [k,max] of [['technician',60],['notes',180]])if(v(k)&&!meaningful(v(k),max))fail(k+s,'Use meaningful text up to '+max+' characters.')
 }
 return {x,errors,high:values.saving>values.price}
}
function validate(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==Object.keys(fields).length||!Object.keys(fields).every(k=>Object.hasOwn(raw,k)))throw Error('Invalid structure')
 const {x,errors}=audit(raw)
 if(Object.keys(errors).length)throw Error(Object.values(errors)[0])
 return x
}
let errorSerial=0
function inline(input,message){
 if(!message&&!input.dataset.err)return
 if(!input.dataset.err){
  const hint=element('span');hint.id='issue'+(++errorSerial);hint.className='issue';hint.hidden=true
  const anchor=(input.parentElement===$('cards')?$('cards'):input);anchor.after(hint);input.dataset.err=hint.id
  input.setAttribute('aria-describedby',((input.getAttribute('aria-describedby')||'')+' '+hint.id).trim())
 }
 const hint=$(input.dataset.err)
 hint.hidden=!message;hint.textContent=message?'! '+message:''
 input.setAttribute('aria-invalid',String(Boolean(message)))
}
function refresh(submit=false){
 const {x,errors,high}=audit(read(),true)
 $('ack').parentElement.hidden=!high
 if(high)$('ack').parentElement.firstChild.textContent='Confirm annual savings of '+x.saving+' exceed the replacement price of '+(x.price||'0')+'.'
 const keys=stages[step]||[]
 const wrong=keys.filter(k=>errors[k])
 for(const k of keys){
  if(submit)touched.add(k)
  if(touched.has(k))inline(k==='appliance'?cards[0]:$(k),errors[k])
 }
 if(submit&&wrong.length){
  $('error').textContent='Check '+wrong.length+' highlighted field'+(wrong.length===1?'':'s')+'.'
  const input=wrong[0]==='appliance'?cards[0]:$(wrong[0])
  const details=input.closest('details');if(details)details.open=true
  input.focus();input.scrollIntoView({block:'center'})
  return
 }
 return x
}
function checked(){
 const {errors,x}=audit(read(),true)
 if(Object.keys(errors).length||x.safety!=='Clear')return
 return x
}
form.addEventListener('focusout',e=>{
 const k=e.target.id
 if(Object.hasOwn(fields,k)){touched.add(k);refresh()}
})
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
 touched.clear();form.querySelectorAll('[data-err]').forEach(n=>inline(n,''))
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
 if(['price','saving','currency','delivery','install','disposal'].includes(e.target.id))$('ack').value=''
 dirty=true;resetView();showStep()
}
$('fresh').onclick=()=>{if(discard()){load(blank);cards[0].focus();say('New unsaved case')}}
$('example').onclick=()=>{
 if(!discard())return
 load({...blank,appliance:'Fridge',currency:'LKR',model:'Double-door fridge',age:'11',warranty:'Expired',repairs:'0',urgency:'This week',symptom:'Not cooling, motor runs constantly',started:'Yesterday',safety:'Clear',quote:'145000',price:'285000'})
 dirty=true;render(read())
 ticket.querySelector('.strip small').textContent='Example · '+$('number').textContent
 if(matchMedia('(max-width:900px)').matches)ticket.scrollIntoView()
}
function brief(x){
 const q=x.warranty==='Covered'?'Check coverage first':x.quote?money(cents(x.quote),x.currency):'Requested in '+x.currency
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
function briefError(v){
 return meaningful(v.replace(/\r?\n/g,' '),4000)&&v.length<=4000?'':'Enter a meaningful brief up to 4,000 characters. Use line breaks only.'
}
function checkDraft(){
 const area=document.querySelector('#report textarea')
 if(!area||!checked())return false
 const msg=briefError(area.value)
 inline(area,msg)
 if(msg){area.closest('details').open=true;area.focus()}
 return !msg
}
function handoff(x,provider,draft=document.querySelector('#report textarea')?.value??brief(x)){
 if(!checkDraft())return
 const p=dialog('Review '+provider+' brief')
 element('p',provider==='local'?'Copy or download locally. No photos attached.':'Opening shares this text with '+provider+'. Attach photos manually.',p)
 const area=element('textarea',undefined,element('label','Brief to share',p))
 area.rows=7;area.value=draft
 let text,recipient,name
 const phone=provider==='WhatsApp'
 const tests=new Map([[area,()=>briefError(area.value)]])
 if(provider!=='local'){
  name=element('input',undefined,element('label','Recipient name (optional greeting)',p))
  name.id='recipientName';name.autocomplete='off'
  tests.set(name,()=>name.value&&(!meaningful(name.value.trim(),60)||! /^(?=.*\p{L})[\p{L}\p{M} .’'-]+$/u.test(name.value))?'Enter a name up to 60 characters.':'')
  recipient=element('input',undefined,element('label',phone?'Phone with country code (optional)':'Technician email (optional)',p))
  recipient.type=phone?'tel':'email';recipient.autocomplete='off'
  tests.set(recipient,()=>{
   const v=recipient.value
   if(!v)return ''
   if(phone)return /^\+?[1-9]\d{6,14}$/.test(v)?'':'Use 7–15 digits with country code and an optional leading +.'
   return recipient.validity.valid&&v.length<=254&&v.split('@')[0].length<=64&&!/(^\.|\.\.|\s|\.@)/.test(v)&&/@[^@]+\.[a-z]{2,63}$/i.test(v)?'':'Enter a valid email such as tech@example.org.'
  })
 }
 const greeting=element('p','',p)
 for(const [node,check] of tests){
  node.onblur=()=>inline(node,check())
  node.oninput=()=>{
   if(node.dataset.err)inline(node,check())
   greeting.textContent=name?.value?'Greeting added before the brief: Hello '+name.value.trim()+',':''
  }
 }
 function ready(){
  if(!checked())return false
  for(const [node,check] of tests){
   const msg=check();inline(node,msg)
   if(msg){node.focus();return false}
  }
  text=(name?.value?'Hello '+name.value.trim()+',\n':'')+area.value
  return true
 }
 const row=buttons(p)
 if(provider!=='local')button(row,'Open '+provider,()=>{
  if(!ready())return
  const to=encodeURIComponent(recipient.value),body=encodeURIComponent(text)
  const url=phone?'https://wa.me/'+recipient.value.replace(/^\+/,'')+'?text='+body:provider==='Gmail'?'https://mail.google.com/mail/?view=cm&fs=1&to='+to+'&su=Appliance%20quote&body='+body:'mailto:'+to+'?subject=Appliance%20quote&body='+body
  say('Open requested. Nothing sent by FixFirst. If it fails, copy or download below.')
  window.open(url,'_blank','noopener,noreferrer')
 },'green')
 button(row,'Copy brief',async()=>{
  if(!ready())return
  try{await navigator.clipboard.writeText(text);say('Brief copied.')}
  catch{area.focus();area.select();say('Copy unavailable. Copy the selected text or download it.')}
 })
 button(row,'Download text',()=>ready()&&download('brief.txt',text))
 button(row,'Download Markdown',()=>ready()&&download('brief.md','# Appliance quote\n\n'+text.split('\n').map(s=>'    '+s).join('\n'),'text/markdown'))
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
  if(!checkDraft())return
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
   if(checkDraft()&&confirm('Send the model “'+x.model+'” to Google for a '+term+' search? Compatibility and availability are unverified.')){
    window.open('https://www.google.com/search?q='+encodeURIComponent(x.model+' '+term),'_blank','noopener,noreferrer');say('Search requested. Check your pop-up settings if blocked.')
   }
  })
 }
}
form.onsubmit=advance
$('photos').onclick=()=>{
 const x=read()
 if(x.safety!=='Clear'||!checked())return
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
 if(data&&Object.keys(data).length===Object.keys(blank).length-1&&Object.keys(blank).every(k=>k==='ack'||Object.hasOwn(data,k)))return {...data,ack:''}
 if(data&&Object.keys(data).length===23&&Object.keys(blank).slice(0,23).every(k=>Object.hasOwn(data,k)))return {...blank,...data}
 return data
}
function storage(action){
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(rows))throw Error()
  const valid=[]
  for(const row of rows){
   try{const data=validate(migrate(row.data));if(typeof row.id==='string')valid.push({id:row.id,data})}catch{}
  }
  if(valid.length!==rows.length)say('Some older records need correction. Their original data remains in this browser.')
  action(valid)
 }catch{say('Local cases unavailable. Export JSON to keep your work.')}
}
function write(rows){
 const preserved=JSON.parse(localStorage.getItem(key)||'[]').filter(row=>{
  try{validate(migrate(row.data));return typeof row.id!=='string'}catch{return true}
 })
 localStorage.setItem(key,JSON.stringify([...rows,...preserved]))
}
$('save').onclick=()=>{
 const data=checked();if(!data)return
 storage(rows=>{
  const id=current||crypto.randomUUID()
  write([{data,id},...rows.filter(r=>r.id!==id)])
  touched.clear();form.querySelectorAll('[data-err]').forEach(n=>inline(n,''))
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
  try{if(get('quote'))total=money(cents(normalizeMoney(get('quote'))),x.currency)}catch{total='Check total'}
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
 cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===$('appliance').selectedIndex)))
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
 refresh()
}
function go(n){
 step=n;resetView();showStep()
 const dest=$(sections[n]);dest.tabIndex=-1;dest.focus({preventScroll:true});$('steps').scrollIntoView()
}
$('back').onclick=()=>go(step===3&&($('warranty').value==='Covered'||$('safety').value!=='Clear')?1:step-1)
function advance(e){
 e.preventDefault()
 if(step===3)return
 if(step===1&&$('safety').value&&$('safety').value!=='Clear')return
 const x=refresh(true)
 if(!x)return
 if(step===0||step===1&&x.warranty!=='Covered'){go(step+1);return}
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
   const quote=normalizeMoney(custom.value.trim());if(!cents(quote))throw Error();inline(custom,'')
   const amount=cents(quote)
   draw({amount,code:decide({...x,quote}).code})
  }catch{out.replaceChildren();inline(custom,'Enter a positive quote with up to two decimals.')}
 }
 const out=element('div',undefined,root);out.setAttribute('aria-live','polite')
 const controls=buttons(root)
 const scenarios=r.range?[r.range[0],{amount:r.quote,code:r.code},r.range[1]]:[]
 function draw(v){
  inline(custom,'')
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
 x=validate(x)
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
 draft.onblur=()=>inline(draft,briefError(draft.value))
 draft.oninput=()=>{sync();if(draft.dataset.err)draft.onblur()}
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
   const data={...blank,appliance:'Fridge',currency:'LKR',urgency:'This week',model:'Double-door fridge',age:'3',warranty:'Expired',repairs:'0',symptom:'Not cooling, motor runs constantly',started:'Yesterday',safety:'Clear',quote:'50000',price:'285000',...patch}
   load(data);dirty=true;render(data);$('steps').scrollIntoView()
  })
 }
})
load(blank)

