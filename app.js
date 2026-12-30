const $=id=>document.getElementById(id), KEY='spese-v1';
const eur=c=>(c/100).toLocaleString('it-IT',{style:'currency',currency:'EUR'});
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const ym=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const shift=(m,n)=>{const[y,a]=m.split('-').map(Number);return ym(new Date(y,a-1+n,1))};
const inMonth=(x,m)=>x.rep?x.date.slice(0,7)<=m&&(!x.end||m<=x.end):x.date.slice(0,7)===m;
const dayIn=(x,m)=>{const[y,a]=m.split('-').map(Number);return m+'-'+String(Math.min(+x.date.slice(8),new Date(y,a,0).getDate())).padStart(2,'0')};
const CATS=['Alimentari','Casa','Bollette','Trasporti','Salute','Svago','Abbigliamento','Scuola e figli','Altro'];
const parse=s=>{let v=s.replace(/[\s€]/g,'');if(v.includes(',')||/^\d{1,3}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'').replace(',','.');return Math.round(Number(v)*100)};
const budgetFor=m=>{const b=data.budget||{},k=Object.keys(b).filter(k=>k<=m).sort().pop();return k?b[k]:0};
const bar=(n,v,max,extra='')=>`<div class="tot"><span>${DEF[n]||(data.icons||{})[n]||data.cats.includes(n)||data.pays.includes(n)?esc(iconOf(n))+' ':''}${esc(n)}</span><span>${eur(v)}${extra}</span></div><div class="bar"><i style="width:${max?Math.min(100,v/max*100):0}%"></i></div>`;
function report(list,out){
 const group=k=>Object.entries(list.filter(x=>x.t!=='e').reduce((o,x)=>{const n=k(x);o[n]=(o[n]||0)+x.c;return o},{})).sort((a,b)=>b[1]-a[1]);
 const block=(t,k)=>`<h2>${t}</h2>`+(group(k).map(([n,v])=>bar(n,v,out,`, ${Math.round(v/out*100)}%`)).join('')||'<small>Nessuna uscita in questo mese.</small>');
 const six=[-5,-4,-3,-2,-1,0].map(n=>{const m=shift(month,n),l=data.items.filter(x=>inMonth(x,m)),s=f=>l.filter(f).reduce((a,x)=>a+x.c,0);return{m,e:s(x=>x.t==='e'),u:s(x=>x.t!=='e')}});
 const max=Math.max(1,...six.flatMap(r=>[r.e,r.u]));
 const name=m=>new Date(m+'-01T12:00').toLocaleDateString('it-IT',{month:'short'});
 $('report').innerHTML=block('Uscite per categoria',x=>x.cat||'Altro')+block('Fisse e varie',x=>x.t==='f'?'Spese fisse':'Spese varie')+block('Modalità di pagamento',x=>x.pay)+
  `<h2>Ultimi 6 mesi</h2><small>Verdino: entrate. Rosino: uscite.</small><div class="col" aria-hidden="true">${six.map(r=>`<div><i style="height:${r.e/max*100}%"></i><i style="height:${r.u/max*100}%"></i></div>`).join('')}</div><div class="lab">${six.map(r=>`<span>${name(r.m)}</span>`).join('')}</div>`+
  six.map(r=>`<div class="tot"><span>${name(r.m)} ${r.m.slice(0,4)}</span><span>${eur(r.e)} − ${eur(r.u)} = ${eur(r.e-r.u)}</span></div>`).join('');
}
const EMOJI=[...'🛒🏠💡🚗💊🎉👕🎓💶💳🏦📱💵🅿️'.replace('🅿️',''),'🍽️','☕','⛽','🚌','✈️','🐶','🎁','🏋️','🎬','📚','👶','💇','🔧','🌐','📺','🛡️','🧾','💰','🏷️','📦'];
const DEF={Alimentari:'🛒',Casa:'🏠',Bollette:'💡',Trasporti:'🚗',Salute:'💊',Svago:'🎉',Abbigliamento:'👕','Scuola e figli':'🎓',Altro:'📦',Contanti:'💵',Bancomat:'🏧','Carta di credito':'💳',Bonifico:'🏦','Addebito in conto':'🧾',PayPal:'📱'};
const iconOf=n=>(data.icons||{})[n]||DEF[n]||'🏷️';
const emojiList=cur=>[...new Set([cur,...EMOJI,...Object.values(DEF)])].map(e=>`<option${e===cur?' selected':''}>${esc(e)}</option>`).join('');
const icon=x=>`<span class="em">${x.t==='e'?'💰':esc(iconOf(x.cat||'Altro'))}</span>`;
/* Previsione: uscite già registrate + spesa varia stimata per i giorni restanti */
function forecast(e,f,s,list,bud){
 const now=new Date(),cur=ym(now),box=$('prev-m');
 box.hidden=month<cur;if(box.hidden)return;
 const[y,m]=month.split('-').map(Number),days=new Date(y,m,0).getDate(),day=month===cur?now.getDate():0;
 const past=[1,2,3].map(n=>data.items.filter(x=>x.t==='s'&&inMonth(x,shift(cur,-n))).reduce((a,x)=>a+x.c,0)).filter(v=>v);
 const hist=past.length?past.reduce((a,v)=>a+v)/past.length/30:null;
 const today=now.toLocaleDateString('sv');
 const spent=list.filter(x=>x.t==='s'&&!x.rep&&x.date<=today).reduce((a,x)=>a+x.c,0);
 const w=day/days,pace=day?spent/day:0,rate=hist===null?pace:w*pace+(1-w)*hist;
 const out=Math.round(f+s+rate*(days-day)),left=e-out;
 box.innerHTML=`<b>Previsione a fine mese</b><div class="tot"><span>Uscite stimate</span><span>${eur(out)}</span></div><div class="tot"><span>Differenza stimata</span><span style="color:var(--${left<0?'no':'ok'})">${eur(left)}</span></div>`+
  (bud?`<small>${out>bud?'Rischi di superare il budget di '+eur(out-bud):'Resti nel budget'}</small>`:'')+
  `<small>${past.length?'Stima basata su questo mese e sui precedenti.':'Stima indicativa: c’è ancora poco storico.'}</small>`;
}
let data={v:1,items:[]},month=ym(new Date()),editing=null;
const say=t=>$('msg').textContent=t;
/* Database locale IndexedDB: un record per movimento, più le impostazioni */
const PAYS=['Contanti','Bancomat','Carta di credito','Bonifico','Addebito in conto','PayPal','Altro'];
let db,ready=false;
const normalize=d=>{d.cats=d.cats&&d.cats.length?d.cats:[...CATS];d.pays=d.pays&&d.pays.length?d.pays:[...PAYS];d.budget=d.budget||{};d.icons=d.icons||{};return d};
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function write(){
 const tx=db.transaction(['movimenti','impostazioni'],'readwrite'),m=tx.objectStore('movimenti');
 m.clear();data.items.forEach(x=>m.put(x));
 tx.objectStore('impostazioni').put({icons:data.icons,budget:data.budget,cats:data.cats,pays:data.pays},'app');
 return new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)});
}
async function load(){
 try{
  const open=indexedDB.open('spese',1);
  open.onupgradeneeded=()=>{open.result.createObjectStore('movimenti',{keyPath:'id'});open.result.createObjectStore('impostazioni')};
  db=await req(open);
  const tx=db.transaction(['movimenti','impostazioni']);
  const[items,set]=await Promise.all([req(tx.objectStore('movimenti').getAll()),req(tx.objectStore('impostazioni').get('app'))]);
  if(set)data=normalize({v:1,items,...set});
  else{ /* primo avvio: copia i dati della versione precedente */
   data=normalize(JSON.parse(localStorage.getItem(KEY))||data);await write();
  }
  ready=true;render();
 }catch(e){say('Database non disponibile: chiudi e riapri l’app.')}
}
function save(){
 if(!ready)return alert('Dati non ancora caricati: riprova tra un momento.');
 write().catch(()=>alert('Salvataggio non riuscito: memoria piena o bloccata.'));render();
}
const options=(id,list,cur)=>{$(id).innerHTML=[...new Set([...list,...(cur?[cur]:[])])].map(c=>`<option value="${esc(c)}">${esc(iconOf(c))} ${esc(c)}</option>`).join('');$(id).value=cur||list[0]};
function settings(){
 for(const k of['cats','pays'])$('i-'+k).innerHTML=emojiList($('i-'+k).value||'🏷️');
 for(const k of['cats','pays'])$('l-'+k).innerHTML=data[k].map((n,i)=>`<li><select class="ico" data-name="${esc(n)}" aria-label="Icona di ${esc(n)}">${emojiList(iconOf(n))}</select><span>${esc(n)}</span><button class="x" data-k="${k}" data-i="${i}" aria-label="Elimina ${esc(n)}">✕</button></li>`).join('')}
