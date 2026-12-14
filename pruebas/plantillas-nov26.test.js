// Las plantillas reales: SOLO lo rojo cambia; el resto queda exactamente como en el formato.
const fs=require('fs'),PizZip=require('pizzip'),Docx=require('docxtemplater');let ok=0,mal=0;const t=(n,c)=>{console.log((c?'OK  ':'FALLA ')+n);c?ok++:mal++;};
const txt=(f,d)=>{const x=new Docx(new PizZip(fs.readFileSync(f)),{paragraphLoop:true,linebreaks:true});x.render(d);
  return ['document','header1','footer1'].map(n=>{const a=x.getZip().file('word/'+n+'.xml');return a?a.asText().replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,''):'';}).join('\n');};
const campos=f=>{const x=new PizZip(fs.readFileSync(f)).file('word/document.xml').asText().replace(/<[^>]+>/g,'');return [...new Set(x.match(/\{[#\/]?\w+\}/g)||[])].sort().join(' ');};
t('memo: exactamente 7 campos + lista de filas',campos('plantillas/memo_plantilla.docx')==='{#filas} {/filas} {apellidos_p} {fecha_inc} {nombre_persona} {nombre_p} {no} {numero_memo} {observacion}');
t('constancia: exactamente 2 campos',campos('plantillas/constancia_plantilla.docx')==='{nombre_persona} {numero_memo}');
const fila=n=>({no:n,nombre_p:'ANA',apellidos_p:'LOPEZ PAZ',fecha_inc:'0'+n+'/11/2026 07:44 a.m.',observacion:'Falta'});
const m=txt('plantillas/memo_plantilla.docx',{numero_memo:'071',nombre_persona:'LOPEZ PAZ ANA',filas:[fila(1),fila(2),fila(3)]});
t('memo: lo rojo se llena (memo, nombre)',/RH–071\/2026/.test(m)&&/LOPEZ PAZ ANA/.test(m));
t('memo: una fila por incidencia (3)',(m.match(/0[123]\/11\/2026 07:44 a\.m\./g)||[]).length===3);
t('memo: lo demás queda igual (fecha, periodo)',/Mexicali, BC, 09\/diciembre\/2026/.test(m)&&/periodo NOVIEMBRE-DICIEEMBRE 2026\./.test(m));
t('memo: sin restos del ejemplo',!/undefined|[{}]|Karina|1116|APELLIDO PATERNO/.test(m));
const c=txt('plantillas/constancia_plantilla.docx',{numero_memo:'072',nombre_persona:'LOPEZ PAZ ANA'});
t('constancia: lo rojo se llena',/RH–072\/2026/.test(c)&&/LOPEZ PAZ ANA/.test(c));
t('constancia: lo demás queda igual (fecha, periodo, fecha en letras)',/09\/diciembre\/2026/.test(c)&&/del 03 de noviembre al 11 de diciembre 2026/.test(c)&&/a los trece días del mes de noviembre del dos mil veintiséis/.test(c));
t('constancia: sin restos del ejemplo',!/undefined|[{}]|APELLIDO PATERNO/.test(c));
console.log(ok+' ok, '+mal+' fallas');process.exit(mal?1:0);
