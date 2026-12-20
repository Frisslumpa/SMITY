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
function nutrition(){
 let w=weekday(selected)
 return '<section class="hero"><small>DEIN WOCHENPLAN · MISCHKOST</small><h1>'+new Date(selected+'T12:00Z').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})+'</h1><div class="week">'+['Mo','Di','Mi','Do','Fr','Sa','So'].map((l,i)=>'<button aria-current="'+(w===i)+'" onclick="moveDay('+(i-w)+')">'+l+'</button>').join('')+'</div><div class="row"><button onclick="moveDay(-7)">← Woche</button><button onclick="selected=day();show(4)">Heute</button><button onclick="moveDay(7)">Woche →</button></div></section><p>Mengen für eine Person als Orientierung. Passe die Portionen deinem Hunger an. Reis, Nudeln und Getreide sind trocken gewogen.</p>'+slots.map((label,s)=>{
 const x=mealAt(selected,s),id=x?.i??s*7+w
 return '<section><small>'+label.toUpperCase()+'</small><h2>'+meals[id][0]+'</h2><p>'+meals[id][1]+'</p><div class="row"><button '+(x?.done?'disabled':'')+' onclick="changeMeal('+s+','+(7*s+(id+1)%7)+',false)">Tauschen</button>'+(selected<=day()?'<button class="cta" onclick="changeMeal('+s+','+id+','+!x?.done+')">'+(x?.done?'✓ Gegessen · ändern':'Als gegessen markieren')+'</button>':'')+'</div></section>'
 }).join('')
}
function moveDay(n){selected=shiftDate(selected,n);show(4)}
function changeMeal(s,i,done){
 let old=mealAt(selected,s)
 save([...log.filter(x=>x!==old),{k:'Essen',d:selected,s,i,done}],4)
}
