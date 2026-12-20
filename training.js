const routines=[[0,2,1,6,4,7],[6,5,4,3,2,8],[3,1,2,9,10,7]]
const modes=['Allround','Muskelaufbau','Kraft'],labels=['Ganzkörper A','Ganzkörper B','Ganzkörper C','Cardio']
const draftKey='smity.current'
let session=JSON.parse(localStorage.getItem(draftKey)||'null'),statusChoice=0
function schedule(){
 const last=log.filter(x=>['Kraft','Cardio'].includes(x.k)).at(-1)
 let distance=last?(Date.parse(day())-Date.parse(last.d))/86400000:Infinity
 let phase=last?(last.k==='Cardio'?0:last.i/3+1):0
 return {phase,rest:distance<2,distance,late:last&&distance>=7,last}
}
function trainingOptions(g){
 return '<section><h2>Training</h2>'+[['mode','Schwerpunkt',modes],['duration','Zeit pro Einheit',['45 Minuten','55 Minuten','60 Minuten']],['rest','Pause bei Hauptübungen',['60 s','90 s','120 s','150 s','180 s']]].map(([k,l,a])=>'<label>'+l+'<select name="'+k+'">'+a.map((v,i)=>'<option value="'+i+'" '+(i===(g[k]??({mode:0,duration:1,rest:2})[k])?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'<p>Die Rotation plant drei Ganzkörpereinheiten und einmal Cardio in acht Tagen. Dein Wochenziel dient als Vergleich. Der Schwerpunkt bestimmt Wiederholungen und Umfang.</p></section>'
}
function buildPlan(phase){
 const g=prefs(),m=g.mode??0,t=g.duration??1,duration=[45,55,60][t],back=statusChoice===1||schedule().late
 let list=(routines[phase]||[]).map((id,j)=>{
 let sets=back?2:2+Number(j<[1,3,4][t]+(m===1&&t?1:0))
 let min=j===5?8:m===2&&j<2?4:j===4?10:m===1?8:6,max=min===4?6:min===10?15:min===8?12:10
 let rest=j<3?60+30*(g.rest??(m===2?3:2)):75
 return {id,sets,min,max,rest}
 })
 return {phase,duration,list,back,mode:m}
}
function strength(){
 if(session)return '<section class="hero"><small>ZWISCHENSTAND</small><h1>'+labels[session.phase]+'</h1><p>'+session.rows.length+(session.rows.length===1?' Satz':' Sätze')+' erfasst</p><button class="cta" onclick="focusView()">Fortsetzen</button><button onclick="discard()">Einheit verwerfen</button></section>'
 let {phase,rest,distance,last}=schedule(),p=buildPlan(phase),i=rest?(phase*2+7)%8:phase*2
 let card=phase===3,total=p.list.reduce((a,b)=>a+b.sets,0)
 let heading=rest||statusChoice===2?'Erholung':labels[phase]
 return '<section class="hero"><small>TAG '+(i+1)+' VON 8 · '+modes[p.mode].toUpperCase()+'</small><h1>'+heading+'</h1><div class="cycle">'+['A','–','B','–','C','–','♥','–'].map((l,j)=>'<span class="'+(i===j?'now':'')+'">'+l+'</span>').join('')+'</div><p>'+(rest?'Nächster Termin ab '+dateShort(shiftDate(last.d,2))+' · '+labels[phase]+'. Heute ist Erholung eingeplant.':statusChoice===2?'Pausiere heute. Die nächste Einheit bleibt für dich vorgemerkt.':p.back?'Nach einer Pause oder bei wenig Energie etwas leichter einsteigen.':last?.effort==='Schwer'?'Zuletzt war es schwer. Prüfe deine Erholung und wähle bei Bedarf „Leicht einsteigen“.':'A, B und C wechseln sich mit Ruhetagen ab. Danach folgt Cardio und ein weiterer Ruhetag.')+'</p>'+(rest?'<button onclick="show(1)">Lockere Mobility</button>':'<label>Tagesform<select onchange="statusChoice=+this.value;show(0)">'+['Erholt','Leicht einsteigen','Erholung nötig'].map((v,j)=>'<option value="'+j+'" '+(j===statusChoice?'selected':'')+'>'+v+'</option>').join('')+'</select></label>')+(!rest&&statusChoice!==2?'<button class="cta" onclick="startWorkout()">Training starten</button>':'')+'</section><div class="row"><h2>'+(rest||statusChoice===2?'Als Nächstes · '+labels[phase]:'Dein Plan')+'</h2><button onclick="show(5)">Ziele</button></div><section><small>CA. '+p.duration+' MIN'+(card?' · AUSDAUER':' · 6 ÜBUNGEN · '+total+' SÄTZE')+'</small>'+(card?'<p>5 Min. locker starten, '+(p.duration-10)+' Min. im Gesprächstempo und 5 Min. auslaufen.</p>':p.list.map(a=>'<div class="line"><span>'+names[a.id]+'</span><b>'+a.sets+' × '+a.min+'–'+a.max+'</b></div>').join('')+'<p>5–8 Minuten aufwärmen, dann leichte Vorbereitungssätze. Lass etwa '+(p.back?'drei':'zwei')+' saubere Wiederholungen in Reserve. Rumpfübungen je Seite.</p>')+'</section>'
}
function stash(){if(session)localStorage.setItem(draftKey,JSON.stringify(session));else localStorage.removeItem(draftKey)}
function startWorkout(){
 if(session||schedule().rest||statusChoice===2)return
 session={...buildPlan(schedule().phase),started:Date.now(),pos:0,rows:[],end:0,inputs:{},delays:{}}
 stash();focusView()
}
function discard(){if(confirm('Ungespeicherte Einheit verwerfen?')){session=null;stash();show(0)}}
function stamp(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
function tick(){
 if(!session)return
 let time=$('#clock'),remaining=Math.max(0,Math.ceil((session.end-Date.now())/1000))
 if(time)time.textContent=remaining?stamp(remaining):'Bereit'
 if($('#elapsed'))$('#elapsed').textContent=stamp(Math.floor((Date.now()-session.started)/1000))
 if(time&&!remaining&&session.end){session.end=0;stash();navigator.vibrate?.(150);focusView();$('output').textContent='Pause vorbei · Nächster Satz'}
}
setInterval(tick,500)
function timer(delta){
 if(delta===0)session.end=0
 else session.end=Math.max(0,session.end+delta*1000)
 stash();focusView()
}
function previous(a){
 let prev=historyOf('Kraft').filter(x=>x.rows.some(r=>r.id===a.id)).slice(-2)
 let rows=prev.at(-1)?.rows.filter(r=>r.id===a.id)||[]
 let up=!session.back&&prev.length===2&&prev.every(x=>x.effort!=='Schwer'&&x.rows.filter(r=>r.id===a.id).every(r=>r.reps>=a.max))
 return rows.length?'<p>Zuletzt · '+rows.map(r=>(r.sets>1?r.sets+' × ':'')+r.reps+' mit '+r.kg+' kg').join(' / ')+(up?'<br>Bei sauberer Technik und Reserve die kleinste Steigerung testen.':'')+'</p>':''
}
function focusView(){
 let s=session
 if(!s)return
 active=0;document.body.classList.add('focus');$('output').textContent=''
 let a=s.list[s.pos],done=s.rows.filter(r=>r.id===a?.id),last=done.at(-1)
 let h='<div class="row"><small>'+labels[s.phase].toUpperCase()+' · <span id="elapsed"></span></small><button onclick="show(0)">Ablegen</button></div>'
 let undo=s.rows.length?'<button onclick="undoSet()">Letzten Satz korrigieren</button>':''
 if(s.phase===3){
 h+='<section><small>CARDIO · '+s.duration+' MIN</small><h1>Ausdauer</h1><p>5 Minuten locker starten, '+(s.duration-10)+' Minuten im Gesprächstempo, 5 Minuten locker auslaufen.</p><form onsubmit="endSession(event)"><label>Tatsächliche Minuten<input type="number" name="minutes" min="1" max="1440" required></label>'+effort()+'</form></section>'
 }else if(s.end>Date.now()){
 h+='<section class="center"><small>SATZPAUSE</small><strong id="clock" role="timer">'+stamp(Math.ceil((s.end-Date.now())/1000))+'</strong><p>Weiter mit '+names[a.id]+' · Satz '+(done.length+1)+' von '+a.sets+'</p><div class="row"><button onclick="timer(-15)">−15 s</button><button onclick="timer(15)">+15 s</button></div><button class="cta" onclick="timer(0)">Pause beenden</button></section>'+undo
 }else if(a&&!s.review){
 let delay=s.delays[a.id]??a.rest
 h+='<section><small>ÜBUNG '+(s.pos+1)+' / 6 · SATZ '+(done.length+1)+' / '+a.sets+'</small><h1>'+names[a.id]+'</h1><b>'+a.min+'–'+a.max+' Wiederholungen'+(s.pos===5?' je Seite':'')+'</b>'+previous(a)+done.map((r,j)=>'<div class="line">Satz '+(j+1)+'<b>'+r.reps+' × '+r.kg+' kg</b></div>').join('')+'<form onsubmit="logSet(event)"><div class="row">'+[['reps','Wdh.',1],['kg','Gewicht (kg)',0]].map(([key,l,min])=>'<label>'+l+'<input autocomplete="off" type="number" inputmode="'+(min?'numeric':'decimal')+'" min="'+min+'" max="1000" step="'+(min?'1':'any')+'" name="'+key+'" required value="'+(s.inputs[key]??last?.[key]??'')+'" oninput="session.inputs[this.name]=this.value;stash()"></label>').join('')+'</div><label>Pause nach diesem Satz (Sek.)<input type="number" name="delay" min="0" max="900" required value="'+delay+'" oninput="session.delays['+a.id+']=this.value;stash()"></label><button class="cta">Satz speichern</button></form></section><details><summary>Weitere Optionen</summary>'+undo+'<button onclick="skipExercise()">Andere Übung vorziehen</button>'+(s.rows.length?'<button onclick="session.review=true;stash();focusView()">Vorzeitig abschließen</button>':'')+'</details>'
 }else{
 h+='<section><small>'+s.rows.length+' SÄTZE</small><h1>Deine Einheit</h1>'+rowsText(s.rows)+'<form onsubmit="endSession(event)">'+effort()+'</form></section>'+undo+(a?'<button onclick="session.review=false;stash();focusView()">Weitertrainieren</button>':'')
 }
 if(a&&!s.review)h=switcher(s)+h;
 $('main').innerHTML=h;scrollTo(0,0);tick()
}
function effort(){return '<label>Wie war die Einheit?<select name="effort"><option>Passend</option><option>Leicht</option><option>Schwer</option></select></label><button class="cta">Training abschließen</button>'}
function logSet(e){
 e.preventDefault()
 let f=new FormData(e.target),s=session,a=s.list[s.pos]
 if(!a||s.end>Date.now())return
 s.rows.push({id:a.id,kg:+f.get('kg'),reps:+f.get('reps'),sets:1})
 s.inputs={}
 if(!openExercise(s.pos))goToExercise(nextOpen(1),false)
 s.end=s.pos<6&&+f.get('delay')?Date.now()+1000*f.get('delay'):0
 stash();focusView()
}
function undoSet(){
 let r=session.rows.pop()
 goToExercise(session.list.findIndex(a=>a.id===r.id),false);session.end=0;session.review=false
 session.inputs={reps:r.reps,kg:r.kg};stash();focusView()
}
function openExercise(i){
 const a=session.list[i]
 return a&&session.rows.filter(r=>r.id===a.id).length<a.sets
}
function nextOpen(direction){
 for(let j=1;j<=6;j++){
 const i=(session.pos+direction*j+6)%6
 if(openExercise(i))return i
 }
 return 6
}
function goToExercise(i,draw=true){
 const s=session
 if(!s||i===s.pos||draw&&!openExercise(i))return
 s.drafts??={}
 s.drafts[s.pos]=s.inputs
 s.pos=i;s.inputs=s.drafts[i]||{}
 if(draw){stash();focusView()}
}
function skipExercise(){
 const i=nextOpen(1)
 if(i===session.pos)return alert('Nur noch diese Übung ist offen. Du kannst die Einheit vorzeitig abschließen oder ablegen.')
 goToExercise(i)
}
function switcher(s){
 return '<div class="switcher"><button aria-label="Vorherige offene Übung" onclick="goToExercise(nextOpen(-1))">‹</button><select aria-label="Übung wechseln" onchange="goToExercise(+this.value)">'+s.list.map((a,i)=>'<option value="'+i+'" '+(i===s.pos?'selected ':'')+(openExercise(i)?'':'disabled')+'>'+names[a.id]+' · '+s.rows.filter(r=>r.id===a.id).length+'/'+a.sets+'</option>').join('')+'</select><button aria-label="Nächste offene Übung" onclick="skipExercise()">›</button></div><div class="hint">Wischen oder Übung auswählen</div>'
}
let touchStart
document.addEventListener('touchstart',e=>{
 touchStart=session&&session.phase!==3&&session.pos<6&&!session.review&&document.body.classList.contains('focus')&&e.touches.length===1&&!e.target.closest('input,select,button,summary')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
 if(!touchStart||!session)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY
 touchStart=null
 if(Math.abs(dx)>55&&Math.abs(dx)>1.6*Math.abs(dy))goToExercise(nextOpen(dx<0?1:-1))
},{passive:true})
function endSession(e){
 e.preventDefault()
 let f=new FormData(e.target),s=session,card=s.phase===3
 let item={d:day(),effort:f.get('effort'),...(card?{k:'Cardio',minutes:+f.get('minutes')}:{k:'Kraft',i:s.phase*3,rows:s.rows})}
 if(!card&&!s.rows.length)return
 try{update([...log,item])}catch{return alert('Speichern fehlgeschlagen. Dein Zwischenstand bleibt erhalten.')}
 session=null;stash();completed=true;statusChoice=0;month=day().slice(0,7);show(2)
}
function rowsText(rows){
 return [...new Set(rows.map(r=>r.id))].map(id=>'<p><b>'+names[id]+'</b><br>'+rows.filter(r=>r.id===id).map(r=>(r.sets>1?r.sets+' Sätze · ':'')+r.reps+' × '+r.kg+' kg').join(' / ')+'</p>').join('')
}
function monthCoach(entries){
 const k=entries.filter(x=>x.k==='Kraft'),c=entries.filter(x=>x.k==='Cardio')
 let groups=[0,0,0,0,0,0],up=0,down=0,stable=0
 for(let x of k)for(let r of x.rows)groups[[0,2,1,0,2,5,3,4,4,3,5][r.id]]+=r.sets
 let trends=names.map((n,id)=>{
 const days=k.filter(x=>x.rows.some(r=>r.id===id))
 if(!days.length)return ''
 const last=days.at(-1),rows=last.rows.filter(r=>r.id===id)
 for(let earlier of days){
 if(earlier.d===last.d)continue
 for(let r of rows){
 const best=x=>Math.max(...x.rows.filter(a=>a.id===id&&a.reps===r.reps).map(a=>a.kg))
 let a=best(earlier),b=best(last)
 if(!Number.isFinite(a))continue
 if(a===b)stable++;else if(b>a)up++;else down++
 return '<hr><b>'+n+'</b> · '+r.reps+' Wdh.<br>'+a+' → '+b+' kg · '+(b===a?'gehalten':(b>a?'+':'')+Number((b-a).toFixed(3))+' kg')
 }
 }
 return '<hr><b>'+n+'</b><br>Noch kein zweiter Trainingstag mit gleicher Wiederholungszahl.'
 }).join('')
 let daysInMonth=new Date(+month.slice(0,4),+month.slice(5),0).getDate()
 let days=month===day().slice(0,7)?Number(day().slice(-2)):daysInMonth
 let goal=prefs(),target=goal.work?Math.round(goal.work*days/7):Math.round(days*3/8)
 let feedback=!k.length?'Beginne mit Einheit A, wenn du erholt bist.':k.length<target-1?'Plane den nächsten freien Termin ein. Behalte den Ruhetag bei.':down>up?'Prüfe Schlaf, Technik und Erholung, bevor du die Last erhöhst.':up?'Bei sauberer Ausführung und Reserve kannst du die nächste Gewichtsstufe testen.':'Halte die Last und arbeite zuerst an sauberen Wiederholungen.'
 return '<p>Cardio · '+c.length+' Einheiten · '+c.reduce((a,x)=>a+x.minutes,0)+' Min.</p><h2>Dein Monatsfeedback</h2><p>Kraft · '+k.length+' von rund '+target+' geplanten Einheiten im Zeitraum. '+feedback+'</p><p>'+up+' gesteigert · '+stable+' stabil · '+down+' gesunken. Verglichen wird die höchste Last bei gleicher Wiederholungszahl an zwei Tagen im Monat.</p><details><summary>Arbeitssätze nach Schwerpunkt</summary>'+groups.map((v,i)=>'<div class="line">'+['Oberschenkel vorn','Brust','Rücken','Oberschenkel hinten','Rumpf','Schultern'][i]+'<b>'+v+'</b></div>').join('')+'<p>Jede Übung zählt einmal für ihre Hauptzielgruppe.</p></details>'+trends
}
