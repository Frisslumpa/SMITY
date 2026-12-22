const uid=()=>crypto.randomUUID()
const device=localStorage.getItem('fit.device')||uid()
localStorage.setItem('fit.device',device)
let folder,busy=false,again=false,syncText='Kein Ordner verbunden.'
function valid(x){
 const num=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
 return x&&typeof x.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&shiftDate(x.d,0)===x.d&&(
 x.k==='Gewicht'&&x.id==='weight:'+x.d&&Weight.valid(x.kg)||
 x.k==='Gewichtsziel'&&x.id==='weight-goal'&&Weight.valid(x.start)&&Weight.valid(x.goal)||
 x.k==='Plan'&&validPlans(x.plans)||
 x.k==='Zusatz'&&num(x.kcal,0,50000)&&num(x.protein,0,5000)&&typeof x.label==='string'&&x.label.length<=300||
 x.k==='Ziel'&&(x.arms===undefined||num(x.arms,0,2))&&['mode','duration','rest'].every(k=>x[k]===undefined||num(x[k],0,k==='rest'?4:2))&&num(x.kcal,0,20000)&&num(x.protein,0,1000)&&num(x.work,0,99)&&num(x.mob,0,99)&&[-1,...breakfast].includes(x.b)||
 x.k==='Essen'&&num(x.s,0,2)&&(x.s?mains:breakfast).includes(x.i)&&typeof x.done==='boolean'||
 x.k==='Mobility'&&num(x.i,0,4)&&!x.rows||
 x.k==='Cardio'&&num(x.minutes,1,1440)||
 x.k==='Kraft'&&(!x.notes||typeof x.notes==='object'&&Object.entries(x.notes).every(([i,v])=>/^\d+$/.test(i)&&typeof v==='string'&&v.length<=800))&&[0,3,6].includes(x.i)&&['Passend','Schwer','Leicht'].includes(x.effort)&&Array.isArray(x.rows)&&x.rows.length>0&&x.rows.length<=100&&x.rows.every(r=>num(r.id,0,muscle.length-1)&&(r.unit===undefined||['lb','kg'].includes(r.unit))&&num(r.reps,1,1000)&&num(r.sets,1,1000)&&Number.isFinite(r.kg)&&r.kg>=0&&r.kg<=1000))
}
function upgrade(items){
 return items.map((x,j)=>({...x,id:x.k==='Gewicht'?'weight:'+x.d:x.k==='Gewichtsziel'?'weight-goal':x.k==='Plan'?'plans':x.k==='Ziel'?'goals':x.k==='Essen'?'meal-'+x.d+'-'+x.s:x.id||uid(),t:x.t||Date.now()+j}))
}
function merge(a,b){
 let map=new Map()
 for(const x of [...a,...b]){
 if(!valid(x)||typeof x.id!=='string'||!Number.isSafeInteger(x.t)||x.t<0)throw Error('Format')
 const y=map.get(x.id)
 if(!y||x.t>y.t||x.t===y.t&&JSON.stringify(x)>JSON.stringify(y))map.set(x.id,x)
 }
 return [...map.values()].sort((a,b)=>a.d.localeCompare(b.d)||a.t-b.t||a.id.localeCompare(b.id))
}
function persist(items){
 localStorage.setItem('fit.records',JSON.stringify(items))
 records=items;log=items.filter(x=>!x.deleted)
}
function update(next){
 let now=Date.now(),ids=new Set(next.map(x=>x.k==='Gewicht'?'weight:'+x.d:x.k==='Gewichtsziel'?'weight-goal':x.k==='Plan'?'plans':x.k==='Ziel'?'goals':x.k==='Essen'?'meal-'+x.d+'-'+x.s:x.id))
 const changes=log.filter(x=>!ids.has(x.id)).map(x=>({...x,deleted:true,t:Math.max(now,x.t+1)}))
 for(let x of next.filter(x=>!x.id)){
 let item=upgrade([x])[0],old=records.find(r=>r.id===item.id)
 item.t=Math.max(now,(old?.t||0)+1);changes.push(item)
 }
 persist(merge(records,changes));sync()
}
function message(s){syncText=s;let el=$('#syncState');if(el)el.textContent=s}
function handleStore(value){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('fit-folder',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('handles')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>{
 const db=req.result,tx=db.transaction('handles','readwrite'),store=tx.objectStore('handles')
 const op=value===undefined?store.get('dir'):value?store.put(value,'dir'):store.delete('dir')
 tx.oncomplete=()=>{db.close();resolve(op.result)}
 tx.onabort=()=>reject(tx.error)
 }
 })
}
async function connect(){
 try{
 let dir=folder||await window.showDirectoryPicker({mode:'readwrite'})
 if(await dir.requestPermission({mode:'readwrite'})!=='granted')return message('Ordnerzugriff fehlt.')
 await handleStore(dir);folder=dir;await sync()
 }catch(e){if(e.name!=='AbortError')message('Ordner konnte nicht verbunden werden.')}
}
async function disconnect(){
 if(busy)return message('Abgleich läuft. Danach erneut trennen.')
 await handleStore(null);folder=null;message('Getrennt. Dateien bleiben im Ordner.')
}
async function sync(){
 if(!folder)return
 if(busy){again=true;return}
 busy=true
 try{
 if(await folder.queryPermission({mode:'readwrite'})!=='granted')return message('Bitte den Ordnerzugriff erneut erlauben.')
 let incoming=[],own='',name='fit2027-'+device+'.json'
 for await(const [n,h] of folder.entries()){
 if(h.kind!=='file'||!/^fit2027-[a-f0-9-]{36}\.json$/.test(n))continue
 let raw=await (await h.getFile()).text()
 if(!raw&&n===name)continue
 const data=JSON.parse(raw)
 if(data.version!==2||!Array.isArray(data.records))throw Error()
 incoming=merge(incoming,data.records)
 if(n===name)own=raw
 }
 const next=merge(records,incoming)
 if(JSON.stringify(next)!==JSON.stringify(records)){
 persist(next)
 if(active!==0&&active!==5&&active!==4)show(active)
 }
 let content=JSON.stringify({version:2,records})
 if(content!==own){
 let h=await folder.getFileHandle(name,{create:true}),out=await h.createWritable()
 await out.write(content);await out.close()
 }
 if(await (await (await folder.getFileHandle(name)).getFile()).text()!==content)throw Error()
 message('Ordner abgeglichen · '+new Date().toLocaleTimeString('de-DE'))
 }catch{message('Abgleich fehlgeschlagen. Dateien und Ordnerrechte prüfen. Deine Eingaben bleiben lokal.')}
 finally{busy=false;if(again){again=false;sync()}}
}
async function restore(file){
 if(!file)return
 try{
 const data=JSON.parse(await file.text())
 let items=data.version===2?data.records:data.version===1?upgrade(data.log.map((x,j)=>({...x,id:x.id||'legacy-'+JSON.stringify(x)+'-'+j,t:x.t||j+1}))):null
 if(!Array.isArray(items))throw Error()
 const next=merge(records,items)
 if(confirm('Datei mit lokalen Daten zusammenführen? Neuere Änderungen und Löschungen werden übernommen.')){
 persist(next);show(3);sync();$('output').textContent='Datei eingelesen.'
 }
 }catch{alert('Diese Datei konnte nicht eingelesen werden.')}
}
function syncPanel(){return '<section><h2>iCloud Drive</h2>'+('showDirectoryPicker' in window?'<p>Erstelle einen eigenen privaten Ordner in iCloud Drive und wähle ihn auf jedem unterstützten Gerät. Alle Einträge werden dort als unverschlüsselte JSON-Dateien gespeichert. Bei geöffneter App erfolgt der Abgleich nach Änderungen und alle 30 Sekunden. iCloud übernimmt den Transport.</p><p id="syncState">'+syncText+'</p><button onclick="connect()">Ordner verbinden / Zugriff erlauben</button><button onclick="disconnect()">Verbindung trennen</button>':'<p>Dieser Browser unterstützt keinen automatischen Ordnerabgleich. Auf dem Mac kannst du Chrome verwenden. Auf dem iPhone überträgst du Dateien manuell über iCloud Drive.</p>')+'</section><section><h2>Datei einlesen</h2><p>Wähle eine eigene SMITY- oder Fit-2027-Datei aus iCloud Drive. Beim Import bleiben andere Einträge erhalten.</p><input aria-label="Sicherung" type="file" accept=".json" onchange="restore(this.files[0])"></section>'}
function startSync(){
 if(!('showDirectoryPicker' in window))return
 handleStore().then(h=>{if(!folder&&h){folder=h;sync()}}).catch(()=>message('Ordner erneut verbinden.'))
 setInterval(()=>{if(!document.hidden)sync()},30000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
}
