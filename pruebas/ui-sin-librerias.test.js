const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path');
const html=fs.readFileSync('editor-plantillas/index.html','utf8').replace(/<script src="https:[^>]+><\/script>/g,'');
const dom=new JSDOM(html,{url:'file://'+path.resolve('editor-plantillas')+'/index.html',runScripts:'dangerously',resources:'usable'});
dom.window.addEventListener('load',()=>{const m=dom.window.document.getElementById('msg0');const v=m.textContent.includes('No se pudieron cargar')&&!dom.window.document.getElementById('app').hidden===false;
console.log((v?'OK  ':'FALLA ')+'si faltan librerías, el error se ve en la parte visible');process.exit(v?0:1);});