function render(){
 if(!data.cats)normalize(data);settings();
 const list=data.items.filter(x=>inMonth(x,month));
 const sum=t=>list.filter(x=>x.t===t).reduce((a,x)=>a+x.c,0);
 const e=sum('e'),f=sum('f'),s=sum('s'),b=e-f-s;
 const[y,m]=month.split('-');
 $('mese').textContent=new Date(y,m-1).toLocaleDateString('it-IT',{month:'long',year:'numeric'});
 $('saldo').style.setProperty('--c',b<0?'var(--no)':'var(--ok)');
 $('stato').textContent=!list.length?'Nessun movimento: tocca Aggiungi':b<0?'Sei sotto: le uscite superano le entrate':b>0?'Sei sopra: ti restano':'Sei in pari';
 $('val').textContent=eur(b);
 const tot=(n,v)=>`<div class="tot"><span>${n}</span><span>${eur(v)}</span></div>`;
 const out=f+s,bud=budgetFor(month);
 $('totali').innerHTML=tot('Entrate',e)+tot('Uscite',out)+tot('di cui fisse',f)+tot('di cui varie',s)+`<div class="tot"><span>Differenza</span><span style="color:var(--${b<0?'no':'ok'})">${eur(b)}</span></div>`;
 $('bud').innerHTML=bud?bar('Speso',out,bud,' di '+eur(bud))+`<p style="color:var(--${out>bud?'no':'ok'})">${out>bud?'Budget superato di '+eur(out-bud):'Puoi ancora spendere '+eur(bud-out)}</p>`:'<small>Nessun budget: impostalo in Impostazioni.</small>';
 $('budget').value=bud?(bud/100).toFixed(2).replace('.',','):'';
 forecast(e,f,s,list,bud);
 report(list,out);
 if(typeof drawMap==='function')drawMap(list);
 $('liste').innerHTML=[['e','Entrate'],['f','Spese fisse'],['s','Spese varie']].map(([t,n])=>{
  const r=list.filter(x=>x.t===t).sort((a,b)=>dayIn(b,month).localeCompare(dayIn(a,month)));
  return r.length?`<h2>${n}</h2><ul>`+r.map(x=>`<li><button data-id="${esc(x.id)}">${icon(x)}<span>${esc(x.d)}<small>${dayIn(x,month).split('-').reverse().join('/')}, ${x.t==='e'?'':esc(x.cat||'Altro')+', '+esc(iconOf(x.pay))+' '}${esc(x.pay)}${x.rep?', ogni mese':''}${x.rata?`, rata ${+x.rata.i} di ${+x.rata.n}, da pagare dopo questa: ${eur(data.items.filter(y=>y.rata&&y.rata.g===x.rata.g&&y.rata.i>x.rata.i).reduce((a,y)=>a+y.c,0))}`:''}</small></span><span>${eur(x.c)}</span></button></li>`).join('')+'</ul>':''}).join('');
 $('last').textContent=localStorage.getItem('lastBackup')?'Ultimo backup: '+localStorage.getItem('lastBackup'):'Nessun backup ancora eseguito.';
}
function open(x){
 if(!ready)return;
 editing=x;$('f').reset();$('note').textContent='';
 const today=new Date();
 $('date').value=x?(x.rep?dayIn(x,month):x.date):month===ym(today)?month+'-'+String(today.getDate()).padStart(2,'0'):month+'-01';
 if(x){for(const k of['t','d'])$(k).value=x[k];$('c').value=(x.c/100).toFixed(2).replace('.',',');$('rep').checked=x.rep}
 options('cat',data.cats,x&&x.cat);options('pay',data.pays,x&&x.pay);
 $('cat').value=x&&x.cat||$('cat').value;$('catl').hidden=$('t').value==='e';
 $('nr').value=1;form();
 $('place').value=x&&x.place||'';pos=x&&x.lat!=null?[x.lat,x.lon]:null;showPos();
 $('del').hidden=!x;$('dlg').showModal();
 auto=false;if(!pos&&$('place').value)$('find').onclick();
}
/* Voci ripetute: le modifiche valgono dal mese visualizzato, lo storico resta */
function retire(x){
 if(x.rep&&x.date.slice(0,7)<month)x.end=shift(month,-1);
 else data.items=data.items.filter(i=>i!==x);
}
$('f').onsubmit=ev=>{
 ev.preventDefault();
 const c=parse($('c').value);
 if(!(c>0))return alert('Scrivi un importo valido, per esempio 12,50');
 const n={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:$('t').value,d:$('d').value.trim(),c,date:$('date').value,pay:$('pay').value,rep:$('rep').checked,end:null,place:$('place').value.trim(),lat:pos?pos[0]:null,lon:pos?pos[1]:null,cat:$('t').value==='e'?'':$('cat').value};
  const nr=n.t==='e'||editing?1:Math.floor(+$('nr').value||1);
 if(nr<1||nr>360)return alert('Il numero di rate va da 1 a 360');
 if(editing){if(n.rep)n.end=editing.end;if(editing.rata)n.rata=editing.rata;retire(editing)}
 if(nr>1){
  const each=$('mode').value==='rata',q=each?c:Math.floor(c/nr),first=n.date.slice(0,7);
  if(!q)return alert('Importo troppo piccolo per questo numero di rate');
  for(let i=1;i<=nr;i++)data.items.push({...n,id:n.id+'-'+i,t:'f',rep:false,c:!each&&i===nr?c-q*(nr-1):q,date:dayIn(n,shift(first,i-1)),rata:{g:n.id,i,n:nr,day:n.date}});
 }else data.items.push(n);month=editing&&editing.rep?month:n.date.slice(0,7);
 $('dlg').close();save();
};
function form(){
 const e=$('t').value==='e',rate=!e&&!editing&&+$('nr').value>1;
 $('catl').hidden=e;$('ratel').hidden=e||!!editing;$('model').hidden=!rate;
 $('repl').hidden=rate||!!(editing&&editing.rata);if(rate)$('rep').checked=false;
}
$('nr').oninput=form;
$('t').onchange=()=>{$('rep').checked=$('t').value==='f';form()};
$('budget').onchange=()=>{const t=$('budget').value.trim(),c=t?parse(t):0;if(!(c>=0))return alert('Scrivi un importo valido, per esempio 1500');(data.budget=data.budget||{})[month]=c;save()};
document.querySelector('[data-v="bk"]').addEventListener('click',ev=>{
 const{add,k,i}=ev.target.dataset;
 if(add){const n=$('n-'+add).value.trim();if(!n)return;
  if(data[add].some(v=>v.toLowerCase()===n.toLowerCase()))return say('Voce già presente.');
  data[add].push(n);data.icons[n]=$('i-'+add).value||'🏷️';$('n-'+add).value='';save()}
 if(k){if(data[k].length<2)return say('Deve restare almeno una voce.');
  if(confirm(`Eliminare “${data[k][i]}”? I movimenti già salvati non cambiano.`)){data[k].splice(i,1);save()}}
});
document.querySelector('[data-v="bk"]').addEventListener('change',ev=>{const n=ev.target.dataset.name;if(n){data.icons[n]=ev.target.value;save()}});
document.querySelector('nav').onclick=ev=>{const g=ev.target.closest('[data-go]')?.dataset.go;if(!g)return;
 document.querySelectorAll('[data-v]').forEach(s=>s.hidden=s.dataset.v!==g);
 document.querySelectorAll('[data-go]').forEach(b=>b.dataset.go===g?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 $('fab').hidden=g==='bk'||g==='map';render();scrollTo(0,0)};
$('del').onclick=()=>{const r=editing.rata;if(r){
 if(!confirm('Eliminare questa rata e tutte le successive?'))return;
 data.items=data.items.filter(x=>!(x.rata&&x.rata.g===r.g&&x.rata.i>=r.i));$('dlg').close();return save()}
 if(confirm(editing.rep?'Eliminare da questo mese in poi?':'Eliminare la voce?')){retire(editing);$('dlg').close();save()}};
$('add').onclick=()=>open(null);
$('close').onclick=()=>$('dlg').close();
$('liste').onclick=ev=>{const b=ev.target.closest('[data-id]');if(b)open(data.items.find(x=>x.id===b.dataset.id))};
$('prev').onclick=()=>{month=shift(month,-1);render()};
$('next').onclick=()=>{month=shift(month,1);render()};

/* Backup su file */
const done=()=>{localStorage.setItem('lastBackup',new Date().toLocaleString('it-IT'));render()};
function restore(text){
 let d;try{d=JSON.parse(text)}catch(e){}
 const ok=d&&d.v===1&&Array.isArray(d.items)&&d.items.every(x=>x&&typeof x.id==='string'&&['e','f','s'].includes(x.t)&&Number.isInteger(x.c)&&/^\d{4}-\d\d-\d\d$/.test(x.date));
 if(!ok)return say('Questo file non è un backup valido.');
 if(confirm(`Sostituire i dati attuali con il backup (${d.items.length} voci)?`)){data=normalize({...d,cats:d.cats||data.cats,pays:d.pays||data.pays,icons:d.icons||data.icons});save();say('Backup ripristinato.')}
}
$('exp').onclick=async()=>{
 const file=new File([JSON.stringify(data)],`spese-backup-${new Date().toISOString().slice(0,10)}.txt`,{type:'text/plain'});
 try{
  if(navigator.canShare&&navigator.canShare({files:[file]}))await navigator.share({files:[file]});
  else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click()}
  done();
 }catch(e){if(e.name!=='AbortError')say('Backup non riuscito.')}
};
$('impb').onclick=()=>$('imp').click();
$('imp').onchange=async ev=>{const f=ev.target.files[0];if(f)restore(await f.text());ev.target.value=''};

