// Comprueba que las plantillas reales del repo se llenan completas y sin restos.
const fs=require('fs'),PizZip=require('pizzip'),Docx=require('docxtemplater');let ok=0,mal=0;const t=(n,c)=>{console.log((c?'OK  ':'FALLA ')+n);c?ok++:mal++;};
const txt=(f,d)=>{const x=new Docx(new PizZip(fs.readFileSync(f)),{paragraphLoop:true,linebreaks:true});x.render(d);
  return ['document','header1','footer1'].map(n=>{const a=x.getZip().file('word/'+n+'.xml');return a?a.asText().replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,''):'';}).join('\n');};
const fila=n=>({no:n,nombre_p:'ANA',apellidos_p:'LOPEZ PAZ',fecha_inc:'0'+n+'/11/2026',observacion:'Falta'});
const m=txt('plantillas/memo_plantilla.docx',{fecha_hoy:'14/diciembre/2026',numero_memo:'071',anio:2026,nombre_persona:'LOPEZ PAZ ANA',periodo:'NOVIEMBRE - DICIEMBRE 2026',filas:[fila(1),fila(2),fila(3)]});
t('memo: datos en su lugar',/Mexicali, BC, 14\/diciembre\/2026/.test(m)&&/RH–071\/2026/.test(m)&&/periodo NOVIEMBRE - DICIEMBRE 2026\./.test(m)&&/LOPEZ PAZ ANA/.test(m));
t('memo: una fila por incidencia (3)',(m.match(/0[123]\/11\/2026/g)||[]).length===3);
t('memo: sin restos (undefined, llaves, ejemplo)',!/undefined|[{}]|Karina|1116|NOVIEMBRE-DICIEEMBRE/.test(m));
const c=txt('plantillas/constancia_plantilla.docx',{fecha_hoy:'14/diciembre/2026',numero_memo:'072',anio:2026,nombre_persona:'LOPEZ PAZ ANA',periodo_ini:'03 de noviembre',periodo_fin:'11 de diciembre de 2026',fecha_larga:'catorce días del mes de diciembre del dos mil veintiséis'});
t('constancia: fecha, memo, nombre y periodo',/B\.C\., 14\/diciembre\/2026/.test(c)&&/RH–072\/2026/.test(c)&&/del 03 de noviembre al 11 de diciembre de 2026, no obran/.test(c));
t('constancia: fecha en palabras',/a los catorce días del mes de diciembre del dos mil veintiséis, para los fines/.test(c));
t('constancia: sin restos',!/undefined|[{}]|trece días/.test(c));
console.log(ok+' ok, '+mal+' fallas');process.exit(mal?1:0);
