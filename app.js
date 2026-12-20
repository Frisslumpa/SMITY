const $=s=>document.querySelector(s), key='fit2027.log',day=()=>new Date().toLocaleDateString('sv-SE')
let log=JSON.parse(localStorage.getItem(key)||'[]'),month=day().slice(0,7)
let active=0,records=JSON.parse(localStorage.getItem('fit.records')||'null')||upgrade(log)
persist(records)
const names=['Kniebeuge','Rudern','Brustdrücken','Beinpresse','Latzug','Schulterdrücken']
const moves=[
['Schulterkreisen','Im Stand beide Schultern langsam nach hinten und dann nach vorne kreisen. Je 6 Kreise.'],
['Katze und Kuh','Auf Hände und Knie gehen. Beim Ausatmen den Rücken runden, beim Einatmen sanft strecken. 6 ruhige Wechsel.'],
['Hüftrotation','Aufrecht sitzen, Füße aufstellen und die Hände hinter dir abstützen. Beide Knie langsam abwechselnd nach links und rechts sinken lassen. 6 Wechsel.'],
['Sprunggelenk','Im Schrittstand an einer Wand abstützen. Vorderes Knie langsam über die Zehen schieben, Ferse am Boden lassen. 6 je Seite.'],
['Brustkorbdrehung','Im Sitzen die Arme vor der Brust kreuzen. Becken ruhig halten und den Oberkörper langsam drehen. 5 je Seite.'],
['Hüftbeuger','Im halben Kniestand das hintere Knie polstern. Gesäß leicht anspannen, Becken sanft vorschieben. Je Seite 20 Sekunden halten.']]
const flows=[['Morgenroutine',5,[0,1,2]],['Vor dem Training',6,[0,3,2,4]],['Ganzkörper',15,[0,1,2,3,4,5]],['Abendstretch',20,[1,2,4,5]],['Büropause',5,[0,4,3]]]
const historyOf=k=>log.filter(x=>x.k===k)
function gap(k){let last=historyOf(k).at(-1);return last?(Date.parse(day())-Date.parse(last.d))/86400000:Infinity}
let completed=false
function save(next,page=2){
 completed=page===2&&next.length>log.length
 try{update(next)}catch{return alert('Speichern fehlgeschlagen. Bitte Speicherplatz prüfen.')}
 month=day().slice(0,7);show(page);$('output').textContent='Änderung lokal gespeichert.'
}
function strength(){
 const prev=historyOf('Kraft').at(-1),pause=gap('Kraft'),start=prev?.i===0?3:0
 const brief=pause>=7||prev?.effort==='Schwer'
 return '<section class="hero"><small>NÄCHSTE EINHEIT · '+(start?'B':'A')+'</small><h1>Ganzkörper</h1><p>'+(!prev?'Starte mit einem lockeren Satz pro Übung.':pause<2?'Heute ist Erholung eingeplant. Die nächste Einheit wartet, bis du wieder bereit bist.':pause>=7?'Nach '+pause+' Tagen Pause steigst du mit einem leichten Satz je Übung wieder ein. Du musst nichts nachholen.':brief?'Die letzte Einheit war schwer. Reduziere heute auf einen lockeren Satz.':'Plane zwei Sätze mit je 8–12 kontrollierten Wiederholungen.')+'</p><button onclick="show(1)">Mobility öffnen ↗</button></section>'+
 '<form id="work"><p>Trage pro Übung gleich ausgeführte Sätze ein. Bei Eigengewicht gelten 0 kg. Lass ausgelassene Übungen leer.</p>'+
 names.slice(start,start+3).map((n,j)=>{
 const id=start+j,last=historyOf('Kraft').filter(x=>x.rows.some(r=>r.id===id)).at(-1),r=last?.rows.find(x=>x.id===id)
 return '<section><h2>'+n+'</h2>'+(r?'<p>Zuletzt '+r.sets+' × '+r.reps+' mit '+r.kg+' kg. '+(brief?'Wähle heute eine leichte Last.':last.effort==='Leicht'&&r.reps>=12?'Bei sauberer Technik kannst du die kleinste Gewichtsstufe testen.':'Bleib beim Gewicht, solange es gut kontrollierbar ist.')+'</p>':'')+'<div class="row">'+['Sätze','Wdh.','kg'].map((l,a)=>'<label>'+l+'<input type="number" min="'+(a===2?0:1)+'" step="'+(a===2?'any':1)+'" max="1000" '+(!a?'value="'+(brief?1:2)+'"':'')+'></label>').join('')+'</div></section>'
 }).join('')+'<label>Wie war die Einheit?<select><option>Passend</option><option>Leicht</option><option>Schwer</option></select></label><p><button class="cta">Training speichern</button></p></form>'
}
function record(e){
 e.preventDefault()
 let rows=[],i=historyOf('Kraft').at(-1)?.i===0?3:0
 for(const [j,s] of [...e.target.querySelectorAll('section')].entries()){
 let [sets,reps,kg]=[...s.querySelectorAll('input')].map(a=>a.value)
 if(!reps&&!kg)continue
 if(!sets||!reps||!kg)return alert('Bitte Sätze, Wiederholungen und kg ergänzen.')
 rows.push({id:i+j,sets:+sets,reps:+reps,kg:+kg})
 }
 if(!rows.length)return alert('Bitte mindestens eine Übung eintragen.')
 save([...log,{k:'Kraft',d:day(),i,rows,effort:$('select').value}])
}
function mobility(){
 let short=gap('Mobility')>=7
 return '<section class="hero"><small>EMPFEHLUNG</small><h1>'+(short?'5 Minuten zum Einstieg':'Ganzkörper · 15 Min.')+'</h1><p>Bewege dich langsam und schmerzfrei. Wiederhole die Runde nach Bedarf mit kurzen Pausen. Die Zeiten sind Richtwerte.</p></section>'+flows.map(([name,time,list],i)=>'<details '+(i===(short?0:2)?'open':'')+'><summary>'+name+' · '+time+' Min.</summary>'+list.map(j=>'<p><b>'+moves[j][0]+'</b><br>'+moves[j][1]+'</p>').join('')+'<button class="cta" onclick="finish('+i+')">Als erledigt speichern</button></details>').join('')
}
function finish(i){save([...log,{k:'Mobility',d:day(),i}])}
function report(){
 const count=log.filter(x=>x.d.startsWith(month)&&x.k==='Essen'&&x.done).length,entries=log.filter(x=>x.d.startsWith(month)&&['Kraft','Mobility'].includes(x.k)),kraft=entries.filter(x=>x.k==='Kraft'),minutes=entries.reduce((a,x)=>a+(x.k==='Mobility'?flows[x.i][1]:0),0)
 let trends=names.map((n,id)=>{
 let rows=kraft.flatMap(x=>x.rows).filter(r=>r.id===id),last=rows.at(-1)
 if(!last)return ''
 let first=rows.slice(0,-1).find(r=>r.reps===last.reps),diff=first?last.kg-first.kg:0
 return '<hr><b>'+n+'</b><br>'+last.reps+' Wdh. · '+(first?first.kg+' → '+last.kg+' kg<br>'+(diff===0?'Gewicht gehalten.':Math.abs(+diff.toFixed(3))+' kg '+(diff>0?'mehr':'weniger')+' als beim ersten vergleichbaren Satz.'):'Zuletzt '+last.kg+' kg. Für einen Vergleich fehlt ein weiterer Eintrag mit gleicher Wiederholungszahl.')
 }).join('')
 return (completed?'<section class="hero"><small>EINHEIT LOKAL GESPEICHERT</small><h2>Training abgeschlossen</h2><button class="cta" onclick="quickBackup()">In iCloud Drive sichern</button><p id="quickInfo">Mit verbundenem Ordner direkt sichern. Auf dem iPhone „In Dateien sichern“ und iCloud Drive wählen. Die Datei enthält auch Ziele und Ernährung.</p></section>':'')+'<h1>Monatsbilanz</h1><input aria-label="Monat" type="month" value="'+month+'" onchange="if(this.value){month=this.value;show(2)}"><section class="hero"><div class="row"><div><strong>'+kraft.length+'</strong>Krafttrainings</div><div><strong>'+minutes+' min</strong>Mobility</div></div><p>Als gegessen markiert · '+count+'</p>'+trends+'</section><h2>Verlauf</h2>'+(entries.length?entries.reverse().map(x=>'<details><summary>'+x.d.split('-').reverse().join('.')+' · '+(x.rows?'Kraft '+(x.i?'B':'A'):flows[x.i][0])+'</summary><p>'+(x.rows?x.rows.map(r=>names[r.id]+' · '+r.sets+' × '+r.reps+' · '+r.kg+' kg').join('<br>')+'<br>'+x.effort:flows[x.i][1]+' Minuten')+'</p><button onclick="removeEntry('+log.indexOf(x)+')">Eintrag löschen</button></details>').join(''):'<p>In diesem Monat gibt es noch keine Einträge.</p>')
}
function removeEntry(i){if(confirm('Diesen Eintrag vom Gerät löschen?'))save(log.filter((_,j)=>j!==i))}
function backup(){return syncPanel()+'<h1>Deine Daten</h1><section><h2>'+log.length+' Einträge auf diesem Gerät</h2><p>Beim Löschen der Browserdaten kann dein Verlauf verloren gehen. Sichere ihn regelmäßig. Die Datei enthält deine Trainings- und Ernährungsdaten im Klartext.</p><button class="cta" onclick="downloadLog()">Datei exportieren</button><p>Wähle „In Dateien sichern“ und dann iCloud Drive. Bei einem Download verschiebe die Datei aus Downloads nach iCloud Drive.</p></section>'}
async function quickBackup(){
 const info=$('#quickInfo')
 if(folder){
 info.textContent='Ordner wird geprüft …'
 try{
 if(await folder.requestPermission({mode:'readwrite'})==='granted'){
 while(busy)await new Promise(r=>setTimeout(r,100))
 await sync()
 $('#quickInfo').textContent=syncText+' · Der iCloud-Upload erfolgt durch dein Gerät.'
 return
 }
 }catch{}
 info.textContent='Zugriff fehlt. Unter Daten kannst du die Datei exportieren.'
 return
 }
 info.textContent='Bitte die Datei in iCloud Drive sichern. Der Speicherort ist für die App nicht überprüfbar.'
 await downloadLog()
}
async function downloadLog(){
 const file=new File([JSON.stringify({version:2,records},null,2)],'Fit2027-'+day()+'.json',{type:'application/json'})
 try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function show(i){
 if(i!==2)completed=false
 active=i
 $('output').textContent=''
 $('nav').innerHTML=[0,1,4,5,2,3].map(j=>'<button aria-current="'+(i===j)+'" onclick="show('+j+')">'+['Training','Mobility','Monat','Daten','Essen','Ziele'][j]+'</button>').join('')
 $('main').innerHTML=[strength,mobility,report,backup,nutrition,goals][i]()
 if(!i)$('#work').onsubmit=record
 scrollTo(0,0)
}
show(0)
startSync()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#status').textContent='● Offline bereit').catch(()=>$('#status').textContent='Offline-Modus nicht verfügbar')
