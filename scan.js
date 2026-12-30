/* Lettura scontrino: tutto sul telefono, la foto non viene inviata né salvata */
function readReceipt(text,today){
 const lines=text.split('\n').map(l=>l.trim()).filter(Boolean);
 const nums=l=>[...l.matchAll(/(\d{1,5})\s?[.,]\s?(\d{2})(?![\d.,\/-])/g)].map(m=>+m[1]*100+ +m[2]);
 let total=0;
 for(const re of[/totale\s+complessivo/i,/^(?!.*(sub|iva)).*total[ei]/i,/importo|pagato/i]){
  const l=lines.find(l=>re.test(l)&&nums(l).length);
  if(l){total=nums(l).pop();break}
 }
 let date='';
 for(const m of text.matchAll(/\b(\d{2})[\/.-](\d{2})[\/.-](\d{4}|\d{2})\b/g)){
  const iso=`${m[3].length===2?'20'+m[3]:m[3]}-${m[2]}-${m[1]}`,d=new Date(iso+'T12:00Z');
  if(!isNaN(d)&&d.toISOString().startsWith(iso)&&iso<=today){date=iso;break}
 }
 return{total,date,shop:(lines.find(l=>/[a-z]{3}/i.test(l))||'Scontrino').slice(0,60)};
}
if(typeof module!=='undefined')module.exports=readReceipt;
else{
 $('scan').onclick=()=>$('photo').click();
 $('photo').onchange=async ev=>{
  const f=ev.target.files[0];ev.target.value='';if(!f)return;
  $('busy').showModal();let worker;
  try{
   const img=new Image();img.src=URL.createObjectURL(f);await img.decode();
   const k=Math.min(1,1800/Math.max(img.width,img.height)),cv=document.createElement('canvas');
   cv.width=img.width*k;cv.height=img.height*k;cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(img.src);
   const base=new URL('./',location.href).href;
   worker=await Tesseract.createWorker('ita',1,{workerPath:base+'worker.min.js',corePath:base+'core.js',langPath:base,workerBlobURL:false,cacheMethod:'none'});
   const r=readReceipt((await worker.recognize(cv)).data.text,new Date().toLocaleDateString('sv'));
   $('busy').close();open(null);
   $('d').value=r.shop;$('c').value=r.total?(r.total/100).toFixed(2).replace('.',','):'';$('date').value=r.date;
   $('note').textContent=r.total&&r.date?'Controlla i dati letti prima di salvare.':'Alcuni dati non sono leggibili: completali a mano.';
  }catch(e){$('busy').close();say('Lettura non riuscita. Riprova con una foto nitida e ben illuminata.')}
  finally{worker&&worker.terminate()}
 };
}