/* OneDrive: OAuth con PKCE e Microsoft Graph */
const AUTH='https://login.microsoftonline.com/common/oauth2/v2.0/',SCOPE='Files.ReadWrite.AppFolder offline_access';
const FILE='https://graph.microsoft.com/v1.0/me/drive/special/approot:/spese-backup.json';
const REDIRECT=location.origin+location.pathname.replace(/index\.html$/,'');
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
$('cid').value=localStorage.getItem('cid')||'';
$('cid').onchange=()=>{localStorage.setItem('cid',$('cid').value.trim());localStorage.removeItem('rt')};
async function token(params){
 const r=await fetch(AUTH+'token',{method:'POST',body:new URLSearchParams({client_id:localStorage.getItem('cid'),scope:SCOPE,...params})});
 if(!r.ok)return null;
 const j=await r.json();localStorage.setItem('rt',j.refresh_token);return j.access_token;
}
async function login(){
 const ver=b64(crypto.getRandomValues(new Uint8Array(48))),state=b64(crypto.getRandomValues(new Uint8Array(12)));
 localStorage.setItem('pkce',JSON.stringify({ver,state}));
 const ch=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ver)));
 location.href=AUTH+'authorize?'+new URLSearchParams({client_id:localStorage.getItem('cid'),response_type:'code',redirect_uri:REDIRECT,scope:SCOPE,state,code_challenge:ch,code_challenge_method:'S256'});
}
async function cloud(action){
 if(!navigator.onLine)return say('Sei offline: riprova con Internet.');
 if(!localStorage.getItem('cid'))return say('Inserisci prima l’ID applicazione (vedi le istruzioni).');
 try{
  say('Attendi…');
  const rt=localStorage.getItem('rt'),t=rt&&await token({grant_type:'refresh_token',refresh_token:rt});
  if(!t)return login();
  const h={Authorization:'Bearer '+t};
  if(action==='up'){
   const r=await fetch(FILE+':/content',{method:'PUT',headers:{...h,'Content-Type':'application/json'},body:JSON.stringify(data)});
   if(!r.ok)throw r.status;
   done();say('Salvato su OneDrive.');
  }else{
   const r=await fetch(FILE,{headers:h});
   if(r.status===404)return say('Nessun backup trovato su OneDrive.');
   if(!r.ok)throw r.status;
   say('');restore(await(await fetch((await r.json())['@microsoft.graph.downloadUrl'])).text());
  }
 }catch(e){say('OneDrive non raggiungibile ('+(e.message||e)+'). Riprova.')}
}
$('up').onclick=()=>cloud('up');
$('down').onclick=()=>cloud('down');
(async()=>{
 const q=new URLSearchParams(location.search),p=JSON.parse(localStorage.getItem('pkce')||'null');
 if(!q.has('code')&&!q.has('error'))return;
 history.replaceState(null,'',REDIRECT);
 const ok=p&&q.get('state')===p.state&&q.get('code')&&await token({grant_type:'authorization_code',code:q.get('code'),redirect_uri:REDIRECT,code_verifier:p.ver}).catch(()=>null);
 localStorage.removeItem('pkce');
 say(ok?'OneDrive collegato: ora scegli Salva o Ripristina.':'Accesso a OneDrive non riuscito.');
})();
load();
navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
