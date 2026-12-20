// Food-101 in alphabetical class order. Approximate kcal and protein per 100 g.
const plates=[
['Apfelkuchen',240,3],['Rippchen',320,21],['Baklava',430,6],['Carpaccio',145,22],['Tatar',180,21],['Rote-Bete-Salat',90,2],['Beignets',350,6],['Bibimbap',150,7],['Brotpudding',210,6],['Frühstücksburrito',220,10],['Bruschetta',195,6],
['Caesar Salad',160,8],['Cannoli',350,7],['Caprese',180,10],['Karottenkuchen',390,5],['Ceviche',90,15],['Käsekuchen',320,6],['Käseplatte',340,23],['Hähnchencurry',155,13],['Chicken Quesadilla',250,14],['Chicken Wings',260,24],['Schokoladenkuchen',380,5],['Schokoladenmousse',280,5],['Churros',430,6],['Muschelsuppe',95,4],['Club Sandwich',235,13],['Krabbenküchlein',220,14],['Crème brûlée',300,5],['Croque Madame',245,14],['Cupcake',390,4],
['Teufelseier',205,12],['Donut',420,5],['Teigtaschen',190,8],['Edamame',120,12],['Eggs Benedict',250,12],['Schnecken in Kräuterbutter',235,13],['Falafel',330,13],['Filetsteak',215,27],['Fish and Chips',195,10],['Foie gras',460,11],['Pommes',310,3],['Zwiebelsuppe',80,4],['French Toast',230,8],['Frittierter Tintenfisch',240,15],['Gebratener Reis',175,5],['Frozen Yogurt',135,4],
['Knoblauchbrot',350,8],['Gnocchi',160,4],['Griechischer Salat',120,4],['Grillkäse-Sandwich',340,12],['Gegrillter Lachs',210,22],['Guacamole',160,2],['Gyoza',210,9],['Hamburger',250,13],['Sauer-scharfe Suppe',55,3],['Hotdog',290,11],['Huevos Rancheros',170,8],['Hummus',220,8],['Eis',205,4],['Lasagne',160,10],['Hummerbisque',110,5],['Lobster Roll',240,13],
['Mac and Cheese',190,8],['Macarons',430,7],['Misosuppe',35,3],['Miesmuscheln',120,17],['Nachos',310,10],['Omelett',160,11],['Zwiebelringe',330,4],['Austern',75,8],['Pad Thai',185,8],['Paella',150,8],['Pfannkuchen',225,6],['Panna cotta',265,4],['Pekingente',300,19],['Pho',70,5],['Pizza',260,11],['Schweinekotelett',230,26],['Poutine',250,7],['Hochrippe',290,24],['Pulled-Pork-Sandwich',255,15],['Ramen',95,5],['Ravioli',160,7],['Red Velvet Cake',370,5],['Risotto',155,4],
['Samosa',260,6],['Sashimi',145,22],['Jakobsmuscheln',110,19],['Algensalat',90,2],['Garnelen mit Maisgrieß',175,15],['Spaghetti Bolognese',150,8],['Spaghetti Carbonara',220,10],['Frühlingsrollen',220,5],['Steak',220,26],['Erdbeerkuchen',280,5],['Sushi',145,6],['Tacos',205,10],['Takoyaki',185,8],['Tiramisu',295,5],['Thunfischtatar',155,21],['Waffeln',290,8]]
let detector
async function getDetector(){
 if(!window.ort)await new Promise((ok,fail)=>{
 const script=document.createElement('script')
 script.src='ort.wasm.min.js';script.onload=ok;script.onerror=fail;document.head.append(script)
 })
 ort.env.wasm.simd=false;ort.env.wasm.numThreads=1
 ort.env.wasm.wasmPaths=new URL('./',location.href).href
 return ort.InferenceSession.create('food.onnx',{executionProviders:['wasm']})
}
let attempt=0
async function recognize(file){
 if(!file)return
 const id=++attempt,pic=$('#plate'),box=$('#pred'),url=URL.createObjectURL(file)
 box.textContent='Erkennung wird geladen …'
 pic.src=url;pic.hidden=false
 try{
 await pic.decode()
 let canvas=document.createElement('canvas');canvas.width=canvas.height=224
 let ctx=canvas.getContext('2d'),w=pic.naturalWidth,h=pic.naturalHeight,size=Math.min(w,h)*.875
 ctx.drawImage(pic,(w-size)/2,(h-size)/2,size,size,0,0,224,224)
 const rgb=ctx.getImageData(0,0,224,224).data,n=224*224,x=new Float32Array(3*n)
 for(let j=0;j<3;j++)for(let i=0;i<n;i++)x[j*n+i]=(rgb[i*4+j]/255-[.485,.456,.406][j])/[.229,.224,.225][j]
 detector??=getDetector()
 const model=await detector,out=await model.run({input:new ort.Tensor('float32',x,[1,3,224,224])})
 if(id!==attempt||!box.isConnected)return
 let raw=out.output1.data,rank=Array.from(raw.keys()).sort((a,b)=>raw[b]-raw[a])
 box.innerHTML='<p>Drei Vorschläge · bitte prüfen: '+rank.slice(0,3).map(i=>plates[i][0]).join(' · ')+'. Die Kamera kann das Gewicht nicht bestimmen.</p><label>Gericht<select id="pick">'+rank.map(i=>'<option value="'+i+'">'+plates[i][0]+'</option>').join('')+'</select></label><label>Portion in Gramm<input type="number" min="1" max="5000" id="portion" placeholder="z. B. 250" required></label><button type="button" onclick="weigh()">Schätzung übernehmen</button>'
 }catch(e){detector=null;box.textContent='Foto nicht erkannt oder Modell nicht verfügbar. Bitte online erneut versuchen oder die Zutaten eingeben.';console.warn(e.message)}
 finally{URL.revokeObjectURL(url)}
}
function weigh(){
 if(!$('#portion').reportValidity())return
 let [name,k,p]=plates[+$('#pick').value],grams=+$('#portion').value
 values(name+' · '+grams+' g',grams*k/100,grams*p/100)
 $('#breakdown').textContent=name+' · ca. '+Math.round(grams*k/100)+' kcal'
}
