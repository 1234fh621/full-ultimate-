const fs=require('fs'),PizZip=require('pizzip');const {DOMParser,XMLSerializer}=require('@xmldom/xmldom');Object.assign(globalThis,{DOMParser,XMLSerializer});
require('../editor-plantillas/core.js');const P=Plantilla;
for(const f of process.argv.slice(2)){const p=P.abrir(fs.readFileSync(f),PizZip),l=P.listar(p);console.log('\n##',f.split('/').pop(),'| partes:',Object.keys(p.docs).join(','));
 const pars={};l.forEach(x=>{(pars[x.parte+'#'+x.parrafo]=pars[x.parte+'#'+x.parrafo]||[]).push(x);});
 Object.values(pars).forEach(g=>{if(g.some(x=>x.rojo))console.log(g.map(x=>x.rojo?'«'+x.texto+'»':x.texto).join('|').slice(0,200)+(g[0].enTabla?'  [tabla]':''));});
 console.log('rojos:',l.filter(x=>x.rojo).length,'| marcadores existentes:',l.filter(x=>x.marcado).map(x=>x.texto));}
