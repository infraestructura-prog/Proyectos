import assert from 'node:assert/strict';import fs from 'node:fs';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
const V=await import('../infraestructura/js/mant-vistas.js');const I=await import('../infraestructura/js/mantenimiento-infraestructura.js');const MT=await import('../infraestructura/js/mant-datos.js');
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL('../infraestructura/'+path,import.meta.url)))});await MT.cargar();assert.equal(MT.T.estado,'listo');
const o={id:'QA',titulo:'Título de ticket',estado:'Nuevo',tipo:'Correctivo',equipoId:'EQ-ODOO-3',prioridad:'Alta',atiende:'Ejecutor de prueba',fechaReporte:'2026-12-01',proyectoId:'pi-reparaciones-puentes',descripcion:'Descripción conservada',intervenciones:'Ejecución conservada',evidencias:'Enlace conservado',resultadoPruebas:'Pruebas conservadas',historial:[{fecha:'2026-12-01',autor:'QA',nota:'Nota conservada',cambios:[{campo:'titulo',antes:'Título anterior',despues:'Título de ticket'}]}]};
const inf={...o,id:'QA-INF',ambito:'infraestructura',equipoId:'',elemento:'techo',espacio:'Taller',proyectoId:'pi-canales'};store.set('ccs-infraestructura-v2:mant-ordenes',JSON.stringify({QA:o,'QA-INF':inf}));const before=JSON.stringify([...store]);
for(const html of [V.fichaOrdenHtml(o),I.fichaHtml(inf.id)]){
 for(const title of ['Datos del trabajo','Presupuesto','Ejecución y evidencias','Reporte de cierre','Historial'])assert(html.includes(title));
 assert(!/<details[^>]*\sopen(?:\s|>)/.test(html));assert.equal((html.match(/class="mas ticket-categoria"/g)||[]).length,4);
 for(const value of ['Descripción conservada','Ejecución conservada','Enlace conservado','Pruebas conservadas','Nota conservada','Título anterior'])assert(html.includes(value));
 assert(html.includes('Editar datos'));assert(html.includes('data-cierre-editar='));assert(html.includes('Abrir proyecto'));
}
for(const s of MT.T.solicitudes.filter(s=>s.clase==='real')){const html=V.fichaTrabajoHtml(s);assert(!/<details[^>]*\sopen(?:\s|>)/.test(html));assert(html.includes('Ejecución y diagnóstico'));assert(html.includes('Abrir en Odoo'));}
assert.equal(JSON.stringify([...store]),before);console.log('PASS: cinco categorías de ticket cerradas, edición y cierre accesibles, historial completo, tickets Odoo solo consulta y datos intactos.');
