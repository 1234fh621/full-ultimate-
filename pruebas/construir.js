// Inserta editor-plantillas/core.js dentro de index.html para que el editor funcione con UN solo archivo.
// Uso: node pruebas/construir.js            (regenera)   |   node pruebas/construir.js --verificar
const fs=require('fs');const H='editor-plantillas/index.html',C='editor-plantillas/core.js';
const core=fs.readFileSync(C,'utf8').trim(),bloque='<script>/*CORE-INICIO*/\n'+core+'\n/*CORE-FIN*/</script>';
let h=fs.readFileSync(H,'utf8');
const re=/<script>\/\*CORE-INICIO\*\/[\s\S]*?\/\*CORE-FIN\*\/<\/script>|<script src="core\.js"><\/script>/;
if(!re.test(h)){console.error('No se encontró dónde insertar el núcleo');process.exit(1);}
const nuevo=h.replace(re,()=>bloque);
if(process.argv[2]==='--verificar'){const ok=nuevo===h;console.log((ok?'OK  ':'FALLA ')+'index.html tiene el mismo núcleo que core.js');process.exit(ok?0:1);}
fs.writeFileSync(H,nuevo);console.log('index.html actualizado con core.js ('+core.length+' caracteres)');
