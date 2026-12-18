const assert=require('node:assert/strict')
const {decide,cents,money}=require('../app/rules.js')
const base={age:'6',life:'10',repairs:'0',safety:'Clear',warranty:'Expired',price:'100',quote:'30'}
const d=x=>decide({...base,...x})
for(const [key,values,expected,extra] of [
 ['quote',['29.99','30','30.01'],'RRB'],['quote',['49.99','50','50.01'],'BXX'],
 ['age',['5.99','6','6.01'],'RRB'],['age',['8.49','8.5','8.51'],'BXX'],
 ['quote',['24.99','25','25.01'],'BXX',{repairs:'2'}],
 ['quote',['29.99','30','30.01'],'BXX',{age:'9'}],
 ['quote',['0','20',''],'RRQ'],['life',['9','10','11'],'BRR']
]){
 const actual=values.map(v=>d({...extra,[key]:v}).code).join('')
 assert.equal(actual,expected);console.log(key,values,extra,actual)
}
for(const safety of ['Gas','Smoke','Sparks','Water','Shock','Cord','Breaker','Hiss','Burning']){
 assert.deepEqual(d({safety,warranty:'Covered',price:''}),{code:'S'})
}
assert.equal(d({warranty:'Covered',quote:''}).code,'W')
assert.equal(d({quote:''}).limit,3000n)
assert.equal(d({delivery:'1',install:'2',disposal:'3'}).total,10600n)
assert.deepEqual(d({}).range.map(x=>[x.amount,x.code]),[[2400n,'R'],[3600n,'B']])
for(const x of ['-1','0.001','1e4','1,200','NaN',''])assert.throws(()=>cents(x))
for(const x of [{price:'0'},{life:'0'},{age:'-1'},{age:'101'},{delivery:'-1'}])assert.throws(()=>d(x))
assert.equal(money(8550000n,'LKR'),'LKR 85,500')
assert.equal(money(123456789n,'EUR','de-DE'),'EUR 1.234.567,89')
assert.equal(cents('0.10')+cents('0.20'),30n)
const fridge=d({price:'285000',quote:'145000',age:'11',life:'12'})
assert.equal(fridge.code,'X');assert.equal(fridge.limit,8550000n)
console.log('safety, warranty, unknown quote, totals, sensitivity, invalid values, money, fridge OK')
assert.equal(d({repairs:'2 or more',quote:'25'}).code,'X')
assert.equal(d({age:'12'}).left,0n)
assert.equal(d({age:'0',quote:'0'}).code,'R')
console.log('Form repeat label, exhausted life and zero age OK')
