const $=s=>document.querySelector(s), key='fit2027.log',day=()=>new Date().toLocaleDateString('sv-SE')
let log=JSON.parse(localStorage.getItem(key)||'[]'),month=day().slice(0,7)
let active=0,records=JSON.parse(localStorage.getItem('fit.records')||'null')||upgrade(log)
persist(records)
const names=['Kniebeuge','Rudern','Brustdrücken','Beinpresse','Latzug','Schulterdrücken','Rumänisches Kreuzheben','Pallof Press','Dead Bug','Beinbeuger','Seitheben','Bizepscurls','Trizepsdrücken am Kabel','Hammercurls','Trizepsstrecken über Kopf','Kniebeuge ohne Gewicht','Liegestütz','Rudern mit Rucksack','Glute Bridge','Curls mit Wasserflaschen','Ausfallschritte','Enger Wandliegestütz','Bird Dog','Hüftbeuge mit Rucksack','Kabelcurls','Trizepsdrücken mit Band','Seitstütz mit Hüftheben','Bulgarische Kniebeuge','Rudern am Kabel','Kurzhantel-Bankdrücken','Schulterdrücken mit Flaschen','Hip Thrust']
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
function mobility(){
 let short=gap('Mobility')>=7
 return '<section class="hero"><small>EMPFEHLUNG</small><h1>'+(short?'5 Minuten zum Einstieg':'Ganzkörper · 15 Min.')+'</h1><p>Bewege dich langsam und schmerzfrei. Wiederhole die Runde nach Bedarf mit kurzen Pausen. Die Zeiten sind Richtwerte.</p></section>'+flows.map(([name,time,list],i)=>'<details '+(i===(short?0:2)?'open':'')+'><summary>'+name+' · '+time+' Min.</summary>'+list.map(j=>'<p><b>'+moves[j][0]+'</b><br>'+moves[j][1]+'</p>').join('')+'<button class="cta" onclick="finish('+i+')">Als erledigt speichern</button></details>').join('')
}
function finish(i){save([...log,{k:'Mobility',d:day(),i}])}
function report(){
 const count=log.filter(x=>x.d.startsWith(month)&&(x.k==='Essen'&&x.done||x.k==='Zusatz')).length,entries=log.filter(x=>x.d.startsWith(month)&&['Kraft','Mobility','Cardio'].includes(x.k)),kraft=entries.filter(x=>x.k==='Kraft'),minutes=entries.reduce((a,x)=>a+(x.k==='Mobility'?flows[x.i][1]:0),0)
 let trends=summaryStats(entries)
 return (completed?'<section class="hero"><small>EINHEIT LOKAL GESPEICHERT</small><h2>Training abgeschlossen</h2><button class="cta" onclick="quickBackup()">In iCloud Drive sichern</button><p id="quickInfo">Mit verbundenem Ordner direkt sichern. Auf dem iPhone „In Dateien sichern“ und iCloud Drive wählen. Die Datei enthält auch Ziele, Gewicht und Ernährung.</p></section>':'')+'<h1>Monatsbilanz</h1><input aria-label="Monat" type="month" value="'+month+'" onchange="if(this.value){month=this.value;show(2)}"><section class="hero"><div class="row"><div><strong>'+kraft.length+'</strong>Krafttrainings</div><div><strong>'+minutes+' min</strong>Mobility</div></div><p>Als gegessen markiert · '+count+'</p>'+trends+'</section>'+Weight.wrap(month)+'<h2>Verlauf</h2>'+(entries.length?entries.reverse().map(x=>'<details><summary>'+x.d.split('-').reverse().join('.')+' · '+(x.k==='Kraft'?(x.home?'Homegym · ':'')+labels[x.i/3]:x.k==='Cardio'?'Cardio':flows[x.i][0])+'</summary><p>'+(x.k==='Kraft'?rowsText(x.rows,x.notes)+x.effort:x.k==='Cardio'?x.minutes+' Minuten':flows[x.i][1]+' Minuten')+'</p><button onclick="removeEntry('+log.indexOf(x)+')">Eintrag löschen</button></details>').join(''):'<p>In diesem Monat gibt es noch keine Einträge.</p>')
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
 const file=new File([JSON.stringify({version:2,records},null,2)],'SMITY-'+day()+'-'+Date.now()+'.json',{type:'application/json'})
 return shareFile(file)
}
async function shareFile(file){
 try{if(navigator.canShare?.({files:[file]}))return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function show(i){
 if(i===4&&active!==4){foodPage=0;selected=day()}
 document.body.classList.remove('focus')
 if(i!==2)completed=false
 active=i
 $('output').textContent=''
 $('nav').innerHTML=[0,1,4,5,2,3].map(j=>'<button aria-current="'+(i===j)+'" onclick="'+(j===4?'foodPage=0;selected=day();':'')+'show('+j+')">'+['Training','Mobility','Monat','Daten','Essen','Ziele'][j]+'</button>').join('')
 $('main').innerHTML=(i===0?Weight.panel():'')+[strength,mobility,report,backup,nutrition,goals][i]()

 scrollTo(0,0)
}
show(0)
startSync()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#status').textContent='● Offline bereit').catch(()=>$('#status').textContent='Offline-Modus nicht verfügbar')
