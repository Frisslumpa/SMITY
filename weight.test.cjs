const fs=require('fs'),assert=require('assert'),vm=require('vm'),crypto=require('crypto')
const handlers={};const scope={assert,handlers,crypto,console,window:{},document:{addEventListener(k,f){handlers[k]=f},body:{classList:{contains:()=>true,add(){},remove(){}}},querySelector:k=>k==='output'?{}:null},localStorage:{getItem:k=>null,setItem(){},removeItem(){}},navigator:{},scrollTo(){},setInterval(){},FormData:class{constructor(f){this.get=k=>f[k]}}}
const nodes={}
scope.document.querySelector=k=>nodes[k]??={style:{setProperty(){}},setAttribute(){}}
scope.confirm=()=>true
scope.alert=msg=>{throw Error(msg)}
scope.File=class{constructor(parts){this.text=async()=>parts.join('')}}
const code=['meals','sync','coach','training','diary','photo','weight','app'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n;')
vm.runInNewContext(code+`
;(async()=>{
 const today=day(),ago=n=>shiftDate(today,-n)
 const old={k:'Mobility',i:0,d:ago(10)}
 await restore({text:async()=>JSON.stringify({version:1,log:[old]})})
 assert.equal(log.length,1)
 const legacy=JSON.stringify({version:2,records})
 Weight.toggle()
 const enter=(d,v)=>{$('#wd').value=d;$('#wk').value=v;Weight.store()}
 enter(ago(7),'99');enter(ago(6),'82');enter(today,'80,5');enter(today,'80')
 assert.equal(historyOf('Gewicht').length,3)
 $('#wstart').value='90';$('#wgoal').value='70';Weight.setGoal()
 assert(Weight.panel().includes('50 %'))
 enter(today,'80,2');assert(Weight.panel().includes('49 %'));enter(today,'80')
 for(const n of [7,14,30,90,180,0]){
  Weight.period(n)
  assert(Weight.panel().includes('Ø 81,0 kg aus 2 von 7 Tagen'))
  assert(!/NaN|Infinity|undefined/.test(Weight.panel()))
 }
 Weight.inspect(0)
 const snapshot=JSON.stringify({version:2,records})
 Weight.remove(today)
 await restore({text:async()=>snapshot})
 assert.equal(historyOf('Gewicht').length,2)
 enter(today,'80')
 await restore({text:async()=>legacy})
 assert.equal(historyOf('Gewicht').length,3)
 assert.equal(historyOf('Mobility').length,1)
 assert.throws(()=>merge(records,[{k:'Gewicht',id:'weight:'+today,d:today,t:1,kg:-1}]))
 const extra=[]
 for(let i=0;i<28;i++){
  const d=ago(i)
  extra.push({d,k:'Gewicht',kg:80})
  for(const s of [0,1,2])extra.push({d,k:'Essen',s,i:s?mains[0]:breakfast[0],done:true})
 }
 for(const i of [15,1])extra.push({d:ago(i),k:'Kraft',effort:'Passend',i:0,rows:[{id:0,kg:60-i,sets:1,reps:8}]})
 update([...log,...extra])
 assert(Weight.panel().includes('Senkung'))
 assert(Weight.panel().includes('1 stärker'))
 assert.equal(prefs().kcal,0)
 let backup;shareFile=f=>backup=f;await downloadLog()
 const before=JSON.stringify(records)
 persist([]);await restore(backup)
 assert.equal(JSON.stringify(records),before)
 assert(Weight.wrap(today.slice(0,7)).includes('Gewicht & Kraft'))
 $('#wstart').value='70';$('#wgoal').value='90';Weight.setGoal()
 assert(Weight.panel().includes('Erhöhung'))
 $('#wgoal').value='70';Weight.setGoal()
 assert(Weight.panel().includes('Gewicht halten'))
 for(const i of [1,2,3,4,5,0])show(i)
 console.log('OK: Kalenderfenster, Messlücken, Ziele, Kraft, Ernährung, Import v1/v2, Löschungen und Export')
})()`,scope).catch(e=>{console.error(e);process.exitCode=1})
