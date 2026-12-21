()=>{
 const base={...blank,appliance:'Fridge',age:'11',warranty:'Expired',repairs:'0',urgency:'Today',symptom:'Not cooling',started:'Today',safety:'Clear',currency:'LKR',price:'285000',quote:'145000'}
 const rows=[]
 function test(patch,valid){
  let ok=true
  try{validate({...base,...patch})}catch{ok=false}
  if(ok!==valid)throw Error(JSON.stringify(patch)+' expected '+valid)
  rows.push([patch,valid])
 }
 for(const k of ['appliance','warranty','urgency','repairs','currency','safety'])for(const v of ['','Other!'])test({[k]:v},false)
 for(const [k,good,bad] of [
 ['age',['0','50','1.5'],['50.1','1.22','-1','']],
 ['life',['5','25','12.5'],['4.99','25.01','']],
 ['symptom',['Noisy','Not cooling','සිසිල් නැත','水が出ない'],['abc','test','123','!!!','abc test','a '.repeat(91)]],
 ['started',['Yesterday','2020-02-29'],['blah','2021-02-29','2999-01-01']],
 ['model',['','LG-42/B','A'.repeat(60)],['A','???','AB\n','a'.repeat(61)]],
 ['errorCode',['','A-99','X'.repeat(20)],['!','---','Y'.repeat(21)]],
 ['access',['','Side door','A'.repeat(180)],['!!','abc','a'.repeat(181)]],
 ['price',['1','1,000.01','999999999999.99'],['0','-1','1.000','1,00','1e4','1..2','1000000000000']],
 ['quote',['','0.01'],['0','-1']],
 ['months',['0','120'],['121','-1','1.5']],
 ['timing',['2 days','Friday'],['random','0 weeks']],
 ['technician',['Workshop A'],['!!','A'.repeat(61)]],
 ['notes',['Includes fees'],['!!!','x'.repeat(181)]]
 ]){
  for(const v of good)test({[k]:v},true)
  for(const v of bad)test({[k]:v},false)
 }
 for(const k of amounts)test({[k]:'1,0.00'},false)
 for(const s of slots){
  test({['quote'+s]:'',['parts'+s]:'1'},false)
  test({['quote'+s]:'10',['parts'+s]:'9',['labour'+s]:'1',['callout'+s]:'0.01'},false)
  test({['quote'+s]:'10',['parts'+s]:'9',['labour'+s]:'1'},true)
 }
 test({saving:'285001'},false);test({saving:'285001',ack:'yes'},true)
 test({warranty:'Covered',price:'',quote:'',currency:'',life:''},true)
 test({safety:'Smoke',price:'',quote:'',currency:'',life:''},true)
 return rows
}
