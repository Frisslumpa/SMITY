// One record per local calendar day. All calculations use measured values only.
const Weight=(()=>{
 const valid=n=>Number.isFinite(n)&&n>0&&n<=1000
 const kg=n=>n.toLocaleString('de-DE',{useGrouping:false,minimumFractionDigits:1,maximumFractionDigits:2})
 const delta=n=>(n>0?'+':'')+kg(n)+' kg'
 const date=d=>d.split('-').reverse().join('.')
 const rows=()=>historyOf('Gewicht').slice().sort((a,b)=>a.d.localeCompare(b.d))
 const settings=()=>historyOf('Gewichtsziel')[0]
 const mean=a=>a.length?a.reduce((s,x)=>s+x.kg,0)/a.length:null
 const within=(a,l,r)=>a.filter(x=>x.d>=l&&x.d<=r)
 const back=(d,n)=>shiftDate(d,-n)
 const span=(l,r)=>Math.round((Date.parse(r)-Date.parse(l))/86400000)
 const read=id=>Number($('#'+id).value.trim().replace(',','.'))
 let range=30,expanded=false,points=[]
 function commit(item,remove=false){
  const next=log.filter(x=>x.k!==item.k||item.k==='Gewicht'&&x.d!==item.d)
  if(!remove)next.push(item)
  try{update(next)}catch{return alert('Nicht gespeichert. Bitte freien Speicher prüfen.')}
  redraw(remove?'Eintrag gelöscht.':'Lokal gespeichert.')
 }
 function redraw(msg=''){
  $('#weigh').outerHTML=panel()
  $('#weighMsg').textContent=msg
 }
 function select(d){
  const x=rows().find(x=>x.d===d)
  $('#wd').value=d;$('#wk').value=x?kg(x.kg):''
  $('#ws').textContent=x?'Ändern':'Speichern'
  $('#weighMsg').textContent=''
 }
 function edit(d){select(d);$('#wk').focus();$('#weigh').scrollIntoView({block:'start'})}
 function store(){
  const d=$('#wd').value,n=read('wk')
  if(!d||d>day()||d<'1900-01-01'||!valid(n))return alert('Bitte Datum und gültiges Gewicht in kg eingeben.')
  const old=rows().find(x=>x.d===d)
  if(old&&old.kg!==n&&!confirm(date(d)+' von '+kg(old.kg)+' auf '+kg(n)+' kg ändern?'))return
  commit({k:'Gewicht',kg:n,d})
 }
 function remove(d){if(confirm('Gewicht vom '+date(d)+' löschen?'))commit({k:'Gewicht',d},true)}
 function setGoal(){
  const start=read('wstart'),goal=read('wgoal')
  if(!valid(start)||!valid(goal))return alert('Bitte Start und Ziel in kg eingeben.')
  commit({k:'Gewichtsziel',d:day(),start,goal})
 }
 function progress(g,n){
  if(!g||n==null)return ''
  if(g.start===g.goal)return '<p>Gewicht halten · '+delta(n-g.goal)+' zum Ziel</p>'
  const p=Math.max(0,Math.min(100,(n-g.start)/(g.goal-g.start)*100))
  return '<div class="row"><b>'+Math.floor(p+1e-9)+' % zum Ziel</b><span>'+kg(g.goal)+' kg</span></div><progress max="100" value="'+p+'"></progress>'
 }
 function panel(){
  const a=rows(),last=a.at(-1),today=last?.d===day(),g=settings()
  return `<section id="weigh"><div class="row"><small>GEWICHT · KG</small><button aria-expanded="${expanded}" onclick="Weight.toggle()">${expanded?'Schließen ↑':'Verlauf & Ziel ↓'}</button></div>
  <form onsubmit="Weight.store();return false"><input aria-label="Wiegedatum" id="wd" type="date" min="1900-01-01" max="${day()}" required value="${day()}" onchange="Weight.select(this.value)">
  <input id="wk" aria-label="Gewicht in kg" placeholder="kg" inputmode="decimal" required value="${today?kg(last.kg):''}"><button id="ws" class="cta">${today?'Ändern':'Speichern'}</button></form>
  <div id="weighMsg" role="status"></div>
  ${last?'<p>Zuletzt · '+date(last.d)+' · '+kg(last.kg)+' kg</p>':''}${progress(g,last?.kg)}
  ${expanded?`<form class="wgoal" onsubmit="Weight.setGoal();return false"><label>Start · kg<input required id="wstart" inputmode="decimal" value="${g?kg(g.start):a.length?kg(a[0].kg):''}"></label><label>Ziel · kg<input required id="wgoal" inputmode="decimal" value="${g?kg(g.goal):''}"></label><button>Ziel sichern</button></form>
  <div class="wranges">${[7,14,30,90,180,0].map(n=>'<button aria-pressed="'+(range===n)+'" onclick="Weight.period('+n+')">'+(n||'Alle')+'</button>').join('')}</div>
  <small>ZEITRAUM IN TAGEN</small><div id="wgraph">${graph(a,g)}</div>
  ${analysis(a,day())}
  <details><summary>Alle Messungen (${a.length})</summary>${a.reverse().map(x=>`<div class="row"><button onclick="Weight.edit('${x.d}')">${date(x.d)} · ${kg(x.kg)} kg ✎</button><button aria-label="Messung vom ${date(x.d)} löschen" onclick="Weight.remove('${x.d}')">Löschen</button></div>`).join('')}</details>`:''}</section>`
 }
 function graph(a,g){
  const end=day(),start=range?back(end,range-1):a[0]?.d||end
  const days=span(start,end)
  const data=within(a,start,end)
  if(!data.length)return '<p>Keine Messung in diesem Zeitraum.</p>'
  let j=0,sum=0
  points=[]
  for(let i=0;i<a.length;i++){
   const x=a[i];sum+=x.kg
   while(span(a[j].d,x.d)>6)sum-=a[j++].kg
   if(x.d>=start&&x.d<=end)points.push({...x,avg:sum/(i-j+1),count:i-j+1,x:days?48+276*span(start,x.d)/days:186})
  }
  const v=points.flatMap(x=>[x.kg,x.avg]);if(g)v.push(g.goal)
  const min=Math.min(...v)-.3,max=Math.max(...v)+.3,y=n=>158-140*(n-min)/(max-min)
  const line=(k,c,r)=>'<path fill="none" stroke="'+c+'" stroke-width="2" d="'+points.map((p,i)=>(!i||span(points[i-1].d,p.d)>1?'M':'L')+p.x+' '+y(p[k])).join(' ')+'"/>'+points.map(p=>'<circle cx="'+p.x+'" cy="'+y(p[k])+'" r="'+r+'" fill="'+c+'"/>').join('')
  const ticks=[0,1,2,3,4].map(i=>`<path d="M46 ${18+i*35}H326" stroke="#424246"/><text x="42" text-anchor="end" y="${22+i*35}">${kg(max-i*(max-min)/4)}</text>`).join('')
  const dates=(days?[0,.5,1]:[.5]).map(t=>`<text x="${48+t*276}" y="181" text-anchor="${t===0?'start':t===1?'end':'middle'}">${date(shiftDate(start,Math.round(t*days)))}</text>`).join('')
  return `<p><span style="color:#6cb6ff">● Tageswert</span>　<span style="color:#59e5bb">● Ø 7 Tage</span>${g?'　<span style="color:#ffbf59">┄ Ziel</span>':''}</p>
  <svg aria-label="Gewicht in Kilogramm nach Datum" viewBox="0 0 336 190" onpointerdown="this.setPointerCapture(event.pointerId);Weight.pick(event,this)" onpointermove="if(event.buttons)Weight.pick(event,this)">${ticks+dates}${g?'<path stroke="#ffbf59" stroke-dasharray="5 4" d="M46 '+y(g.goal)+'H326"/>':''}${line('kg','#6cb6ff',3.3)+line('avg','#59e5bb',2)}<path id="wcursor" stroke="white" opacity=".55" d="M${points.at(-1).x} 12V162"/></svg>
  <div id="wread" aria-live="polite">${detail(points.at(-1))}</div><input id="wr" aria-label="Messung auswählen" type="range" min="0" max="${points.length-1}" value="${points.length-1}" oninput="Weight.inspect(+this.value)">
  <p>Der Schnitt umfasst die Messungen der letzten sieben Kalendertage. Lücken bleiben offen.</p>`
 }
 function detail(p){return date(p.d)+' · '+kg(p.kg)+' kg<br>Ø '+kg(p.avg)+' kg aus '+p.count+' von 7 Tagen'}
 function inspect(i){const p=points[i];$('#wr').value=i;$('#wcursor').setAttribute('d','M'+p.x+' 12V162');$('#wread').innerHTML=detail(p)}
 function pick(e,svg){
  const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)*336/b.width
  inspect(points.reduce((best,p,i)=>Math.abs(p.x-x)<Math.abs(points[best].x-x)?i:best,0))
 }
 // Compare best loads at identical rep counts, one vote per exercise.
 function strengthTrend(from,to){
  const best=new Map(),changes=new Map()
  for(const x of within(historyOf('Kraft'),from,to)){
   for(const r of x.rows){
    if(!r.kg)continue
    const key=r.id+'-'+r.reps
    if(!best.has(key))best.set(key,new Map())
    const days=best.get(key)
    days.set(x.d,Math.max(days.get(x.d)||0,r.kg))
   }
  }
  for(const [key,days] of best){
   const [id,reps]=key.split('-'),ds=[...days.keys()].sort()
   if(ds.length<2)continue
   const first=days.get(ds[0]),last=days.get(ds.at(-1)),duration=span(ds[0],ds.at(-1))
   if(!changes.has(id)||changes.get(id).duration<duration)changes.set(id,{duration,id,reps,first,last})
  }
  const arr=[...changes.values()],up=arr.filter(x=>x.last>x.first).length,down=arr.filter(x=>x.last<x.first).length
  return {weak:down>up,up,html:arr.length?`<details><summary>Kraft · ${up} stärker, ${down} schwächer, ${arr.length-up-down} gleich</summary><p>Beste Last am ersten und letzten vergleichbaren Tag bei gleicher Wiederholungszahl. Je Übung zählt der längste Vergleich.</p>${arr.map(x=>'<p>'+names[x.id]+' · '+x.reps+' Wdh. · '+kg(x.first)+' → '+kg(x.last)+' kg</p>').join('')}</details>`:'<p>Kraft · Für einen Vergleich fehlen zwei Trainingstage mit derselben Übung, Last über null und gleicher Wiederholungszahl.</p>'}
 }
 function nutrition(from,to){
  const days=new Map()
  for(const x of within(log,from,to)){
   if(x.k!=='Zusatz'&&!(x.k==='Essen'&&x.done))continue
   if(!days.has(x.d))days.set(x.d,{sum:0,slots:new Set()})
   const rec=days.get(x.d)
   if(x.k==='Zusatz')rec.sum+=x.kcal
   else{rec.slots.add(x.s);rec.sum+=food[x.i][0]}
  }
  const all=[...days.values()],full=all.filter(x=>x.slots.size===3)
  const avg=arr=>Math.round(arr.reduce((s,x)=>s+x.sum,0)/arr.length)
  return {count:full.length,value:full.length?avg(full):0,html:all.length?'<p>Erfasst · Ø '+avg(all)+' kcal an '+all.length+' Tagen, auch Teiltage. Davon '+full.length+' Tage mit drei Mahlzeiten'+(full.length?' (Ø '+avg(full)+' kcal)':'')+'.</p>':'<p>Keine verzehrten Mahlzeiten erfasst.</p>'}
 }
 function compare(a,from,to){
  const first=within(a,from,shiftDate(from,6)),last=within(a,back(to,6),to)
  if(span(from,to)<13||first.length<3||last.length<3)return null
  return mean(last)-mean(first)
 }
 function advice(a,end){
  const from=back(end,27),g=settings(),n=nutrition(from,end),s=strengthTrend(from,end)
  const weeks=[0,1,2,3].map(i=>within(a,shiftDate(from,7*i),shiftDate(from,7*i+6)))
  if(weeks.some(w=>w.length<3))return 'Noch keine Kalorienanpassung. Für einen belastbareren Vergleich vier Wochen lang mindestens dreimal pro Woche unter ähnlichen Bedingungen wiegen.'
  const m=weeks.map(mean),change=m[3]-m[0],band=m[0]*.003
  if(!g)return 'Lege dein Gewichtsziel fest, damit die Empfehlung zu deiner Richtung passt.'
  if(n.count<20)return 'Kalorien vorerst beibehalten. In den letzten 28 Tagen sind '+n.count+' von mindestens 20 Tagen mit drei Mahlzeiten dokumentiert. Ergänze auch Snacks und Getränke.'
  if(s.weak)return 'Die vergleichbaren Lasten sinken überwiegend. Kalorien vorerst nicht senken. Prüfe Erholung, Trainingsbelastung und die Vollständigkeit deiner Einträge.'
  if(Math.abs(change)>m[0]*.03)return 'Dein Gewicht verändert sich deutlich. Keine weitere Anpassung auf eigene Faust. Bei unerwarteter Entwicklung fachlich abklären lassen.'
  const direction=Math.sign(g.goal-g.start),gap=g.goal-m[3]
  if(Math.abs(gap)<=band||direction&&gap*direction<0)return 'Zielbereich erreicht. Kalorien zunächst halten und den Wochenschnitt weiter beobachten.'
  if(direction&&change*direction>band||!direction&&Math.abs(change)<=band)return 'Der Trend passt zum Ziel. Behalte deine bisherige Kalorienaufnahme bei.'
  const sign=direction||Math.sign(gap)
  if((m[3]-m[2])*sign>band||!direction&&(m[3]-m[0])*sign>=0)return 'Die jüngste Entwicklung ist noch uneindeutig. Eine weitere Woche beobachten.'
  const target=prefs().kcal
  if(target&&Math.abs(target-n.value)>150)return 'Dein erfasster Schnitt von '+n.value+' kcal weicht vom Tagesziel ('+target+' kcal) ab. Prüfe zuerst die Einträge und dein bisheriges Ziel.'
  return 'Bei Ø '+n.value+' kcal an '+n.count+' Tagen mit drei Mahlzeiten passt der Trend noch nicht zum Ziel. Wenn die Einträge vollständig sind und das Ziel gesundheitlich passt, prüfe eine kleine '+(sign>0?'Erhöhung':'Senkung')+' der täglichen Kalorien. Nach zwei Wochen erneut vergleichen. Änderungen nur manuell unter Ziele.'
 }
 function analysis(a,end){
  const from=back(end,27),week=compare(a,back(end,13),end),trend=compare(a,from,end)
  const pair=a.slice(-2),short=pair.length===2&&span(pair[0].d,pair[1].d)<=3
  return `<h2>Dein Trend</h2>${short?'<p>Letzte zwei Messungen · '+delta(pair[1].kg-pair[0].kg)+'. Kurzfristige Schwankungen allein sind kein Grund zur Anpassung.</p>':''}
  <p>7 Tage gegenüber Vorwoche · ${week===null?'noch zu wenig Daten':delta(week)}<br>28 Tage · ${trend===null?'noch zu wenig Daten':delta(trend)}</p>
  <p>Verglichen werden erste und letzte Woche mit je mindestens drei Messungen. Die Auswertung ist unabhängig vom Diagrammzeitraum.</p>
  ${strengthTrend(from,end).html+nutrition(from,end).html}<b>Empfehlung · 28 Tage</b><p>${advice(a,end)}</p>`
 }
 function wrap(m){
  const from=m+'-01',next=shiftDate(from,32).slice(0,7)+'-01',end=back(next,1)<day()?back(next,1):day()
  if(end<from)return ''
  const a=rows(),part=within(a,from,end),trend=compare(a,from,end),s=strengthTrend(from,end)
  const msg=s.up?'Bei '+s.up+' Übungen hast du bei gleicher Wiederholungszahl mehr Gewicht bewegt.':s.weak?'Plane Zeit für Erholung ein und prüfe deine Lasten.':'Mit vergleichbaren Sätzen machst du deine Entwicklung sichtbar.'
  return `<section><small>${end===day()?'ZWISCHENSTAND':'MONATSRÜCKBLICK'} · ${m}</small><h2>Gewicht & Kraft</h2>
  <p>${part.length} Wiegetage${part.length?' · Ø '+kg(mean(part))+' kg':''}${part.length>1?'<br>Erste bis letzte Messung · '+delta(part.at(-1).kg-part[0].kg):''}</p>
  <p>${trend===null?'Für den Trend fehlen zwei getrennte Wochen mit je drei Messungen.':'Erste und letzte Woche im Schnitt · '+delta(trend)+'.'} ${msg}</p>
  ${s.html+nutrition(from,end).html}<h2>Nächster Monat</h2><p>${advice(a,end)}</p><small>28 TAGE BIS ${date(end)} · AKTUELLE ZIELE</small></section>`
 }
 return {valid,panel,wrap,select,edit,remove,store,setGoal,inspect,pick,toggle(){expanded=!expanded;redraw()},period(n){range=n;redraw()}}
})()

// Refresh an untouched date when the home-screen app returns on another day.
document.addEventListener('visibilitychange',()=>{
 const field=$('#wd')
 if(!document.hidden&&field&&field.max!==day()){
  const previous=field.max
  field.max=day()
  if(field.value===previous&&$('#wk').value===$('#wk').defaultValue)Weight.select(day())
 }
})
