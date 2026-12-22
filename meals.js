const meals=[
 ['Apfelporridge','50 g Haferflocken in 200 ml Milch köcheln. Einen Apfel würfeln und mit Zimt unterheben.'],
 ['Joghurt mit Beeren','200 g Naturjoghurt mit 100 g Beeren, 40 g Haferflocken und 1 EL Walnüssen mischen.'],
 ['Ei auf Vollkornbrot','2 Eier stocken lassen und mit 2 Scheiben Vollkornbrot, Tomate und Schnittlauch servieren.'],
 ['Bananenquark','200 g Quark mit etwas Wasser cremig rühren. Eine Banane, 30 g Haferflocken und 1 TL Mandelmus dazugeben.'],
 ['Birnenmüsli','Eine Birne raspeln und mit 50 g Haferflocken, 150 g Joghurt und 1 EL Kürbiskernen mischen.'],
 ['Frischkäsebrot','2 Scheiben Roggenbrot mit 100 g körnigem Frischkäse bestreichen. Mit Gurke und Radieschen belegen.'],
 ['Haferpfannkuchen','Eine Banane, 2 Eier und 40 g Haferflocken pürieren. In wenig Öl beidseitig durchbacken.'],
 ['Hähnchen mit Reis','70 g Reis kochen. 150 g Hähnchen in Streifen vollständig durchbraten. Mit 200 g gedünstetem Brokkoli und Zitronensaft mischen.'],
 ['Linsenpasta','80 g Vollkornnudeln kochen. Eine Möhre würfeln, mit 150 g gegarten Linsen und 200 g passierten Tomaten weich köcheln.'],
 ['Ofenlachs','250 g Kartoffelspalten mit 1 TL Öl bei 200 °C vorbacken. 150 g Lachs und 200 g Zucchini dazugeben und alles durchgaren.'],
 ['Kichererbsen-Couscous','70 g Couscous nach Packungsangabe quellen lassen. Mit 150 g gegarten Kichererbsen, Paprika, Gurke, Zitrone und Olivenöl mischen.'],
 ['Rind mit Gemüse','125 g Rinderstreifen in etwas Öl durchbraten. 250 g Gemüse mitbraten und mit Reis (70 g vor dem Kochen) servieren.'],
 ['Tofu-Curry','150 g Tofu würfeln und anbraten. Mit 200 g Gemüse, Curry und 100 ml Kokosmilch köcheln. Dazu 60 g Reis kochen.'],
 ['Kartoffeln mit Kräuterquark','300 g Kartoffeln garen. 200 g Quark mit Kräutern und Zitronensaft verrühren. Mit einem Gurkensalat servieren.'],
 ['Bohnensalat','150 g gegarte weiße Bohnen mit Tomate, Gurke, 50 g Feta, Essig und Öl mischen. Dazu Vollkornbrot.'],
 ['Spinatomelett','150 g Blattspinat dünsten, 2 verquirlte Eier darübergeben und vollständig stocken lassen. Dazu Roggenbrot.'],
 ['Gemüsewraps','2 kleine Vollkornwraps mit 60 g Hummus bestreichen. Mit Möhrenstreifen, Salat und Paprika aufrollen.'],
 ['Tomatensuppe','Eine Zwiebel andünsten. Mit 300 g Tomaten und 100 g gegarten weißen Bohnen köcheln und pürieren. Mit Brot servieren.'],
 ['Bunter Nudelsalat','75 g Nudeln kochen, abkühlen lassen und mit 100 g Mozzarella, Tomaten, Rucola und Balsamico mischen.'],
 ['Hähnchen-Pita','120 g Hähnchen vollständig durchbraten. Mit Salat, Gurke und 2 EL Joghurt in ein Pitabrot füllen.'],
 ['Linsensuppe','70 g rote Linsen mit 200 g gewürfeltem Suppengemüse in 400 ml Brühe weich kochen. Mit Kreuzkümmel abschmecken.']]
