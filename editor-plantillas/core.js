// Núcleo del editor de plantillas .docx: marca campos sin alterar diseño, imágenes ni fuentes.
(function(G){
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main', XML='http://www.w3.org/XML/1998/namespace';
const ROJOS=['FF0000','C00000','EE0000','FF0001','RED'];
const PARTES=/^word\/(document|header\d*|footer\d*)\.xml$/;
const els=(n,t)=>Array.from(n.getElementsByTagNameNS(W,t));
const texto=r=>els(r,'t').map(t=>t.textContent).join('');
const conTexto=d=>els(d,'r').filter(r=>els(r,'t').length);
function esRojo(r){const c=els(r,'color')[0];return !!c&&ROJOS.includes((c.getAttributeNS(W,'val')||'').toUpperCase());}
function setTexto(r,s){const ts=els(r,'t');ts[0].textContent=s;ts[0].setAttributeNS(XML,'xml:space','preserve');ts.slice(1).forEach(t=>t.parentNode.removeChild(t));}
function ancestro(n,t){while(n&&!(n.localName===t&&n.namespaceURI===W))n=n.parentNode;return n;}
function abrir(buf,Zip){
  const zip=new Zip(buf),docs={};
  Object.keys(zip.files).filter(n=>PARTES.test(n)).forEach(n=>docs[n]=new G.DOMParser().parseFromString(zip.file(n).asText(),'application/xml'));
  return {zip,docs,muestras:{}};
}
function listar(p){
  const out=[];
  for(const [parte,d] of Object.entries(p.docs)){
    const ps=els(d,'p');
    conTexto(d).forEach((r,i)=>out.push({parte,i,texto:texto(r),rojo:esRojo(r),parrafo:ps.indexOf(ancestro(r,'p')),enTabla:!!ancestro(r,'tbl'),marcado:/\{[^}]+\}/.test(texto(r))}));
  }
  return out;
}
// Convierte el texto [ini,fin) de un run en {nombre}, conservando el formato y quitando el rojo.
function marcar(p,parte,i,nombre,ini,fin){
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nombre))throw new Error('Nombre inválido: use letras, números y guion bajo (sin espacios).');
  const r=conTexto(p.docs[parte])[i],t=texto(r);
  ini=ini??0;fin=fin??t.length;
  if(ini<0||fin>t.length||ini>=fin)throw new Error('Selección fuera del texto.');
  const parte2=(s)=>{const c=r.cloneNode(true);setTexto(c,s);return c;};
  if(ini>0)r.parentNode.insertBefore(parte2(t.slice(0,ini)),r);
  if(fin<t.length)r.parentNode.insertBefore(parte2(t.slice(fin)),r.nextSibling);
  p.muestras[nombre]=p.muestras[nombre]||t.slice(ini,fin);
  setTexto(r,'{'+nombre+'}');
  els(r,'color').filter(c=>ROJOS.includes((c.getAttributeNS(W,'val')||'').toUpperCase())).forEach(c=>c.parentNode.removeChild(c));  // solo el rojo; otros colores (p. ej. blanco) se conservan
}
// La fila de tabla que contiene el run se repetirá una vez por elemento de la lista `lista`.
function repetirFila(p,parte,i,lista){
  const r=conTexto(p.docs[parte])[i],tr=ancestro(r,'tr');
  if(!tr)throw new Error('Ese texto no está dentro de una tabla.');
  const rs=conTexto(tr.ownerDocument).filter(x=>ancestro(x,'tr')===tr);
  if(rs.some(x=>texto(x).includes('{#')))throw new Error('Esa fila ya se repite.');
  setTexto(rs[0],'{#'+lista+'}'+texto(rs[0]));
  const u=rs[rs.length-1];setTexto(u,texto(u)+'{/'+lista+'}');
}
// Revisa marcadores: llaves sin cerrar, marcadores partidos entre runs y campos sin usar.
function validar(p){
  const campos=new Set(),problemas=[];
  for(const [parte,d] of Object.entries(p.docs))els(d,'p').forEach(par=>{
    const rs=els(par,'r').filter(r=>els(r,'t').length),full=rs.map(texto).join('');
    const a=(full.match(/\{/g)||[]).length,b=(full.match(/\}/g)||[]).length;
    if(a!==b)problemas.push(parte+': llaves sin cerrar en «'+full.slice(0,50)+'»');
    rs.forEach(r=>{const t=texto(r);if((t.match(/\{/g)||[]).length!==(t.match(/\}/g)||[]).length)problemas.push(parte+': marcador partido en «'+t+'»');});
    (full.match(/\{[#\/]?[^{}]+\}/g)||[]).forEach(m=>{if(!/^\{[#\/]/.test(m))campos.add(m.slice(1,-1));});
  });
  return {campos:[...campos],problemas};
}
function exportar(p){
  for(const [n,d] of Object.entries(p.docs))p.zip.file(n,new G.XMLSerializer().serializeToString(d));
  return p.zip.generate({type:'uint8array',compression:'DEFLATE'});
}
G.Plantilla={abrir,listar,marcar,repetirFila,validar,exportar};
})(typeof window!=='undefined'?window:globalThis);
