let foodPage=0,mealSlot=1,sortMode=0
const foodPages=['Ernährung','Mein Tag','Rezepte & Einkauf','Meal Prep','Essen erfassen']
function extraTotals(d){
 return log.filter(x=>x.k==='Zusatz'&&x.d===d).reduce((a,x)=>[a[0]+x.kcal,a[1]+x.protein],[0,0])
}
function escapeHTML(t){return t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function openFood(i){
 foodPage=i
 if(i===3&&!mealSlot)mealSlot=1
 if(i===4&&selected>day())selected=day()
 show(4)
}
function daySummary(){
 const [k,p]=totals(selected,true),g=prefs()
 return '<section><small>GEGESSEN · '+dateShort(selected)+'</small><h2>'+k+' kcal · '+p+' g Eiweiß</h2>'+[[k,g.kcal,'kcal'],[p,g.protein,'g Eiweiß']].map(([n,t,u])=>t?'<progress max="'+t+'" value="'+n+'"></progress><div>'+n+' / '+t+' '+u+' · '+(n>t?n-t+' darüber':t-n+' offen')+'</div>':'').join('')+(!g.kcal&&!g.protein?'<button onclick="show(5)">Tagesziele setzen</button>':'')+'</section>'
}
function nutrition(){
 const top='<div class="row">'+(foodPage?'<button onclick="openFood(0)">‹ Ernährung</button>':'')+'<h2>'+foodPages[foodPage]+'</h2></div>'
 if(!foodPage)return '<h1>Ernährung</h1>'+daySummary()+['Tagesbilanz und Mahlzeiten','Gerichte wählen und Einkauf abhaken','Drei Tage zusammen planen','Foto, Diktat oder eigene Angaben'].map((l,i)=>'<button class="hub" onclick="openFood('+(i+1)+')"><span><b>'+foodPages[i+1]+'</b><br>'+l+'</span><span>›</span></button>').join('')
 if(foodPage===4)return top+captureFood()
 return top+calendar()+(foodPage===1?dailyMeals():recipes(foodPage===3))
}
function dailyMeals(){
 return daySummary()+(selected<=day()?'<button class="cta" onclick="openFood(4)">+ Essen erfassen</button>':'')+'<h2>Geplante Mahlzeiten</h2>'+slots.map((l,s)=>{
 let id=plan(selected,s),done=mealAt(selected,s)?.done
 return '<section id="slot'+s+'"><small>'+l.toUpperCase()+'</small><h2>'+meals[id][0]+'</h2>'+food[id][0]+' kcal · '+food[id][1]+' g Eiweiß<details><summary>Zubereitung</summary><p>'+meals[id][1]+'</p>'+basket([id]).join(' · ')+'</details><div class="row">'+(!done?'<button onclick="mealSlot='+s+';openFood(2)">Ändern</button>':'')+(selected<=day()?'<button class="cta" onclick="assign('+s+','+id+',1,'+!done+')">'+(done?'✓ Gegessen · ändern':'Gegessen')+'</button>':'')+'</div></section>'
 }).join('')+log.filter(x=>x.k==='Zusatz'&&x.d===selected).map(x=>'<section><small>EIGENER EINTRAG</small><h2>'+escapeHTML(x.label)+'</h2>'+x.kcal+' kcal · '+x.protein+' g Eiweiß<button onclick="deleteExtra('+log.indexOf(x)+')">Entfernen</button></section>').join('')
}
function deleteExtra(i){if(confirm('Eintrag entfernen?'))save(log.filter((_,j)=>i!==j),4)}
function recipes(prep){
 const s=mealSlot,id=plan(selected,s),g=prefs(),ids=[...(s?mains:breakfast)],n=prep?3:1
 let score=i=>[g.kcal,g.protein].reduce((a,t,j)=>a+(t?Math.abs(t-totals(selected)[j]+food[id][j]-food[i][j])/t:0),0)
 ids.sort((a,b)=>[score(a)-score(b),food[a][0]-food[b][0],food[b][1]-food[a][1],meals[a][0].localeCompare(meals[b][0],'de')][sortMode])
 return (prep?'<p>Ab '+dateShort(selected)+' bis '+dateShort(shiftDate(selected,2))+' · Mengen für drei Portionen. Spätere Portionen bei Bedarf einfrieren.</p>':shopping())+'<div class="row"><label>Mahlzeit<select onchange="mealSlot=+this.value;show(4)">'+slots.map((l,j)=>!j&&prep?'':'<option value="'+j+'" '+(j===s?'selected':'')+'>'+l+'</option>').join('')+'</select></label><label>Sortieren<select onchange="sortMode=+this.value;show(4)">'+['Zielnähe','Weniger kcal','Mehr Eiweiß','A–Z'].map((l,j)=>'<option value="'+j+'" '+(j===sortMode?'selected':'')+'>'+l+'</option>').join('')+'</select></label></div><input type="search" placeholder="Rezept oder Zutat suchen" aria-label="Rezepte durchsuchen" oninput="filterMeals(this.value)"><p>Geplant · '+meals[id][0]+'<br>Schätzwerte pro Portion. Reis, Nudeln und Getreide trocken gewogen.</p><p id="noMatch" hidden>Kein passendes Rezept.</p>'+ids.map(i=>'<details class="recipe"><summary>'+meals[i][0]+'<br><small>'+food[i][0]+' kcal · '+food[i][1]+' g Eiweiß</small></summary><p>'+basket(Array(n).fill(i)).join(' · ')+'</p><p>'+meals[i][1]+'</p><button class="cta" onclick="planChoice('+i+','+n+')">'+(prep?'Für drei Tage einplanen':'Für diesen Tag einplanen')+'</button></details>').join('')
}
function filterMeals(q){
 let count=0
 for(let el of document.querySelectorAll('.recipe')){el.hidden=!el.textContent.toLowerCase().includes(q.toLowerCase().trim());if(!el.hidden)count++}
 $('#noMatch').hidden=!!count
}
function planChoice(i,n){
 if(mealAt(selected,mealSlot)?.done)return alert('Bereits gegessen. Ändere zuerst die Markierung in „Mein Tag“.')
 if(n===1)foodPage=1
 assign(mealSlot,i,n)
}
function captureFood(){
 return '<section><small>'+dateShort(selected)+' · EIGENER EINTRAG</small><h2>Was hast du gegessen?</h2><p>Tippe oder diktiere über das Mikrofon der Tastatur. Nenne Mengen und trenne Lebensmittel mit „und“ oder Kommas.</p><textarea id="spoken" rows="3" placeholder="200 g Reis und 150 g Hähnchen und eine Banane"></textarea><button onclick="estimate()">Angaben schätzen</button><details><summary>Foto aufnehmen oder auswählen</summary><p>Ein Gericht mittig und möglichst nah fotografieren. Lokale Erkennung für 101 Gerichte. Beim ersten Mal ca. 20 MB Download. Das Bild bleibt auf dem Gerät. Bestätige Gericht und Portionsgewicht. Bei gemischten Tellern besser die Zutaten diktieren.</p><input type="file" accept="image/*" aria-label="Essen fotografieren" onchange="recognize(this.files[0])"><img id="plate" hidden alt="Vorschau"><div id="pred" role="status"></div></details><div id="breakdown" role="status"></div></section><form onsubmit="storeExtra(event)"><section><h2>Prüfen und eintragen</h2><p>Grobe Näherung. Prüfe insbesondere Öl, Sauce und Portionsgrößen. Für eigene Angaben die Werte direkt eintragen. Markiere dasselbe Essen nicht zusätzlich als gegessen.</p><label>Bezeichnung<input id="dish" maxlength="300" required></label><div class="row"><label>kcal<input type="number" id="cal" required min="0" max="50000"></label><label>Eiweiß (g)<input type="number" id="prot" min="0" max="5000" placeholder="optional"></label></div><button class="cta">Zum Tag hinzufügen</button></section></form>'
}
function storeExtra(e){
 e.preventDefault()
 let label=$('#dish').value.trim()
 if(!label||selected>day())return
 foodPage=1
 save([...log,{k:'Zusatz',d:selected,label,kcal:+$('#cal').value,protein:+$('#prot').value}],4)
}
function values(name,k,p){
 $('#dish').value=name.slice(0,300);$('#cal').value=Math.round(k);$('#prot').value=Math.round(p)
}
// Grams per default serving, approximate kcal and protein per 100 g.
const pantry=[
['Reis|Basmatireis',180,130,2.7],['Hähnchen|Hühnchen|Huhn|Hähnchenbrust|Chicken',150,165,31],['Banane|Bananen',120,89,1],['Apfel|Äpfel',150,52,.3],['Ei|Eier|Spiegelei',55,155,13],['Milch',200,48,3.4],['Brot|Vollkornbrot|Roggenbrot',50,220,8],['Brötchen',65,270,9],['Butter',10,740,1],['Öl|Olivenöl|Rapsöl',10,884,0],['Magerquark|Quark',250,67,12],['Whey|Proteinpulver|Whey Protein',30,390,78],['Haferflocken',50,372,13],['Joghurt|Naturjoghurt',150,65,4],['Skyr',150,63,11],['Beeren|Obst|Erdbeeren|Blaubeeren',100,50,1],['Nudeln|Pasta|Spaghetti',200,155,5.5],['Kartoffel|Kartoffeln',180,77,2],['Lachs',150,208,20],['Brokkoli|Gemüse',150,35,3],['Tomate|Tomaten',100,18,1],['Gurke',100,15,1],['Salat',120,20,1],['Käse|Gouda',30,355,25],['Tofu',150,145,16],['Pizza',350,260,11],['Burger|Hamburger',200,250,13],['Pommes',150,310,3],['Kaffee',200,2,0],['Saft|Orangensaft',200,45,.7],['Cola',330,42,0],['Wasser',250,0,0],['Nüsse|Mandeln',30,610,20],['Reis trocken|ungekochter Reis',70,355,7],['Nudeln trocken|ungekochte Nudeln',80,355,12],['Linsen',150,116,9],['Rindfleisch|Steak',150,220,26],['Schokolade',25,540,7],['Avocado',140,160,2],['Erdnussbutter',15,600,25],['Honig',15,304,0],['Mozzarella',125,250,18],['Thunfisch',120,116,26],['Kichererbsen',150,164,9],['Bier',500,43,.5],['Wein',150,83,0],['Proteinriegel',60,360,33],['Putenbrust|Pute',150,135,29]]
function parseFood(text){
 let k=0,p=0,lines=[],found=0
 const numbers={ein:1,eins:1,eine:1,einen:1,einem:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,hundert:100,zweihundert:200,dreihundert:300}
 for(let part of text.toLowerCase().replace(/(\d),(\d)/g,'$1.$2').replace(/\b(ein|eins|eine|einen|einem|zwei|drei|vier|fünf|sechs|hundert|zweihundert|dreihundert)\b/g,w=>numbers[w]).split(/,|;|\n|\bund\b|\bmit\b|\bplus\b/)){
 part=part.trim()
 if(!part)continue
 let hits=pantry.flatMap(item=>item[0].toLowerCase().split('|').map(word=>({word,item}))).filter(x=>new RegExp('(^|[^a-zäöüß])'+x.word+'($|[^a-zäöüß])').test(part)).sort((a,b)=>b.word.length-a.word.length)
 let hit=hits[0],amounts=[...part.matchAll(/(\d+(?:\.\d+)?)\s*(kilogramm|kg|gramm|g\b|milliliter|ml|liter|l\b|el\b|tl\b|esslöffel|teelöffel)?/g)]
 if(!hit||amounts.length>1||hits.some(h=>!hit.word.includes(h.word))){lines.push('Nicht berechnet: '+part);continue}
 let [,qty,unit]=amounts[0]||[],[,portion,cal,protein]=hit.item
 let grams=(qty===undefined?1:+qty)*(unit?({kg:1000,kilogramm:1000,liter:1000,l:1000,tl:5,teelöffel:5,el:15,esslöffel:15}[unit]||1):portion)
 k+=grams*cal/100;p+=grams*protein/100;found++
 lines.push(hit.word+' · '+grams+' g'+(!unit?' (angenommen)':'')+' · '+Math.round(grams*cal/100)+' kcal')
 }
 return {k,p,lines,found}
}
function estimate(){
 let t=$('#spoken').value,{k,p,lines,found}=parseFood(t)
 $('#breakdown').textContent=lines.join('\n')+'\nReis und Nudeln gelten ohne Zusatz als gekocht. Unbekannte Angaben bitte manuell ergänzen.'
 values(t,k,p)
 if(!found){$('#cal').value='';$('#prot').value=''}
}
