// Biblioteca de plantillas Word (memo/constancia), campos manuales y respaldo. Requiere PizZip y docxtemplater.
window.Plantillas=(()=>{
const DB='itmAsistPlantillas',ST='plantillas',TIPOS={memo:'Memo de incidencias',constancia:'Constancia de excelencia'};
const CONOCIDOS={memo:['nombre_persona','numero_memo','fecha_hoy','periodo','anio','no','nombre_p','apellidos_p','fecha_inc','observacion'],constancia:['nombre_persona','numero_memo','fecha_hoy','fecha_larga','anio','periodo_ini','periodo_fin']};
const rq=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
const abrirDB=()=>new Promise((ok,no)=>{const q=window.indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore(ST,{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
async function todas(){const d=await abrirDB();const r=await rq(d.transaction(ST).objectStore(ST).getAll());d.close();return r;}
async function escribir(fn){const d=await abrirDB(),t=d.transaction(ST,'readwrite');fn(t.objectStore(ST));await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=()=>no(t.error);});d.close();}
const poner=regs=>escribir(s=>regs.forEach(x=>s.put(x))),quitar=id=>escribir(s=>s.delete(id));
async function listar(tipo){return (await todas()).filter(x=>x.tipo===tipo).sort((a,b)=>b.fecha-a.fecha);}
function campos(buf){const z=new PizZip(buf),sim=new Set(),bu=new Set();
  Object.keys(z.files).filter(n=>/^word\/(document|header\d*|footer\d*)\.xml$/.test(n)).forEach(n=>{
    const t=z.file(n).asText().replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'');
    (t.match(/\{[#\/^]?[A-Za-z_]\w*\}/g)||[]).forEach(m=>{const c=m[1];if(c==='#')bu.add(m.slice(2,-1));else if(c!=='/'&&c!=='^')sim.add(m.slice(1,-1));});});
  return {simples:[...sim],bucles:[...bu]};}
function validar(buf){let z;try{z=new PizZip(buf);}catch(e){throw new Error('El archivo no es un Word (.docx) válido.');}
  if(!z.file('word/document.xml'))throw new Error('El archivo no es un Word (.docx) válido.');
  try{new window.docxtemplater(z,{paragraphLoop:true,linebreaks:true});}catch(e){
    const m=(e.properties&&e.properties.errors||[]).map(x=>x.properties&&x.properties.explanation||x.message).join('; ');
    throw new Error('La plantilla tiene marcadores dañados: '+(m||e.message)+'. Ábrela en el editor de plantillas y revísala.');}}
async function activar(tipo,id){const vs=await listar(tipo);vs.forEach(v=>v.activa=(v.id===id));await poner(vs);}
async function guardar(tipo,nombre,buf){validar(buf);const vs=await listar(tipo);vs.forEach(v=>v.activa=false);
  vs.push({id:tipo+'-'+Date.now(),tipo,nombre,fecha:Date.now(),activa:true,datos:buf});await poner(vs);return campos(buf);}
const cargarBase=tipo=>new Promise(ok=>{const hay=()=>!!(window.PLANTILLAS_BASE&&window.PLANTILLAS_BASE[tipo]);if(hay())return ok(true);
  const e=document.createElement('script');e.src='js/plantilla-base-'+tipo+'.js';e.onload=()=>ok(hay());e.onerror=()=>ok(false);document.head.append(e);});
// Plantilla en uso: la versión activa guardada, o si no la original (empaquetada en js/plantilla-base-*.js; sirve con doble clic).
async function obtener(tipo,ruta){const a=(await listar(tipo)).find(v=>v.activa);if(a)return a.datos;
  if(await cargarBase(tipo))return unb64(window.PLANTILLAS_BASE[tipo]);
  try{const r=await fetch(ruta);if(r.ok)return r.arrayBuffer();}catch(e){}
  throw new Error('No se pudo cargar la plantilla original. Abre el programa desde la carpeta completa (debe incluir js/plantilla-base-'+tipo+'.js) o sube una plantilla en «Plantillas y respaldo».');}
async function completar(buf,datos){const {simples,bucles}=campos(buf),con=new Set(Object.keys(datos));
  Object.values(datos).forEach(v=>Array.isArray(v)&&v[0]&&Object.keys(v[0]).forEach(k=>con.add(k)));
  const mal=bucles.filter(b=>!Array.isArray(datos[b]));
  if(mal.length)throw new Error('La plantilla pide listas que el programa no conoce ('+mal.join(', ')+'). Ábrela en el editor y revisa los campos.');
  const falta=simples.filter(s=>!con.has(s));if(!falta.length)return datos;
  const v=await api.pedir(falta);if(!v)throw new Error('Exportación cancelada.');return {...datos,...v};}
// ── Interfaz ──
function dlg(titulo,cuerpo,botones){return new Promise(ok=>{const d=document.createElement('dialog');
  d.style.cssText='max-width:680px;width:92%;max-height:88vh;overflow:auto;border-radius:12px;border:1px solid #888;background:Canvas;color:CanvasText;padding:18px';
  const h=document.createElement('h3');h.textContent=titulo;h.style.marginTop='0';d.append(h,cuerpo);
  const f=document.createElement('div');f.style.cssText='margin-top:14px;display:flex;gap:8px;justify-content:flex-end';
  botones.forEach(([id,txt,pri])=>{const b=btn(txt,()=>{d.close();d.remove();ok(id);},pri);f.append(b);});
  d.append(f);d.addEventListener('cancel',()=>{d.remove();ok('cancelar');});document.body.append(d);d.showModal();});}
function btn(txt,fn,pri){const b=document.createElement('button');b.type='button';b.textContent=txt;b.onclick=fn;
  b.style.cssText='padding:6px 12px;margin:2px;border-radius:7px;border:1px solid #888;cursor:pointer;'+(pri?'background:#1f5fae;color:#fff;border-color:#1f5fae':'background:Canvas;color:CanvasText');return b;}
async function pedir(falta){const c=document.createElement('div'),p=document.createElement('p'),ins={};
  p.textContent='La plantilla tiene campos que el programa no llena solo. Escríbelos para este documento:';c.append(p);
  falta.forEach(k=>{const l=document.createElement('label');l.style.cssText='display:block;margin:6px 0';l.append(k.replace(/_/g,' ')+': ');
    const i=document.createElement('input');i.style.cssText='width:100%;padding:6px;box-sizing:border-box';l.append(i);c.append(l);ins[k]=i;});
  if(await dlg('Campos de la plantilla',c,[['cancelar','Cancelar'],['ok','Continuar',1]])!=='ok')return null;
  const v={};falta.forEach(k=>v[k]=ins[k].value);return v;}
const b64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);};
const unb64=s=>{const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a.buffer;};
async function respaldo(){const ls={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('itmAsist_'))ls[k]=localStorage.getItem(k);}
  return JSON.stringify({version:1,fecha:new Date().toISOString(),plantillas:(await todas()).map(x=>({...x,datos:b64(x.datos)})),ajustes:ls});}
async function restaurar(txt){let d;try{d=JSON.parse(txt);}catch(e){throw new Error('Archivo de respaldo no válido.');}
  if(d.version!==1||!Array.isArray(d.plantillas))throw new Error('Archivo de respaldo no válido.');
  await poner(d.plantillas.map(x=>({...x,datos:unb64(x.datos)})));
  Object.entries(d.ajustes||{}).forEach(([k,v])=>{if(k.startsWith('itmAsist_'))localStorage.setItem(k,v);});}
async function pintarPanel(c,msg){c.textContent='';
  for(const [tipo,tit] of Object.entries(TIPOS)){const s=document.createElement('section');s.style.cssText='border:1px solid #8886;border-radius:8px;padding:10px;margin:8px 0';
    const vs=await listar(tipo),act=vs.find(v=>v.activa),h=document.createElement('b');h.textContent=tit+' — en uso: '+(act?act.nombre:'original del programa');s.append(h);
    vs.forEach(v=>{const r=document.createElement('div');r.append((v.activa?'● ':'○ ')+v.nombre+' ('+new Date(v.fecha).toLocaleDateString()+') ');
      r.append(btn('Usar',async()=>{await activar(tipo,v.id);pintarPanel(c,msg);}),btn('Borrar',async()=>{if(confirm('¿Borrar esta versión?')){await quitar(v.id);pintarPanel(c,msg);}}));s.append(r);});
    if(act)s.append(btn('Volver a la original del programa',async()=>{await activar(tipo,null);pintarPanel(c,msg);}));
    const f=document.createElement('input');f.type='file';f.accept='.docx';f.style.cssText='display:block;margin:8px 0';
    f.onchange=async()=>{try{const x=f.files[0];if(!x)return;const k=await guardar(tipo,x.name,await x.arrayBuffer()),ok=new Set(CONOCIDOS[tipo]);
      const man=k.simples.filter(n=>!ok.has(n));msg.textContent='Guardada y activada «'+x.name+'».'+(man.length?' Campos que se pedirán a mano al exportar: '+man.join(', ')+'.':' Todos sus campos se llenan solos.');msg.style.color='';await pintarPanel(c,msg);}
      catch(e){msg.textContent=e.message;msg.style.color='#c62828';}};
    s.append('Subir nueva versión (.docx): ',f);c.append(s);}
  const s=document.createElement('section');s.style.cssText='border:1px solid #8886;border-radius:8px;padding:10px;margin:8px 0';
  s.append(Object.assign(document.createElement('b'),{textContent:'Respaldo (plantillas + calendario y ajustes)'}),document.createElement('br'),
    btn('Descargar respaldo',async()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await respaldo()],{type:'application/json'}));a.download='respaldo_asistencias_'+new Date().toISOString().slice(0,10)+'.json';a.click();}));
  const r=document.createElement('input');r.type='file';r.accept='.json';r.onchange=async()=>{try{await restaurar(await r.files[0].text());msg.textContent='Respaldo restaurado. Recarga la página para ver el calendario.';msg.style.color='';await pintarPanel(c,msg);}catch(e){msg.textContent=e.message;msg.style.color='#c62828';}};
  s.append(document.createElement('br'),'Restaurar respaldo: ',r);c.append(s);}
async function abrirPanel(){const c=document.createElement('div'),msg=document.createElement('p'),w=document.createElement('div');msg.style.whiteSpace='pre-wrap';
  const a=document.createElement('a');a.href='editor-plantillas/index.html';a.target='_blank';a.textContent='Abrir el editor de plantillas (crear una nueva a partir de un Word)';
  w.append(a,msg,c);await pintarPanel(c,msg);await dlg('Plantillas y respaldo',w,[['x','Cerrar',1]]);}
const api={obtener,completar,campos,guardar,activar,listar,quitar,respaldo,restaurar,pedir,abrirPanel,validar};
if(typeof document!=='undefined'&&document.body){const b=btn('📄 Plantillas y respaldo',abrirPanel,1);b.style.cssText+=';position:fixed;right:14px;bottom:14px;z-index:50;box-shadow:0 2px 8px #0004';document.body.append(b);}
return api;})();
