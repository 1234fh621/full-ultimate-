// Simula abrir el programa con doble clic (file://) con fetch bloqueado: la plantilla original debe cargarse igual.
const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path'),{indexedDB}=require('fake-indexeddb');
const nm=path.resolve('node_modules')+'/',base=path.resolve('.')+'/';
const html='<body><script src="file://'+nm+'pizzip/dist/pizzip.js"></script><script src="file://'+nm+'docxtemplater/build/docxtemplater.js"></script><script src="file://'+base+'js/plantillas.js"></script></body>';
const dom=new JSDOM(html,{url:'file://'+base+'index.html',runScripts:'dangerously',resources:'usable',beforeParse(w){w.indexedDB=indexedDB;w.fetch=async()=>{throw new TypeError('NetworkError when attempting to fetch resource.');};}});
dom.window.addEventListener('load',async()=>{let ok=true;
  for(const t of ['memo','constancia']){try{const b=await dom.window.Plantillas.obtener(t,'plantillas/'+t+'_plantilla.docx'),esp=fs.statSync('plantillas/'+t+'_plantilla.docx').size;
    const c=dom.window.Plantillas.campos(b);const bien=b.byteLength===esp&&c.simples.includes('numero_memo');console.log((bien?'OK  ':'FALLA ')+t+' original cargada desde file:// sin fetch ('+Math.round(b.byteLength/1024)+' KB, campos: '+c.simples.join(', ')+')');ok=ok&&bien;}
   catch(e){console.log('FALLA '+t+': '+e.message);ok=false;}}
  process.exit(ok?0:1);});
