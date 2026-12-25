/* DexBinder 2.2 — escaneo local por cuadrícula y catálogo TCGdex. */
'use strict';
const ART_PREFIX='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
function validArtwork(v){return typeof v==='string'&&/^https:\/\/assets\.tcgdex\.net\/[a-zA-Z0-9._/-]+\/(?:low|high)\.(?:webp|png|jpg)$/.test(v)&&!v.includes('..')&&v.length<500}
function speciesArt(n){return n>=1&&n<=1025?ART_PREFIX+n+'.png':''}
function displayImage(r,n){return !r?'':validArtwork(r.artwork)?r.artwork:speciesArt(n)||r.photo||''}
function imageFailed(img){const fallback=img.dataset.fallback;if(fallback&&img.getAttribute('src')!==fallback){img.src=fallback;return}img.hidden=true}
function cardImage(r,n,cls=''){const src=displayImage(r,n);return src?'<img class="'+esc(cls)+'" src="'+esc(src)+'" data-fallback="'+esc(speciesArt(n))+'" onerror="imageFailed(this)" alt="'+esc(validArtwork(r.artwork)?'Imagen de catálogo':'Miniatura del Pokémon')+'" loading="lazy">':''}
function collectorNumber(text){const m=String(text||'').match(/\b([A-Z]{0,5}\d{1,4})\s*\/\s*([A-Z]{0,5}\d{1,4})\b/i);return m?m[1].toUpperCase()+'/'+m[2].toUpperCase():''}
function canonicalNumber(v){return String(v||'').toUpperCase().replace(/\s+/g,'').replace(/^([A-Z]*)0+(\d)/,'$1$2')}
function numberMatches(localId,entered){return !entered||canonicalNumber(localId)===canonicalNumber(entered.split('/')[0])}
function gridRect(w,h,rows,cols,index,mx,my){const left=w*mx/100,top=h*my/100,cw=(w-2*left)/cols,ch=(h-2*top)/rows;return [Math.round(left+(index%cols)*cw),Math.round(top+Math.floor(index/cols)*ch),Math.round(cw),Math.round(ch)]}
function exactSpecies(value){const s=String(value||'').trim();if(/^#?\d+$/.test(s)){const n=Number(s.replace('#',''));return n>=1&&n<=N?n:0}return DEX.findIndex(x=>norm(x)===norm(s))+1}
function catalogArtwork(c){const base=String(c?.image||'').replace(/\/$/,'');const u=base+'/low.webp';return validArtwork(u)?u:''}
function batchRecord(row){return {photo:'',extraName:'',setName:row.edition?.set?.name||'',cardNo:row.edition?String(row.edition.localId)+(row.edition.set?.cardCount?.official?'/'+row.edition.set.cardCount.official:''):row.number||'',lang:row.edition?({es:'Español',en:'Inglés',ja:'Japonés'}[row.edition.language]||'Otro'):'',date:today(),notes:'',updated:Date.now(),artwork:catalogArtwork(row.edition),catalogId:row.edition?.id||''}}
const catalogCache=new Map();
async function catalogGet(lang,path){const key=lang+'/'+path;if(catalogCache.has(key))return catalogCache.get(key);const task=(async()=>{const res=await fetch('https://api.tcgdex.net/v2/'+key,{signal:AbortSignal.timeout(12000),referrerPolicy:'no-referrer'});if(!res.ok)throw Error('Catálogo '+res.status);return res.json()})();catalogCache.set(key,task);try{return await task}catch(e){catalogCache.delete(key);throw e}}
async function findEditions(n,number,lang){const q='cards?'+new URLSearchParams({name:name(n)});const list=await catalogGet(lang,q);if(!Array.isArray(list))throw Error('Respuesta de catálogo inválida');return list.filter(c=>numberMatches(c.localId,number)).slice(0,60)}
async function editionDetails(lang,id,n){const c=await catalogGet(lang,'cards/'+encodeURIComponent(id));if((!Array.isArray(c.dexId)||!c.dexId.length)&&!['Pokemon','Pokémon'].includes(c.category)||(Array.isArray(c.dexId)&&c.dexId.length&&!c.dexId.map(Number).includes(n)))throw Error('La edición no coincide con la especie');return {...c,language:lang}}
function createBatchUI(){
 const dialog=$('batchDialog'),fileInput=$('batchFiles'),camInput=$('batchCamera'),list=$('batchResults'),status=$('batchStatus'),preview=$('batchPreview'),start=$('batchStart'),saveBtn=$('batchSave'),cancel=$('batchCancel'),mode=$('batchMode'),mx=$('batchMarginX'),my=$('batchMarginY');
 let files=[],rows=[],running=false,saving=false,ready=false,token=0,previewUrl='',previewIdx=0;
 function message(s){status.textContent=s}
 function controls(){start.disabled=running||saving||ready||!files.length;saveBtn.disabled=running||saving||!ready||!rows.some(r=>r.checked&&r.n);cancel.disabled=!running;for(const id of ['batchFiles','batchCamera','batchFilesButton','batchCameraButton','batchMode','batchLang','batchMarginX','batchMarginY','batchPrevPhoto','batchNextPhoto'])$(id).disabled=running||saving||ready;$('batchClear').disabled=running||saving}
 function resetPreview(){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';preview.replaceChildren();if(!files.length){$('batchFileCount').textContent='Sin fotos';return}previewIdx=Math.max(0,Math.min(previewIdx,files.length-1));previewUrl=URL.createObjectURL(files[previewIdx]);const img=document.createElement('img');img.src=previewUrl;img.alt='Vista previa de la página';preview.append(img);const overlay=document.createElement('div');overlay.className='batchOverlay';overlay.style.inset=my.value+'% '+mx.value+'%';overlay.style.gridTemplateColumns='repeat('+(mode.value==='page'?SIDE:1)+',1fr)';overlay.style.gridTemplateRows='repeat('+(mode.value==='page'?SIDE:1)+',1fr)';for(let i=0;i<(mode.value==='page'?SIZE:1);i++){const cell=document.createElement('span');cell.textContent=i+1;overlay.append(cell)}preview.append(overlay);$('batchFileCount').textContent=(previewIdx+1)+' / '+files.length+' fotos · '+files[previewIdx].name}
 function addFiles(incoming){if(ready||running)return;for(const f of incoming){if(!f.type.startsWith('image/')&&!/\.(heic|heif|jpg|jpeg|png|webp)$/i.test(f.name))continue;if(files.length>=12)break;files.push(f)}resetPreview();message(files.length?'Ajusta la cuadrícula sobre las cartas antes de escanear. Máximo 12 fotos por lote.':'Selecciona imágenes compatibles.');controls()}
 function crop(img,rect){const c=document.createElement('canvas');const [x,y,w,h]=rect;const scale=Math.min(1,900/Math.max(w,h));c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));c.getContext('2d').drawImage(img,x,y,w,h,0,0,c.width,c.height);return c}
 function strip(c,top,height){const out=document.createElement('canvas');const y=Math.round(c.height*top),h=Math.max(1,Math.round(c.height*height));out.width=Math.max(600,c.width);out.height=Math.round(h*out.width/c.width);out.getContext('2d').drawImage(c,0,y,c.width,h,0,0,out.width,out.height);return out}
 async function lookup(row,automatic=false){
  if(!row.n||row.pending)return;const n=row.n,number=row.number.trim(),lang=row.language,revision=++row.revision;row.pending=true;row.lookup.disabled=true;row.matches.replaceChildren();row.edition=null;row.digital.textContent='Miniatura del Pokémon (sin edición confirmada)';
  try{const found=await findEditions(n,number,lang);if(row.revision!==revision)return;
   if(!found.length){row.matches.textContent='Sin coincidencias. Corrige el número o deja la miniatura.';return}
   // Number-filtered results get full set names for the first few matches. No unconfirmed match is saved.
   const enriched=await Promise.all(found.slice(0,number?8:4).map(async c=>{try{return await editionDetails(lang,c.id,n)}catch{return null}}));
   if(row.revision!==revision)return;
   const choices=document.createElement('select');choices.className='field';choices.setAttribute('aria-label','Edición sugerida');choices.append(new Option('Sin confirmar · usar miniatura',''));const byId=new Map();
   for(const c of found){const d=enriched.find(x=>x?.id===c.id);byId.set(c.id,d||c);choices.append(new Option((d?.set?.name||c.id.slice(0,c.id.lastIndexOf('-')))+' · '+c.name+' · '+c.localId,c.id))}
   row.matches.append(choices);const info=document.createElement('small');info.textContent=found.length+' posibles ediciones (hasta 60). Selecciona y compara el arte.';row.matches.append(info);
   choices.onchange=async()=>{const id=choices.value;const rev=++row.revision;row.edition=null;row.digital.textContent='Miniatura del Pokémon (sin edición confirmada)';row.digitalImage.hidden=true;if(!id){row.pending=false;row.lookup.disabled=false;controls();return}row.pending=true;controls();try{const d=byId.get(id)?.set?byId.get(id):await editionDetails(lang,id,n);if(row.revision!==rev)return;row.edition=d;row.digital.textContent='Seleccionada: '+d.set.name+' · '+d.localId;row.digitalImage.src=catalogArtwork(d)||speciesArt(n);row.digitalImage.dataset.fallback=speciesArt(n);row.digitalImage.hidden=false}catch{if(row.revision===rev){choices.value='';row.digital.textContent='No se pudo confirmar la edición; se usará miniatura.'}}finally{if(row.revision===rev){row.pending=false;row.lookup.disabled=false;controls()}}};
   if(automatic&&found.length===1)info.textContent='Una posible coincidencia. Confirma visualmente la edición antes de guardar.';
  }catch(e){if(row.revision===revision)row.matches.textContent='Catálogo no disponible. Puedes guardar una miniatura y el número leído.'}
  finally{if(row.revision===revision){row.pending=false;row.lookup.disabled=false;controls()}}
 }
 function addRow(c,ids,number,caption,lang){const row={caption,n:ids[0]||0,number,language:lang,edition:null,checked:false,pending:false,revision:0};rows.push(row);const box=document.createElement('article');box.className='batchRow';const thumb=document.createElement('img');thumb.className='batchCrop';thumb.src=c.toDataURL('image/jpeg',.65);thumb.alt='Recorte temporal '+caption;box.append(thumb);const fields=document.createElement('div');fields.className='batchFields';box.append(fields);
  const title=document.createElement('strong');title.textContent=caption;fields.append(title);const check=document.createElement('input');check.type='checkbox';const label=document.createElement('label');label.className='batchCheck';label.append(check,document.createTextNode(' Confirmo que esta carta corresponde al Pokémon'));fields.append(label);
  const species=document.createElement('input');species.className='field';species.placeholder='Nombre exacto o # Pokédex';species.setAttribute('aria-label','Especie');species.setAttribute('list','batchSpecies');species.value=row.n?name(row.n):'';fields.append(species);
  const hint=document.createElement('small');fields.append(hint);const suggestions=document.createElement('div');suggestions.className='row';for(const n of ids.slice(0,4)){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=name(n);b.onclick=()=>{species.value=name(n);changeSpecies()};suggestions.append(b)}fields.append(suggestions);
  const numField=document.createElement('input');numField.className='field';numField.placeholder='Número de carta (ej. 025/165)';numField.setAttribute('aria-label','Número de carta');numField.value=number;fields.append(numField);
  const language=document.createElement('select');language.className='field';language.setAttribute('aria-label','Idioma del catálogo');for(const [v,t] of [['es','Español'],['en','Inglés'],['ja','Japonés']])language.append(new Option(t,v));language.value=lang;fields.append(language);
  row.lookup=document.createElement('button');row.lookup.type='button';row.lookup.className='btn';row.lookup.textContent='Buscar edición';fields.append(row.lookup);row.matches=document.createElement('div');row.matches.className='batchMatches';fields.append(row.matches);row.digital=document.createElement('small');row.digital.textContent='Miniatura del Pokémon (sin edición confirmada)';fields.append(row.digital);row.digitalImage=document.createElement('img');row.digitalImage.className='batchDigital';row.digitalImage.hidden=true;row.digitalImage.alt='Imagen digital de la edición seleccionada';row.digitalImage.onerror=()=>imageFailed(row.digitalImage);fields.append(row.digitalImage);
  function invalidate(){row.revision++;row.pending=false;row.edition=null;row.matches.replaceChildren();row.digitalImage.hidden=true;row.digital.textContent='Miniatura del Pokémon (sin edición confirmada)';row.lookup.disabled=!row.n}
  function showHint(){hint.textContent=!row.n?'Sin identificación. Escribe el nombre exacto o deja sin marcar.':records[row.n]?'Ya está en la colección: se omitirá al guardar.':'Sugerencia: '+name(row.n)+' · '+num(row.n)+' (requiere confirmación)';check.disabled=!row.n||!!records[row.n];if(check.disabled){check.checked=false;row.checked=false}controls()}
  function changeSpecies(){row.n=exactSpecies(species.value);row.checked=false;check.checked=false;invalidate();showHint()}
  species.oninput=changeSpecies;numField.oninput=()=>{row.number=numField.value.slice(0,40);invalidate();controls()};language.onchange=()=>{row.language=language.value;invalidate();controls()};check.onchange=()=>{row.checked=check.checked;controls()};row.lookup.onclick=()=>lookup(row);list.append(box);showHint();row.lookup.disabled=!row.n;return row
 }
 async function scanBatch(){
  if(running||saving||ready||!files.length)return;running=true;ready=false;const t=++token;rows=[];list.replaceChildren();controls();let worker,skipped=0,completed=0;const side=mode.value==='page'?SIDE:1,total=files.length*side*side,lang=$('batchLang').value;
  try{message('Cargando motor OCR local…');const engine=await loadOCR();if(t!==token)return;worker=await engine.createWorker('eng+spa',1);await worker.setParameters({tessedit_pageseg_mode:'6'});
   for(let f=0;f<files.length&&t===token;f++){const url=URL.createObjectURL(files[f]);try{const img=new Image();img.src=url;await img.decode();for(let i=0;i<side*side&&t===token;i++){message('Leyendo carta '+(completed+1)+' de '+total+' · foto '+(f+1));const c=crop(img,gridRect(img.width,img.height,side,side,i,+mx.value,+my.value));let ids=[],number='';try{const top=await worker.recognize(strip(c,0,.28));if(t!==token)break;ids=candidates(top.data.text);const bottom=await worker.recognize(strip(c,.77,.23));if(t!==token)break;number=collectorNumber(bottom.data.text)}catch{if(t!==token)break}const row=addRow(c,ids,number,'Foto '+(f+1)+' · espacio '+(i+1),lang);row.slot=(page-1+f)*SIZE+i+1;completed++;if(row.n&&number)await lookup(row,true)}}catch{skipped++;completed+=side*side}finally{URL.revokeObjectURL(url)}}
  }catch(e){if(t===token)message('No se pudo iniciar el OCR. Comprueba conexión y vuelve a intentar. El alta manual sigue disponible.')}
  finally{if(worker)try{await worker.terminate()}catch{}running=false;ready=rows.length>0;if(t!==token)message('Escaneo detenido. Revisa las cartas ya procesadas.');else if(ready)message(rows.length+' espacios leídos'+(skipped?' · '+skipped+' fotos no compatibles':'')+'. Confirma solo las cartas reales y su especie; los huecos deben quedar sin marcar.');controls()}
 }
 async function saveBatch(){if(running||saving||!ready)return;const selected=rows.filter(r=>r.checked&&r.n);if(selected.some(r=>r.pending)){message('Espera a que termine la consulta de catálogo.');return}const next={...records},used=slotMap();
  let added=0,duplicates=0;
  for(const r of selected){
   if(next[r.n]){duplicates++;continue}
   const card=batchRecord(r);
   if(anniversary){
    card.slot=mode.value==='page'?r.slot:freeSlot(used,(page-1)*SIZE+1);
    if(!card.slot||card.slot>360||used.has(card.slot)){
     message('Posición ocupada o fuera de capacidad en '+r.caption+'. Desmarca esa carta o cambia de página antes de escanear.');return;
    }
    used.set(card.slot,r.n);
   }
   next[r.n]=card;added++;
  }
  if(!added){message('No hay cartas nuevas. Duplicadas: '+duplicates);return}
  if(!confirm('¿Guardar '+added+' especies nuevas en '+binderName()+' y omitir '+duplicates+' duplicadas?'))return;
  saving=true;controls();try{await persist(next);render();toast(added+' cartas añadidas');dialog.close()}catch{message('No se pudo guardar. Conserva el lote y exporta un respaldo si el almacenamiento está lleno.')}finally{saving=false;controls()}}
 function clear(){token++;rows=[];files=[];ready=false;previewIdx=0;list.replaceChildren();resetPreview();message('Añade fotos de páginas completas o cartas individuales.');controls()}
 $('batchOpen').onclick=()=>{clear();
  $('batchDestination').textContent=binderName()+(anniversary?' · Las páginas se guardan desde la página '+page+' en el orden elegido, respetando los huecos. Las cartas individuales ocupan espacios libres.':' · Cada carta va a su número nacional.');
  dialog.showModal()};
 $('batchClose').onclick=()=>{if(!running&&!saving&&(!rows.length||confirm('¿Cerrar y descartar las cartas sin guardar?')))dialog.close()};
 dialog.addEventListener('cancel',e=>{e.preventDefault();$('batchClose').click()});dialog.addEventListener('close',()=>{clear()});
 fileInput.onchange=()=>{addFiles(fileInput.files);fileInput.value=''};camInput.onchange=()=>{addFiles(camInput.files);camInput.value=''};
 $('batchClear').onclick=()=>{if(!rows.length||confirm('¿Descartar las cartas sin guardar?'))clear()};$('batchPrevPhoto').onclick=()=>{previewIdx--;resetPreview()};$('batchNextPhoto').onclick=()=>{previewIdx++;resetPreview()};for(const el of [mode,mx,my])el.oninput=resetPreview;
 start.onclick=scanBatch;saveBtn.onclick=saveBatch;cancel.onclick=()=>{token++;message('Deteniendo al terminar la lectura actual…');cancel.disabled=true};
 const dl=$('batchSpecies');for(const n of DEX){const o=document.createElement('option');o.value=n;dl.append(o)}controls()
}
document.addEventListener('DOMContentLoaded',createBatchUI);