const slots=['Frühstück','Mittagessen','Abendessen']
let selected=new Date().toLocaleDateString('sv-SE')
function shiftDate(d,n){let t=new Date(d+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function weekday(d){return (new Date(d+'T12:00Z').getUTCDay()+6)%7}
function mealAt(d,s){return log.find(x=>x.k==='Essen'&&x.d===d&&x.s===s)}
meals.push(['Quark mit Whey & Obst','250 g Magerquark mit 25 g Whey und etwas Wasser cremig rühren. 150 g Obst nach Wahl darauf verteilen.'],
['Chili mit Reis','Rinderhack durchbraten. Bohnen, Mais und Tomaten zugeben, mit Paprika würzen und 15 Minuten köcheln. Reis separat garen.'],
['Rotes Linsencurry','Linsen mit Tomaten, Kokosmilch und Curry weich köcheln. Spinat unterheben und mit Reis servieren.'],
['Mediterranes Ofenblech','Kartoffeln klein schneiden und bei 200 °C 20 Minuten vorbacken. Zucchini, Paprika, Öl und Feta zugeben und weitere 20 Minuten garen.'],
['Puten-Bolognese','Putenhack vollständig durchbraten. Geraspelte Möhren und Tomaten zugeben, 15 Minuten köcheln. Mit Vollkornnudeln portionieren.'],
['Erdnuss-Tofu mit Brokkoli','Tofu würfeln und anbraten. Brokkoli dünsten. Erdnussmus mit Wasser und Sojasauce verrühren, alles mit gekochtem Reis mischen.'])
// kcal, protein in grams, ingredients for one portion
const food=[
[385,14,'50 g Haferflocken|200 ml Milch|1 Stk Apfel|1 Prise Zimt'],
[430,16,'200 g Naturjoghurt|100 g Beeren|40 g Haferflocken|10 g Walnüsse'],
[390,21,'2 Stk Eier|2 Scheiben Vollkornbrot|1 Stk Tomate|5 g Schnittlauch'],
[400,32,'200 g Magerquark|1 Stk Banane|30 g Haferflocken|5 g Mandelmus'],
[405,14,'1 Stk Birne|50 g Haferflocken|150 g Naturjoghurt|10 g Kürbiskerne'],
[340,21,'2 Scheiben Roggenbrot|100 g Körniger Frischkäse|100 g Gurke|50 g Radieschen'],
[450,19,'1 Stk Banane|2 Stk Eier|40 g Haferflocken|5 ml Öl'],
[530,45,'70 g Reis|150 g Hähnchen|200 g Brokkoli|10 ml Zitronensaft|5 ml Öl'],
[555,26,'80 g Vollkornnudeln|1 Stk Möhre|150 g Linsen (gegart)|200 g Passierte Tomaten'],
[590,38,'250 g Kartoffeln|5 ml Öl|150 g Lachs|200 g Zucchini'],
[570,22,'70 g Couscous|150 g Kichererbsen (gegart)|1 Stk Paprika|100 g Gurke|10 ml Zitronensaft|5 ml Olivenöl'],
[560,36,'125 g Rinderstreifen|5 ml Öl|250 g Mischgemüse|70 g Reis'],
[640,28,'150 g Tofu|200 g Mischgemüse|2 g Curry|100 ml Kokosmilch|60 g Reis|5 ml Öl'],
[395,31,'300 g Kartoffeln|200 g Magerquark|10 g Kräuter|10 ml Zitronensaft|150 g Gurke'],
[480,25,'150 g Weiße Bohnen (gegart)|1 Stk Tomate|100 g Gurke|50 g Feta|10 ml Essig|5 ml Öl|1 Scheiben Vollkornbrot'],
[370,24,'150 g Blattspinat|2 Stk Eier|2 Scheiben Roggenbrot'],
[490,15,'2 Stk Kleine Vollkornwraps|60 g Hummus|1 Stk Möhre|50 g Salat|1 Stk Paprika'],
[400,18,'1 Stk Zwiebel|300 g Tomaten|100 g Weiße Bohnen (gegart)|2 Scheiben Vollkornbrot|5 ml Öl'],
[570,31,'75 g Vollkornnudeln|100 g Mozzarella|150 g Tomaten|30 g Rucola|10 ml Balsamico'],
[415,36,'120 g Hähnchen|50 g Salat|100 g Gurke|30 g Naturjoghurt|1 Stk Pitabrot'],
[340,20,'70 g Rote Linsen|200 g Suppengemüse|400 ml Brühe|1 g Kreuzkümmel'],
[345,51,'250 g Magerquark|25 g Whey|150 g Obst'],
[650,41,'125 g Rinderhack|100 g Kidneybohnen (gegart)|50 g Mais|200 g Passierte Tomaten|50 g Reis|2 g Paprikapulver'],
[620,25,'70 g Rote Linsen|150 g Passierte Tomaten|75 ml Kokosmilch|2 g Curry|100 g Blattspinat|45 g Reis'],
[540,22,'300 g Kartoffeln|150 g Zucchini|1 Stk Paprika|10 ml Öl|75 g Feta'],
[590,43,'150 g Putenhack|1 Stk Möhre|200 g Passierte Tomaten|75 g Vollkornnudeln'],
[610,36,'180 g Tofu|200 g Brokkoli|20 g Erdnussmus|10 ml Sojasauce|55 g Reis']]
const breakfast=[21,0,1,2,3,4,5,6],mains=[22,23,24,25,26,...Array.from({length:14},(_,i)=>7+i)]
// Preserve the former implicit breakfast only on existing installations.
if(localStorage.getItem('smity.firstBreakfast')===null)
 localStorage.setItem('smity.firstBreakfast',localStorage.getItem('fit.device')?'21':'-1')
const prefs=()=>log.find(x=>x.k==='Ziel')||{kcal:0,protein:0,work:0,mob:0,b:localStorage.getItem('smity.firstBreakfast')==='21'?21:-1}
const plan=(d,s)=>mealAt(d,s)?.i??(!s&&prefs().b!==-1?prefs().b:s*7+weekday(d))
function totals(d,done=false){
 return slots.reduce((a,_,s)=>{if(!done||mealAt(d,s)?.done){let f=food[plan(d,s)];a[0]+=f[0];a[1]+=f[1]}return a},extraTotals(d))
}
function options(ids,id){return ids.map(i=>'<option value="'+i+'" '+(id===i?'selected':'')+'>'+(i===-1?'Täglich wechseln':meals[i][0])+'</option>').join('')}
function goals(){
 const g=prefs(),w=historyOf('Gewichtsziel')[0],today=day(),start=shiftDate(today,-weekday(today))
 const count=k=>historyOf(k).filter(x=>x.d>=start&&x.d<=today).length
 const field=(k,l,max)=>`<label>${l}<input name="${k}" type="number" inputmode="numeric" min="1" max="${max}" placeholder="Offen" value="${g[k]||''}"></label>`
 const metric=(title,val,target,unit='')=>`<div><small>${title}</small><b>${val}${target?' / '+target:''}${unit}</b>${target?'<progress max="'+target+'" value="'+val+'"></progress>':''}</div>`
 const eaten=totals(today,true),saved=historyOf('Ziel').length
 return `<h1>Meine Ziele</h1>
 <section class="gsummary"><small>DIESE WOCHE</small><div class="gpair">${metric('Kraft',count('Kraft'),g.work)}${metric('Mobility',count('Mobility'),g.mob)}</div>
 <small>HEUTE GEGESSEN</small><div class="gpair">${metric('Kalorien',eaten[0],g.kcal,' kcal')}${metric('Eiweiß',eaten[1],g.protein,' g')}</div></section>
 <form id="goalForm" onsubmit="setGoals(event)">
 <p>${saved?'Tippe auf einen Bereich, um ihn anzupassen.':'Tippe auf einen Bereich. Alle Zahlenfelder sind optional.'}</p>
 <details><summary>Training<span>${modes[g.mode??0]} · ${[45,55,60][g.duration??1]} Min.</span></summary>${trainingOptions(g)}</details>
 <details><summary>Wochenziele<span>${g.work||g.mob?(g.work||'–')+' × Kraft · '+(g.mob||'–')+' × Mobility':'Noch offen'}</span></summary>
 <div class="gpair">${field('work','Kraft',99)}${field('mob','Mobility',99)}</div><p>Einheiten pro Woche, jeweils ab Montag. Die Rotation bleibt gleich.</p></details>
 <details><summary>Ernährung<span>${g.kcal?g.kcal+' kcal':'Kalorien offen'} · ${g.protein?g.protein+' g Eiweiß':'Eiweiß offen'}</span></summary>
 <div class="gpair">${field('kcal','Kalorien · kcal',20000)}${field('protein','Eiweiß · g',1000)}</div>
 <label>Frühstück<select name="b">${options([-1,...breakfast],g.b)}</select></label>
 <p>Die Tagesziele helfen beim Vergleich und beim Sortieren der Rezepte. Einzeln gewählte Mahlzeiten bleiben erhalten.</p></details>
 <details><summary>Gewicht<span>${w?w.start+' → '+w.goal+' kg':'Optional'}</span></summary>
 <div class="gpair">${['Start','Ziel'].map((l,i)=>'<label>'+l+' · kg<input name="mass'+i+'" inputmode="decimal" placeholder="Offen" value="'+(w?(i?w.goal:w.start):'')+'"></label>').join('')}</div>
 <p>Gleiche Werte bedeuten Gewicht halten. Unter Training findest du dein Wiegeprotokoll.</p></details>
 <div class="gsave"><button class="cta">Ziele speichern</button></div>
 </form>`
}
function setGoals(e){
 e.preventDefault()
 const form=e.target,g={k:'Ziel',d:day()},data=new FormData(form)
 for(const k of ['mode','arms','duration','rest','kcal','protein','work','mob','b'])g[k]=Number(data.get(k))
 const [start,goal]=['mass0','mass1'].map(k=>Number(data.get(k).trim().replace(',','.')))
 const old=historyOf('Gewichtsziel')[0]
 let next=log.filter(x=>x.k!=='Ziel')
 if(start||goal||old||Number.isNaN(start)||Number.isNaN(goal)){
  if(!Weight.valid(start)||!Weight.valid(goal)){
   form.elements.mass0.closest('details').open=true
   form.elements[Weight.valid(start)?'mass1':'mass0'].focus()
   return alert('Bitte Start und Ziel gemeinsam in kg eintragen.')
  }
  if(!old||old.start!==start||old.goal!==goal)next.push({k:'Gewichtsziel',d:day(),start,goal})
 }
 save([...next,g],5)
}
document.addEventListener('invalid',e=>{
 const group=e.target.closest?.('#goalForm details')
 if(group)group.open=true
},true)
function basket(ids){
 let list=new Map()
 for(let id of ids)for(let line of food[id][2].split('|')){
 let i=line.indexOf(' '),key=line.slice(i+1)
 list.set(key,(list.get(key)||0)+Number(line.slice(0,i)))
 }
 return [...list].sort(([a],[b])=>a.slice(a.indexOf(' ')).localeCompare(b.slice(b.indexOf(' ')),'de')).map(([k,v])=>v+' '+(v===1?k.replace('Scheiben ','Scheibe '):k))
}
function dateShort(d){return d.slice(5).split('-').reverse().join('.')+'.'}
function shopping(){
 let monday=shiftDate(selected,-weekday(selected)),ids=Array.from({length:7},(_,i)=>slots.map((_,s)=>plan(shiftDate(monday,i),s))).flat()
 return '<details><summary>Wocheneinkauf · '+dateShort(monday)+' – '+dateShort(shiftDate(monday,6))+'</summary><p>Alle 21 Mahlzeiten für eine Person, einschließlich bereits gegessener Portionen.</p>'+basket(ids).map(line=>{
 let key='shop-'+monday+'-'+line
 return '<label class="check"><input type="checkbox" data-key="'+key+'" '+(localStorage.getItem(key)?'checked':'')+' onchange="this.checked?localStorage.setItem(this.dataset.key,1):localStorage.removeItem(this.dataset.key)">'+line+'</label>'
 }).join('')+'</details>'
}
function calendar(){
 let w=weekday(selected)
 return '<section class="hero"><small>DEIN WOCHENPLAN · MISCHKOST</small><h1>'+new Date(selected+'T12:00Z').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})+'</h1><div class="week">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map((l,i)=>'<button aria-current="'+(w===i)+'" onclick="moveDay('+(i-w)+')">'+l+'</button>').join('')+'</div><div class="row"><button onclick="moveDay(-7)">← Woche</button><button onclick="selected=day();show(4)">Heute</button><button onclick="moveDay(7)">Woche →</button></div></section>'
}
function moveDay(n){selected=shiftDate(selected,n);show(4)}
function assign(s,i,n,done=false){
 let dates=Array.from({length:n},(_,j)=>shiftDate(selected,j))
 if((n>1||i!==plan(selected,s))&&dates.some(d=>mealAt(d,s)?.done))return alert('Bereits gegessene Mahlzeiten bleiben erhalten. Wähle einen anderen Zeitraum.')
 if(n>1&&dates.some(d=>mealAt(d,s)&&plan(d,s)!==i)&&!confirm('Andere geplante Rezepte in diesen drei Tagen ersetzen?'))return
 if(n>1)foodPage=1
 save([...log.filter(x=>!(x.k==='Essen'&&x.s===s&&dates.includes(x.d))),...dates.map(d=>({d,k:'Essen',s,i,done}))],4)
 $('#slot'+s)?.scrollIntoView?.()
}
