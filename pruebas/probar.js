const fs=require('fs'),PizZip=require('pizzip'),Docxtemplater=require('docxtemplater');
const {DOMParser,XMLSerializer}=require('@xmldom/xmldom');Object.assign(globalThis,{DOMParser,XMLSerializer});
require('../editor-plantillas/core.js');const P=Plantilla;
const f=process.argv[2];let ok=0,mal=0;const t=(n,c)=>{console.log((c?'OK  ':'FALLA ')+n);c?ok++:mal++;};
const p=P.abrir(fs.readFileSync(f),PizZip),orig=Object.keys(new PizZip(fs.readFileSync(f)).files);
const l=P.listar(p),rojos=l.filter(x=>x.rojo);t('detecta rojos: '+rojos.length,rojos.length>0);
const nom=['nombre_persona','numero_memo','no','nombre_p','apellidos_p','fecha_inc','observacion'];
// marcar de atrás hacia adelante no es necesario: se vuelve a listar tras cada cambio
nom.forEach((n,k)=>{const r=P.listar(p).filter(x=>x.rojo)[0];P.marcar(p,r.parte,r.i,n);});
let r=P.listar(p).find(x=>x.texto.includes('09/diciembre/2026'));
if(r){const ini=r.texto.indexOf('09/diciembre/2026');P.marcar(p,r.parte,r.i,'fecha_hoy',ini,ini+17);}
r=P.listar(p).find(x=>x.texto.includes('NOVIEMBRE 2026'));
if(r){const ini=r.texto.indexOf('NOVIEMBRE 2026');P.marcar(p,r.parte,r.i,'periodo',ini,ini+14);}
const fila=P.listar(p).find(x=>x.texto==='{no}');P.repetirFila(p,fila.parte,fila.i,'filas');
const v=P.validar(p);t('sin problemas de llaves',v.problemas.length===0);console.log('campos:',v.campos.join(', '));
t('ya no queda rojo',P.listar(p).filter(x=>x.rojo).length===0);
const xd=p.docs['word/document.xml'];const sx=new XMLSerializer().serializeToString(xd);const mf=sx.match(/<w:r>(?:(?!<\/w:r>).)*\{fecha_hoy\}(?:(?!<\/w:r>).)*<\/w:r>/s)||sx.match(/<w:r [^>]*>(?:(?!<\/w:r>).)*\{fecha_hoy\}.*?<\/w:r>/s);
t('conserva el color no rojo del campo (blanco sobre fondo)',!!mf&&/w:color w:val="FFFFFF"|w:color [^>]*FFFFFF/i.test(mf[0]));
const out=P.exportar(p);fs.writeFileSync('/tmp/plantilla_out.docx',out);
const z=new PizZip(out);t('conserva todos los archivos (imágenes, fuentes): '+orig.length,orig.every(n=>z.files[n]));
const d=new Docxtemplater(z,{paragraphLoop:true,linebreaks:true});
d.render({nombre_persona:'PRUEBA UNO',numero_memo:'070',fecha_hoy:'10/diciembre/2026',periodo:'DICIEMBRE 2026',filas:[{no:'1',nombre_p:'Ana',apellidos_p:'Lopez',fecha_inc:'01/12/2026',observacion:'Falta'},{no:'2',nombre_p:'Luis',apellidos_p:'Paz',fecha_inc:'02/12/2026',observacion:'Retardo'}]});
const x=d.getZip().file('word/document.xml').asText();
t('genera y aparecen 2 filas',(x.match(/Retardo/g)||[]).length===1&&x.includes('Falta')&&x.includes('PRUEBA UNO'));
t('no quedan marcadores sin llenar',!/\{[^}]+\}/.test(x.replace(/<[^>]+>/g,'')));
fs.writeFileSync('/tmp/memo_generado.docx',d.getZip().generate({type:'nodebuffer'}));
console.log(ok+' ok, '+mal+' fallas');process.exit(mal?1:0);
