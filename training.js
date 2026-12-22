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
 const choice=(key,title,values,defaultIndex)=>`<fieldset><legend>${title}</legend><div class="gchoices">${values.map((text,i)=>`<label><input type="radio" name="${key}" value="${i}" ${(g[key]??defaultIndex)===i?'checked':''}><span>${text}</span></label>`).join('')}</div></fieldset>`
 return choice('mode','Schwerpunkt',modes,0)+
 '<p>Allround verteilt die Belastung ausgewogen. Muskelaufbau setzt auf mehr Wiederholungen, Kraft auf weniger mit höherer Last.</p>'+
 choice('duration','Zeit im Studio',['45 Min.','55 Min.','60 Min.'],1)+
 choice('rest','Satzpause bei Hauptübungen',['60 s','90 s','120 s','150 s','180 s'],2)+
 choice('arms','Direkte Armsätze pro Übung',['2 · Normal','3 · Fokus','1 · Leicht'],0)+
 '<p>In acht Tagen wechselst du zwischen drei Ganzkörpertrainings, einer Cardioeinheit und vier Ruhetagen.</p>'
}
function buildPlan(phase,compact=home&&shortHome){
 const g=prefs(),m=g.mode??0,t=g.duration??1,duration=phase===3?[45,55,60][t]:home?(compact?15:30):[45,55,60][t],back=statusChoice===1||schedule().late
 let ids=plans()[+home][phase]||[]
 if(compact)ids=ids.slice(0,4)
 let list=ids.map((id,j)=>{
 let arms=muscle[id]>=6,sets=home||back?2:2+Number(j<[0,2,3][t]+(m===1&&t?1:0))
 if(arms)sets=back?2:[2,3,1][g.arms??0]
 let min=arms||muscle[id]===4?8:home?10:m===2&&j<2?4:j===4?10:m===1?8:6,max=min===4?6:min===10?15:min===8?12:10
 let rest=home?45:j<3?60+30*(g.rest??(m===2?3:2)):75
 return {id,sets,min,max,rest}
 })
 return {phase,duration,list,back,mode:m,home:home&&phase!==3}
}
function strength(){
 if(session)return '<section class="hero"><small>ZWISCHENSTAND</small><h1>'+labels[session.phase]+'</h1><p>'+session.rows.length+(session.rows.length===1?' Satz':' Sätze')+' erfasst</p><button class="cta" onclick="enableAudio();focusView()">Fortsetzen</button><button onclick="discard()">Einheit verwerfen</button></section>'
 let {phase,rest,distance,last}=schedule(),p=buildPlan(phase),i=rest?(phase*2+7)%8:phase*2
 let card=phase===3,total=p.list.reduce((a,b)=>a+b.sets,0)
 let heading=rest||statusChoice===2?'Erholung':labels[phase]
 return placeBar()+(home&&!card?'<div class="seg"><button aria-current="'+shortHome+'" onclick="shortHome=true;show(0)">15 Min. · Express</button><button aria-current="'+!shortHome+'" onclick="shortHome=false;show(0)">30 Min. · Komplett</button></div><p>Mit Körpergewicht, Rucksack und Wasserflaschen. Zählt für die aktuelle Rotation.</p>':'')+editor()+'<section class="hero"><small>TAG '+(i+1)+' VON 8 · '+modes[p.mode].toUpperCase()+'</small><h1>'+heading+'</h1><div class="cycle">'+['A','–','B','–','C','–','♥','–'].map((l,j)=>'<span class="'+(i===j?'now':'')+'">'+l+'</span>').join('')+'</div><p>'+(rest?'Nächster Termin ab '+dateShort(shiftDate(last.d,2))+' · '+labels[phase]+'. Heute ist Erholung eingeplant.':statusChoice===2?'Pausiere heute. Die nächste Einheit bleibt für dich vorgemerkt.':p.back?'Nach einer Pause oder bei wenig Energie etwas leichter einsteigen.':last?.effort==='Schwer'?'Zuletzt war es schwer. Prüfe deine Erholung und wähle bei Bedarf „Leicht einsteigen“.':'A, B und C wechseln sich mit Ruhetagen ab. Danach folgt Cardio und ein weiterer Ruhetag.')+'</p>'+startControls(rest)+'</section><div class="row"><h2>'+(rest||statusChoice===2?'Als Nächstes · '+labels[phase]:'Dein Plan')+'</h2><button onclick="show(5)">Ziele</button></div><section><small>CA. '+p.duration+' MIN'+(card?' · AUSDAUER':' · '+p.list.length+' ÜBUNGEN · '+total+' SÄTZE')+'</small>'+(card?'<p>5 Min. locker starten, '+(p.duration-10)+' Min. im Gesprächstempo und 5 Min. auslaufen.</p>':p.list.map(a=>'<div class="line"><span>'+names[a.id]+'</span><b>'+a.sets+' × '+a.min+'–'+a.max+'</b></div>').join('')+'<p>'+(home?'Kurz mobilisieren':'5–8 Minuten aufwärmen')+', dann leichte Vorbereitungssätze. Lass etwa '+(p.back?'drei':'zwei')+' saubere Wiederholungen in Reserve. Rumpfübungen je Seite.</p>')+'</section>'
}
function stash(){if(session)localStorage.setItem(draftKey,JSON.stringify(session));else localStorage.removeItem(draftKey)}
function startControls(rest){
 const recovery=rest?'<button onclick="show(1)">Lockere Mobility</button>':''
 const choice='<label>Tagesform<select onchange="statusChoice=+this.value;show(0)">'+['Erholt','Leicht einsteigen','Erholung nötig'].map((v,j)=>'<option value="'+j+'" '+(j===statusChoice?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 const start=statusChoice===2?'<p>Für einen Start wähle „Erholt“ oder „Leicht einsteigen“.</p>':rest?
  '<button onclick="startWorkout(true)">Trotz Ruhetag trainieren</button>':
  '<button class="cta" onclick="startWorkout()">Training starten</button>'
 return recovery+choice+start
}
function startWorkout(early=false){
 if(session||statusChoice===2)return
 const {phase,rest}=schedule()
 if(rest&&(!early||!confirm(labels[phase]+' heute starten? Nach dem Speichern zählt die Einheit für die Rotation. Morgen ist dann wieder Erholung vorgesehen.')))return
 enableAudio()
 session={...buildPlan(phase),started:Date.now(),pos:0,rows:[],end:0,inputs:{},delays:{}}
 stash();focusView()
}
function discard(){if(confirm('Ungespeicherte Einheit verwerfen?')){session=null;stash();show(0)}}
function stamp(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')}
function tick(){
 if(!session)return
 let time=$('#clock'),remaining=Math.max(0,Math.ceil((session.end-Date.now())/1000))
 if(time)time.textContent=remaining?stamp(remaining):'Bereit'
 if($('#elapsed'))$('#elapsed').textContent=stamp(Math.floor((Date.now()-session.started)/1000))
 const dial=$('#dial')
 if(dial)dial.style.setProperty('--arc',Math.min(360,(Date.now()-session.started)*360/(session.duration*60000))+'deg')
 if(!remaining&&session.end){
 session.end=0;stash();chime();navigator.vibrate?.(150)
 if(time){focusView();$('output').textContent='Pause vorbei · Nächster Satz'}
 }
}
setInterval(tick,500)
function timer(delta){
 if(delta===0)session.end=0
 else session.end=Math.max(0,session.end+delta*1000)
 stash();focusView()
}
function focusView(){
 let s=session
 if(!s)return
 active=0;document.body.classList.add('focus');$('output').textContent=''
 let a=s.list[s.pos],done=s.rows.filter(r=>r.id===a?.id),last=done.at(-1)
 let h=clockBar(s)
 let u=a?unitFor(a.id):'kg'
 let undo=s.rows.length?'<button onclick="undoSet()">Letzten Satz korrigieren</button>':''
 if(s.phase===3){
 h+='<section><small>CARDIO · '+s.duration+' MIN</small><h1>Ausdauer</h1><p>5 Minuten locker starten, '+(s.duration-10)+' Minuten im Gesprächstempo, 5 Minuten locker auslaufen.</p><form onsubmit="endSession(event)"><label>Tatsächliche Minuten<input type="number" name="minutes" min="1" max="1440" required></label>'+effort()+'</form></section>'
 }else if(s.end>Date.now()){
 h+='<section class="center"><small>SATZPAUSE</small><strong id="clock" role="timer">'+stamp(Math.ceil((s.end-Date.now())/1000))+'</strong><p>Weiter mit '+names[a.id]+' · Satz '+(done.length+1)+' von '+a.sets+'</p><div class="row"><button onclick="timer(-15)">−15 s</button><button onclick="timer(15)">+15 s</button></div><button class="cta" onclick="timer(0)">Pause beenden</button></section>'+undo
 }else if(a&&!s.review){
 let delay=s.delays[a.id]??a.rest
 h+='<section><small>ÜBUNG '+(s.pos+1)+' / '+s.list.length+' · SATZ '+(done.length+1)+' / '+a.sets+'</small><h1>'+names[a.id]+'</h1><b>'+a.min+'–'+a.max+' Wiederholungen'+(side(a.id)?' je Seite':'')+'</b>'+previous(a)+done.map((r,j)=>'<div class="line">Satz '+(j+1)+'<b>'+r.reps+' × '+quantity(r.kg,u)+'</b></div>').join('')+'<div class="seg">'+['kg','lb'].map(v=>'<button aria-current="'+(u===v)+'" onclick="switchUnit('+a.id+',this.textContent)">'+v+'</button>').join('')+'</div><form onsubmit="logSet(event)"><div class="row">'+[['reps','Wdh.',1],['kg','Gewicht ('+u+')',0]].map(([key,l,min])=>'<label>'+l+'<input autocomplete="off" type="number" inputmode="'+(min?'numeric':'decimal')+'" min="'+min+'" max="'+(min||u==='kg'?1000:2204.62)+'" step="'+(min?'1':'any')+'" name="'+key+'" required value="'+(s.inputs[key]??(last?(min?last.reps:convert(last.kg,u)):''))+'" oninput="session.inputs[this.name]=this.value;stash()"></label>').join('')+'</div><label>Pause nach diesem Satz (Sek.)<input type="number" name="delay" min="0" max="900" required value="'+delay+'" oninput="session.delays['+a.id+']=this.value;stash()"></label><button class="cta">Satz speichern</button></form><button onclick="moreSets('+s.pos+')">＋ Satz ergänzen</button>'+noteBox(a.id)+'</section><details><summary>Weitere Optionen</summary>'+undo+'<button onclick="skipExercise()">Andere Übung vorziehen</button>'+(s.rows.length?'<button onclick="session.review=true;stash();focusView()">Vorzeitig abschließen</button>':'')+'</details>'
 }else{
 h+='<section><small>'+s.rows.length+' SÄTZE</small><h1>Deine Einheit</h1>'+rowsText(s.rows)+'<form onsubmit="endSession(event)">'+effort()+'</form></section>'+undo+(a?'<button onclick="session.review=false;stash();focusView()">Weitertrainieren</button>':'')
 }
 if(a&&!s.review)h=switcher(s)+h
 if(s.phase!==3&&s.rows.length)h+=extraButtons()
 $('main').innerHTML=h;scrollTo(0,0);tick()
}
function effort(){return '<label>Wie war die Einheit?<select name="effort"><option>Passend</option><option>Leicht</option><option>Schwer</option></select></label><button class="cta">Training abschließen</button>'}
function logSet(e){
 e.preventDefault()
 let f=new FormData(e.target),s=session,a=s.list[s.pos]
 if(!a||s.end>Date.now())return
 enableAudio()
 const unit=unitFor(a.id)
 s.rows.push({id:a.id,unit,kg:+f.get('kg')*(unit==='lb'?pound:1),reps:+f.get('reps'),sets:1})
 s.inputs={}
 if(!openExercise(s.pos))goToExercise(nextOpen(1),false)
 s.end=s.pos<s.list.length&&+f.get('delay')?Date.now()+1000*f.get('delay'):0
 stash();focusView()
}
function undoSet(){
 let r=session.rows.pop()
 goToExercise(session.list.findIndex(a=>a.id===r.id),false);session.end=0;session.review=false
 session.inputs={reps:r.reps,kg:convert(r.kg,unitFor(r.id))};stash();focusView()
}
function openExercise(i){
 const a=session.list[i]
 return a&&session.rows.filter(r=>r.id===a.id).length<a.sets
}
function nextOpen(direction){
 const len=session.list.length
 for(let j=1;j<=len;j++){
 const i=(session.pos+direction*j+len)%len
 if(openExercise(i))return i
 }
 return len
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
 touchStart=session&&session.phase!==3&&session.pos<session.list.length&&!session.review&&document.body.classList.contains('focus')&&e.touches.length===1&&!e.target.closest('input,select,button,summary,textarea')?e.touches[0]:null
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
 let item={d:day(),effort:f.get('effort'),...(card?{k:'Cardio',minutes:+f.get('minutes')}:{k:'Kraft',i:s.phase*3,rows:s.rows,home:!!s.home,notes:s.notes||{}})}
 if(!card&&!s.rows.length)return
 try{update([...log,item])}catch{return alert('Speichern fehlgeschlagen. Dein Zwischenstand bleibt erhalten.')}
 session=null;stash();completed=true;statusChoice=0;month=day().slice(0,7);show(2)
}
function rowsText(rows,notes={}){
 return [...new Set(rows.map(r=>r.id))].map(id=>'<p><b>'+names[id]+'</b><br>'+rows.filter(r=>r.id===id).map(r=>(r.sets>1?r.sets+' Sätze · ':'')+r.reps+' × '+quantity(r.kg,r.unit||'kg')).join(' / ')+(notes?.[id]?'<br>'+escapeHTML(notes[id]):'')+'</p>').join('')
}
