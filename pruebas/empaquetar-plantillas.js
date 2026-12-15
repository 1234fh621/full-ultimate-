// Empaqueta plantillas/*.docx en js/plantilla-base-*.js para que el programa funcione abierto con doble clic (file://),
// donde el navegador no permite fetch() de archivos locales. Ejecutar tras cambiar una plantilla original.
// Uso: node pruebas/empaquetar-plantillas.js [--verificar]
const fs=require('fs');let bien=true;
for(const t of ['memo','constancia']){
  const js="window.PLANTILLAS_BASE=window.PLANTILLAS_BASE||{};window.PLANTILLAS_BASE."+t+"='"+fs.readFileSync('plantillas/'+t+'_plantilla.docx').toString('base64')+"';\n",d='js/plantilla-base-'+t+'.js';
  if(process.argv[2]==='--verificar'){const ok=fs.existsSync(d)&&fs.readFileSync(d,'utf8')===js;console.log((ok?'OK  ':'FALLA ')+d+' coincide con plantillas/'+t+'_plantilla.docx');bien=bien&&ok;}
  else{fs.writeFileSync(d,js);console.log('escrito '+d+' ('+Math.round(js.length/1024)+' KB)');}}
process.exit(bien?0:1);
