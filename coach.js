const defaultPlans=[
 [[0,2,1,6,4,11,8],[6,5,4,3,2,12,22],[3,1,2,9,10,13,14]],
 [[15,16,17,18,19,8],[20,21,17,18,16,22],[15,17,16,23,19,21]]]
const groupTitles=['Oberschenkel vorn','Brust','Rücken','Oberschenkel hinten / Gesäß','Rumpf','Schultern','Arme · Bizeps','Arme · Trizeps']
const muscle=[0,2,1,0,2,5,3,4,4,3,5,6,7,6,7,0,1,2,3,6,0,7,4,3,6,7,4,0,2,1,5,3]
const homePool=[15,16,17,18,19,20,21,22,23,8,26]
const side=id=>[7,8,17,20,22,26,27].includes(id)
let home=false,preview=-1,shortHome=false
function plans(){return log.find(x=>x.k==='Plan')?.plans||defaultPlans}
function validPlans(p){
 return Array.isArray(p)&&p.length===2&&p.every((loc,h)=>Array.isArray(loc)&&loc.length===3&&loc.every(a=>Array.isArray(a)&&a.length===defaultPlans[h][0].length&&new Set(a).size===a.length&&a.every(id=>Number.isInteger(id)&&id>=0&&id<muscle.length)))
}
function changePlan(i,j,id){
 let p=plans().map(loc=>loc.map(a=>a.slice()))
 p[+home][i][j]=id
 if(!validPlans(p))return
 preview=i
 save([...log.filter(x=>x.k!=='Plan'),{k:'Plan',d:day(),plans:p}],0)
 $('#editor')?.scrollIntoView?.()
}
function placeBar(){
 return '<div class="seg">'+['Studio','Homegym'].map((l,i)=>'<button aria-current="'+(home===!!i)+'" onclick="home='+!!i+';show(0)">'+l+'</button>').join('')+'</div>'
}
function picker(list,j){
 const id=list[j].id
 let ids=names.map((_,k)=>k).filter(k=>k===id||!list.some(a=>a.id===k))
 let priority=k=>Number(muscle[k]!==muscle[id])*2+Number(home&&!homePool.includes(k))
 return ids.sort((a,b)=>priority(a)-priority(b)).map(k=>'<option value="'+k+'" '+(id===k?'selected':'')+'>'+names[k]+'</option>').join('')
}
function editor(){
 let i=preview<0?Math.min(schedule().phase,2):preview
 let p=buildPlan(i,false)
 return '<details id="editor" '+(preview>=0?'open':'')+' ontoggle="if(this.open)preview='+i+';else preview=-1"><summary>Pläne ansehen & Übungen tauschen</summary><div class="seg">'+['A','B','C'].map((v,j)=>'<button aria-current="'+(i===j)+'" onclick="preview='+j+';show(0);document.getElementById(&quot;editor&quot;).scrollIntoView()">'+v+'</button>').join('')+'</div><p>'+(home?'Homegym':'Studio')+' · Änderungen gelten für künftige Einheiten. Ähnliche Übungen stehen oben.</p>'+p.list.map((a,j)=>'<label>'+ (j+1)+' · '+groupTitles[muscle[a.id]]+' · '+a.sets+' × '+a.min+'–'+a.max+'<select onchange="changePlan('+i+','+j+',+this.value)">'+picker(p.list,j)+'</select></label>').join('')+'<button onclick="resetPlan('+i+')">Plan '+['A','B','C'][i]+' zurücksetzen</button></details>'
}
function resetPlan(i){
 if(!confirm('Diese Übungsauswahl auf den Standard zurücksetzen?'))return
 let p=plans().map(loc=>loc.map(a=>a.slice()))
 p[+home][i]=defaultPlans[+home][i];preview=i
 save([...log.filter(x=>x.k!=='Plan'),{k:'Plan',d:day(),plans:p}],0)
}
const pound=0.45359237
const convert=(kg,u)=>+(kg/(u==='lb'?pound:1)).toFixed(3)
const quantity=(kg,u)=>convert(kg,u).toLocaleString('de-DE',{maximumFractionDigits:2})+' '+u
const volume=rows=>rows.reduce((s,r)=>s+r.kg*r.reps*r.sets,0)
function unitFor(id){return session.units?.[id]||localStorage.getItem('smity.unit.'+id)||'kg'}
function switchUnit(id,u){
 let s=session,field=$('input[name=kg]'),old=unitFor(id)
 if(old===u)return
 if(field&&field.value!=='')s.inputs.kg=convert(+field.value*(old==='lb'?pound:1),u)
 s.units??={};s.units[id]=u;localStorage.setItem('smity.unit.'+id,u);stash();focusView()
}
function historyFor(id){return historyOf('Kraft').filter(x=>x.rows.some(r=>r.id===id))}
function oldNote(id){
 let x=historyOf('Kraft').filter(x=>typeof x.notes?.[id]==='string').at(-1)
 return x?.notes[id]||''
}
function noteBox(id){
 let note=session.notes?.[id]??oldNote(id)
 return '<label class="note">Übungsnotiz<textarea maxlength="800" rows="2" placeholder="Gerät, Sitzhöhe, Griff …" oninput="session.notes??={};session.notes['+id+']=this.value;stash()">'+escapeHTML(note)+'</textarea></label>'
}
function guide(a,history){
 if(!history.length)return 'Wähle die Last so, dass noch etwa zwei saubere Wiederholungen möglich wären.'
 const rows=x=>x.rows.filter(r=>r.id===a.id),last=history.at(-1),r=rows(last)
 const low=x=>rows(x).some(v=>v.reps<a.min)
 const high=x=>x.effort!=='Schwer'&&rows(x).reduce((s,v)=>s+v.sets,0)>=a.sets&&rows(x).every(v=>v.reps>=a.max)
 if(session.back)return 'Zum Wiedereinstieg leichter starten und am unteren Ende des Bereichs bleiben.'
 if(low(last)&&(last.effort==='Schwer'||history.length>1&&low(history.at(-2))))return 'Unter dem Zielbereich. Versuche eine kleinere Gewichtsstufe oder eine leichtere Variante.'
 if(last.effort==='Schwer'||low(last))return 'Heute am unteren Ende bleiben. Falls die Technik leidet, Gewicht reduzieren.'
 if(history.length>1&&history.slice(-2).every(high))return 'Zweimal das obere Ziel erreicht. Bei sauberer Technik und Reserve die kleinste Laststufe testen, dann wieder bei '+a.min+' Wdh. starten.'
 if(r.some(v=>v.reps<a.max))return 'Gewicht halten. Wenn noch Reserve da ist, in einem Satz eine Wiederholung mehr versuchen.'
 return 'Wiederhole den oberen Bereich mit sauberer Technik, bevor du steigerst.'
}
function previous(a){
 const past=historyFor(a.id),last=past.at(-1),r=last?.rows.filter(v=>v.id===a.id)||[],u=unitFor(a.id)
 return (last?'<div class="prior"><small>ZULETZT · '+dateShort(last.d)+'</small><br>'+r.map(v=>(v.sets>1?v.sets+' Sätze à ':'')+v.reps+' × '+quantity(v.kg,u)).join(' / ')+'<br>Volumen · '+quantity(volume(r),u)+' Zusatzlast · '+r.reduce((n,v)=>n+v.reps*v.sets,0)+' Wdh.</div>':'')+'<p class="advice">'+guide(a,past)+'</p>'
}
function moreSets(i){
 const s=session,a=s.list[i]
 if(!a||s.list.reduce((n,x)=>n+x.sets,0)>=100)return alert('Maximal 100 Sätze je Einheit.')
 a.sets++;s.review=false
 if(i!==s.pos)goToExercise(i,false)
 stash();focusView()
}
function extraButtons(){
 return '<details><summary>Zusatzsatz für eine Übung</summary>'+session.list.map((a,i)=>'<button onclick="moreSets('+i+')">＋ '+names[a.id]+'</button>').join('')+'</details>'
}
let audioCtx
function enableAudio(){
 if(localStorage.getItem('smity.silent')==='1')return
 try{
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC)return
 audioCtx??=new AC()
 audioCtx.resume().catch(()=>{})
 }catch{}
}
function chime(){
 enableAudio()
 if(!audioCtx||localStorage.getItem('smity.silent')==='1')return
 for(let j=0;j<2;j++){
 let note=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime+j*.2
 note.frequency.value=740+j*190;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.18,t+.015);gain.gain.exponentialRampToValueAtTime(.001,t+.18)
 note.connect(gain);gain.connect(audioCtx.destination);note.start(t);note.stop(t+.2)
 }
}
function toggleAudio(){
 const off=localStorage.getItem('smity.silent')==='1'
 localStorage.setItem('smity.silent',off?'0':'1')
 if(off)chime()
 focusView()
}
function clockBar(s){
 return '<div class="row stopwatch"><div id="dial"><span id="elapsed"></span></div><small>'+labels[s.phase].toUpperCase()+'<br>'+(s.home?'HOMEGYM · ':'')+s.duration+' MIN</small><button onclick="toggleAudio()">Ton '+(localStorage.getItem('smity.silent')==='1'?'aus':'an')+'</button><button onclick="show(0)">Ablegen</button></div>'
}
function monthExport(){
 const list=log.filter(x=>x.d.startsWith(month)&&['Kraft','Cardio','Mobility'].includes(x.k))
 if(!list.length)return alert('In diesem Monat liegen keine Trainingsdaten vor.')
 const body=list.map(x=>x.d+' · '+(x.k==='Kraft'?labels[x.i/3]+' · '+(x.home?'Homegym':'Studio')+' · '+x.effort+'\n'+x.rows.map(r=>names[r.id]+' | '+r.sets+' × '+r.reps+' Wdh. | '+quantity(r.kg,r.unit||'kg')).join('\n'):x.k==='Cardio'?'Cardio · '+x.minutes+' min':flows[x.i][0]+' · '+flows[x.i][1]+' min')).join('\n\n')
 shareFile(new File(['SMITY · '+month+'\n\n'+body],'SMITY-Training-'+month+'.txt',{type:'text/plain'}))
}
function summaryStats(entries){
 const k=entries.filter(x=>x.k==='Kraft'),c=entries.filter(x=>x.k==='Cardio'),groups=groupTitles.map(()=>0)
 for(let x of k)for(let r of x.rows)groups[muscle[r.id]]+=r.sets
 return '<p>Cardio · '+c.length+' Einheiten · '+c.reduce((a,x)=>a+x.minutes,0)+' Min.</p><details><summary>Arbeitssätze nach Schwerpunkt</summary>'+groups.map((v,i)=>'<div class="line">'+groupTitles[i]+'<b>'+v+'</b></div>').join('')+'<p>Jede Übung zählt für ihre Hauptzielgruppe. Arme werden bei direkten Übungen gezählt.</p></details><button onclick="monthExport()">Trainingsmonat exportieren</button><p>Textdatei für die Auswertung im Chat. Ohne Notizen, Ernährung und Ziele. Es wird nichts automatisch gesendet.</p>'
}
