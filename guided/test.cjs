const {decide,outlook}=require('../app/rules.js'),a=require('node:assert/strict')
const x={age:'11',life:'12',price:'285000',quote:'145000',safety:'Clear',saving:'1200'}
for(const safety of ['',undefined,'Smoke'])a.deepEqual(decide({...x,safety}),{code:'S'})
a.deepEqual(outlook(x,1),[14500000n,28380000n])
for(const n of [3,5])a.equal(outlook(x,n),null)
a.equal(outlook({...x,quote:''},1),null)
a.equal(outlook({...x,safety:'Smoke'},1),null)
a.equal(decide({...x,quote:'71250',repairs:'2 or more'}).code,'X')
console.log('incomplete safety, outlook limits, repeat precedence OK')
