// Convierte los formatos de ejemplo de nov-26 (lo rojo = lo que cambia) en las plantillas del programa.
const fs=require('fs'),PizZip=require('pizzip'),Docx=require('docxtemplater');
const {DOMParser,XMLSerializer}=require('@xmldom/xmldom');Object.assign(globalThis,{DOMParser,XMLSerializer});
require('../editor-plantillas/core.js');const P=Plantilla,W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const norm=s=>s.trim().toLowerCase();
function rojos(p,mapa){for(;;){const r=P.listar(p).find(x=>x.rojo);if(!r)break;const n=Object.entries(mapa).find(([k])=>norm(k)===norm(r.texto));
  if(!n)throw new Error('Texto rojo sin asignar: «'+r.texto+'»');P.marcar(p,r.parte,r.i,n[1]);}}
// Reemplaza por {nombre} el texto que va entre `desde` y `hasta` (puede abarcar varios runs de un párrafo).
function span(p,desde,hasta,nombre){const l=P.listar(p).filter(x=>x.parte==='word/document.xml'),g={};
  l.forEach(x=>(g[x.parrafo]=g[x.parrafo]||[]).push(x));
  const par=Object.values(g).find(a=>a.map(x=>x.texto).join('').includes(desde));if(!par)throw new Error('No encontré «'+desde+'»');
  const full=par.map(x=>x.texto).join(''),a=full.indexOf(desde)+desde.length,b=hasta==null?full.length:full.indexOf(hasta,a);
  if(b<0||b<=a)throw new Error('No encontré el fin «'+hasta+'» tras «'+desde+'»');
  let off=0;const plan=[];par.forEach(x=>{const ini=Math.max(a,off),fin=Math.min(b,off+x.texto.length);if(fin>ini)plan.push({x,ini:ini-off,fin:fin-off});off+=x.texto.length;});
  for(let k=plan.length-1;k>=0;k--){const {x,ini,fin}=plan[k];P.marcar(p,x.parte,x.i,k===0?nombre:'_b',ini,fin);}}
function limpiar(p){for(const d of Object.values(p.docs))Array.from(d.getElementsByTagNameNS(W,'t')).forEach(t=>{if(t.textContent==='{_b}')t.textContent='';});}
function memo(f){const p=P.abrir(fs.readFileSync(f),PizZip);
  rojos(p,{'no. Memo':'numero_memo','APELLIDO PATERNO APELLIDO MATERNO NOMBRE(S)':'nombre_persona','1116':'no','Karina Ines':'nombre_p','Estrada Morales':'apellidos_p','03/11/2026 07:44 a.m.':'fecha_inc','Falta':'observacion'});
  span(p,'Mexicali, BC, ',null,'fecha_hoy');span(p,'{numero_memo}/',null,'anio');span(p,'correspondiente al periodo ','.','periodo');
  const fila=P.listar(p).find(x=>x.texto==='{no}');P.repetirFila(p,fila.parte,fila.i,'filas');limpiar(p);return p;}
function constancia(f){const p=P.abrir(fs.readFileSync(f),PizZip);
  rojos(p,{'no. MEMO':'numero_memo','APELLIDO PATERNO APELLIDO MATERNO NOMBRE(S)':'nombre_persona'});
  span(p,'B.C., ',null,'fecha_hoy');span(p,'{numero_memo}/',null,'anio');span(p,'comprendido del ',' al ','periodo_ini');
  span(p,'} al ',', no obran','periodo_fin');span(p,'B.C., a los ',', para los fines','fecha_larga');limpiar(p);return p;}
module.exports={memo,constancia};
if(require.main===module){const U='/mnt/user-data/uploads/FORMATO_DE_EJEMPLO_';
 for(const [n,fn,f,dest] of [['memo',memo,U+'PARA_INCIDENCIAS_NOV_26.docx','plantillas/memo_plantilla.docx'],['constancia',constancia,U+'NO_INCIDENCIAS_NOV_26.docx','plantillas/constancia_plantilla.docx']]){
  const p=fn(f);const v=P.validar(p);console.log('##',n,'| campos:',v.campos.join(', '),'| problemas:',v.problemas.length?v.problemas:'ninguno','| rojos restantes:',P.listar(p).filter(x=>x.rojo).length);
  fs.writeFileSync(dest,P.exportar(p));}}
