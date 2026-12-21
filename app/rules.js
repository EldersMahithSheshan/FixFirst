'use strict'
function cents(value){
 if(!/^\d{1,12}(\.\d{1,2})?$/.test(value))throw Error('Enter a non-negative amount with up to two decimals.')
 const [units,fraction='']=value.split('.')
 return BigInt(units)*100n+BigInt(fraction.padEnd(2,'0'))
}
function money(value,currency,locale='en-GB'){
 const separator=new Intl.NumberFormat(locale).formatToParts(1.1).find(x=>x.type==='decimal').value
 if(value<0n)return '−'+money(-value,currency,locale)
 return currency+' '+(value/100n).toLocaleString(locale)+(value%100n?separator+String(value%100n).padStart(2,'0'):'')
}
function divide(n,d){return (2n*n+d)/(2n*d)}
function decide(x){
 if(x.safety!=='Clear')return {code:'S'}
 if(x.warranty==='Covered')return {code:'W'}
 const life=cents(x.life), age=cents(x.age)
 if(age>10000n||life<100n||life>10000n)throw Error('Check age and planning life')
 const total=['price','delivery','install','disposal'].reduce((sum,k)=>sum+cents(x[k]||'0'),0n)
 if(!cents(x.price))throw Error('Replacement must be positive')
 const repeat=parseInt(x.repairs,10)>=2
 function classify(q){
  if(q*2n>=total||(age*100n>=life*85n&&q*10n>=total*3n)||(repeat&&q*4n>=total))return 'X'
  return !repeat&&age*5n<=life*3n&&q*10n<=total*3n?'R':'B'
 }
 const result={total,limit:total*3n/10n,age,life,left:age<life?life-age:0n,repeat}
 if(!x.quote)return {...result,code:'Q'}
 const quote=cents(x.quote)
 return {...result,quote,code:classify(quote),range:[4n,6n].map(scale=>{
  const amount=divide(quote*scale,5n)
  return {amount,code:classify(amount)}
 })}
}
if(typeof module!=='undefined')module.exports={decide,cents,money}
function outlook(x,n){
 const r=decide(x),years=BigInt(n)
 if(r.quote===undefined||r.left<100n*years||r.life<100n*years)return null
 return [r.quote,r.total-cents(x.saving||'0')*years]
}
if(typeof module!=='undefined')module.exports.outlook=outlook
