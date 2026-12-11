const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path');let ok=0,mal=0;const t=(n,c)=>{console.log((c?'OK  ':'FALLA ')+n);c?ok++:mal++;};
async function caso(archivo,pasos){
  const base=path.resolve(process.env.EDITOR_DIR||'editor-plantillas')+'/',nm=path.resolve('node_modules')+'/';
  const html=fs.readFileSync(base+'index.html','utf8').replace('https://cdn.jsdelivr.net/npm/pizzip@3.2.0/dist/pizzip.js','file://'+nm+'pizzip/dist/pizzip.js').replace('https://cdn.jsdelivr.net/npm/docxtemplater@3.69.0/build/docxtemplater.min.js','file://'+nm+'docxtemplater/build/docxtemplater.js');
  const errs=[];const dom=new JSDOM(html,{url:'file://'+base+'index.html',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,beforeParse(w){w.addEventListener('error',e=>errs.push(e.message));}});
  const w=dom.window;await new Promise(r=>w.addEventListener('load',r));const $=id=>w.document.getElementById(id);
  const buf=fs.readFileSync(archivo);const f=new w.File([buf],path.basename(archivo));
  Object.defineProperty($('f'),'files',{value:[f]});$('f').dispatchEvent(new w.Event('change'));
  for(let i=0;i<50&&$('app').hidden;i++)await new Promise(r=>setTimeout(r,100));
  await pasos(w,$,errs);
}
(async()=>{
 console.log('## memo real (ppp.docx)');
 await caso('/mnt/user-data/uploads/ppp.docx',async(w,$,errs)=>{
  t('carga el archivo y muestra la pantalla de edición',!$('app').hidden);
  t('avisa de 7 textos en rojo',/7 textos en rojo/.test($('msg').textContent));
  const rojos=()=>[...w.document.querySelectorAll('span.r.rojo')];
  t('pinta 7 spans rojos',rojos().length===7);
  rojos()[1].click();t('al tocar un texto lo pasa al panel',$('txt').value==='no. Memo');
  $('nom').value='numero_memo';$('bm').click();
  t('marca el campo',/Campo marcado/.test($('msg').textContent)&&w.document.querySelectorAll('span.r.m').length===1);
  $('nom').value='x';rojos()[0].click();$('nom').value='con espacio';$('bm').click();
  t('rechaza un nombre inválido con mensaje claro',/Nombre inválido/.test($('msg').textContent));
  $('bv').click();t('validar reporta el campo y los rojos restantes',/numero_memo/.test($('msg').textContent)&&/quedan 6 textos en rojo/.test($('msg').textContent));
  $('bm').click();w.document.querySelector('span.r:not(.m)').click();$('txt').value='texto que no existe';$('bm').click();
  t('rechaza un fragmento que no está en el texto',/fragmento continuo/.test($('msg').textContent));
  t('sin errores de JavaScript en la página',errs.length===0);
 });
 console.log('## reporte de muestra (inglés)');
 await caso('/mnt/user-data/uploads/sample-files_com-formatted-report.docx',async(w,$,errs)=>{
  t('carga el reporte y avisa 0 rojos',!$('app').hidden&&/0 textos en rojo/.test($('msg').textContent));
  const sp=[...w.document.querySelectorAll('span.r')].find(s=>/Date: October 15, 2024/.test(s.textContent));
  t('encuentra la línea de fecha',!!sp);sp.click();$('txt').value='October 15, 2024';$('nom').value='fecha_reporte';$('bm').click();
  const m=[...w.document.querySelectorAll('span.r.m')].map(s=>s.textContent);
  t('marca solo la fecha y conserva «Date: » como texto fijo',m.join()==='{fecha_reporte}'&&[...w.document.querySelectorAll('span.r')].some(s=>s.textContent==='Date: '));
  $('bv').click();t('valida sin problemas',/Sin problemas/.test($('msg').textContent));
  t('sin errores de JavaScript en la página',errs.length===0);
 });
 console.log(ok+' ok, '+mal+' fallas');process.exit(mal?1:0);
})();
