/* Luoghi: salvati sul telefono. Mappa e ricerca usano OpenStreetMap e richiedono Internet */
var pos=null,map,pins,mini,dot,auto=false,locating=false;
const tiles=m=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap',referrerPolicy:'strict-origin-when-cross-origin'}).addTo(m);
function drawMini(){
 $('mini').hidden=!pos;if(!pos||!$('dlg').open)return;
 if(!mini){mini=L.map('mini');tiles(mini);dot=L.circleMarker(pos,{radius:9,color:'#c8107a',fillOpacity:.7}).addTo(mini)}
 mini.invalidateSize();mini.setView(pos,16);dot.setLatLng(pos);
}
async function geocode(t){
 const r=await(await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(t))).json();
 return r.length?{at:[+r[0].lat,+r[0].lon],name:r[0].display_name}:null;
}
/* voci con il solo nome del luogo: cerca il punto, al massimo una richiesta al secondo */
const tried=new Set();
async function locate(list){
 if(locating||!navigator.onLine)return;locating=true;let found=false;
 for(const x of list){
  const t=x.place;if(!t||x.lat!=null||tried.has(t))continue;
  tried.add(t);
  try{const r=await geocode(t);if(r){data.items.filter(i=>i.place===t&&i.lat==null).forEach(i=>[i.lat,i.lon]=r.at);found=true}}catch(e){tried.delete(t)}
  await new Promise(ok=>setTimeout(ok,1100));
 }
 locating=false;if(found)save();
}
function showPos(){
 const t=$('place').value.trim(),q=pos?pos.join(','):t;
 $('posmsg').textContent=pos?'Punto sulla mappa salvato.':'';
 $('nopos').hidden=!pos;setTimeout(drawMini,50);$('gmaps').hidden=!q;
 $('gmaps').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
}
$('place').oninput=()=>{if(auto){pos=null;auto=false}showPos()};
$('place').onchange=()=>{if(!pos&&$('place').value.trim())$('find').onclick()};
$('nopos').onclick=()=>{pos=null;showPos()};
$('here').onclick=()=>{
 $('posmsg').textContent='Cerco la posizione…';
 navigator.geolocation.getCurrentPosition(p=>{pos=[+p.coords.latitude.toFixed(5),+p.coords.longitude.toFixed(5)];showPos()},
  ()=>$('posmsg').textContent='Posizione non disponibile: controlla i permessi.',{timeout:10000,enableHighAccuracy:true});
};
$('find').onclick=async()=>{
 const t=$('place').value.trim();
 if(!t)return $('posmsg').textContent='Scrivi prima il nome e la città.';
 try{
  const r=await geocode(t);
  if(!r)return $('posmsg').textContent='Luogo non trovato: aggiungi la via o la città.';
  pos=r.at;auto=true;showPos();$('posmsg').textContent='Trovato: '+r.name;
 }catch(e){$('posmsg').textContent='Ricerca non riuscita: serve Internet.'}
};
/* anteprime nell'elenco Movimenti: create solo quando entrano nello schermo */
let previews=[],seen;
function drawPreviews(points){
 if(!$('liste').querySelectorAll||!window.IntersectionObserver)return;
 seen&&seen.disconnect();previews.forEach(m=>m.remove());previews=[];
 seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;seen.unobserve(e.target);
  const at=e.target.at,m=L.map(e.target,{zoomControl:false,dragging:false,touchZoom:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false}).setView(at,15);
  tiles(m);L.circleMarker(at,{radius:8,color:'#c8107a',fillOpacity:.7}).addTo(m);previews.push(m);
 }));
 $('liste').querySelectorAll('[data-id]').forEach(b=>{
  const x=points.find(p=>p.id===b.dataset.id);if(!x)return;
  const d=document.createElement('div');d.className='prevmap';d.at=[x.lat,x.lon];b.parentNode.append(d);seen.observe(d);
 });
}
function drawMap(list){
 const withPlace=list.filter(x=>x.place||x.lat!=null),points=withPlace.filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lon));
 $('places').innerHTML=withPlace.map(x=>`<div class="tot"><span>${esc(x.place||x.d)}</span><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.lat!=null?x.lat+','+x.lon:x.place)}">${eur(x.c)}, apri</a></div>`).join('')||'<small>Nessun luogo in questo mese.</small>';
 drawPreviews(points);locate(withPlace);
 if($('mapsec').hidden)return;
 $('offline').hidden=navigator.onLine&&location.protocol!=='file:';
 if(location.protocol==='file:')$('offline').textContent='La mappa funziona solo aprendo l’app dal suo indirizzo https.';
 if(!map){
  map=L.map('map').setView([42.5,12.5],5);
  tiles(map);
  pins=L.layerGroup().addTo(map);
 }
 map.invalidateSize();pins.clearLayers();
 points.forEach(x=>L.circleMarker([x.lat,x.lon],{radius:9,color:'#c8107a',fillOpacity:.7}).bindPopup(`${esc(x.place||x.d)}<br>${eur(x.c)}`).addTo(pins));
 if(points.length)map.fitBounds(points.map(x=>[x.lat,x.lon]),{padding:[30,30],maxZoom:16});
}
render();
