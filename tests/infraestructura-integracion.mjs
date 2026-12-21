import assert from 'node:assert/strict';
import fs from 'node:fs';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};globalThis.window={};
const P='ccs-infraestructura-v2:';
const snapshot=JSON.parse(fs.readFileSync(new URL('./fixtures/infraestructura-base.json',import.meta.url))).registros;
for(const [col,key,shape] of [['tareas','tareas','lista'],['presupuestos','presupuestos','mapa'],['mant-ordenes','mant-ordenes','mapa']]){
 const rows=snapshot.filter(r=>r.coleccion===col&&r.datos);localStorage.setItem(P+key,JSON.stringify(shape==='lista'?rows.map(r=>r.datos):Object.fromEntries(rows.map(r=>[r.id,r.datos]))));
}
const {incorporarAprobados}=await import('../infraestructura/js/incorporacion-presupuestos.js');
const infra=await import('../infraestructura/js/mantenimiento-infraestructura.js');
const vinc=await import('../infraestructura/js/vinculos-presupuestos.js');
const pr=await import('../infraestructura/js/pres-datos.js');
const seg=await import('../infraestructura/js/seguimiento-local.js');
const {OBJETIVOS,objetivoDe}=await import('../infraestructura/js/jerarquia-catalogo.js');
const {REGISTROS}=await import('../infraestructura/js/datos.js');
const tasksBefore=localStorage.getItem(P+'tareas'),ordersBefore=localStorage.getItem(P+'mant-ordenes');
const old=structuredClone(pr.porId('PRE-CANALES-2026'));
assert(incorporarAprobados());assert.equal(incorporarAprobados(),false);assert.equal(pr.presupuestos().length,4);
for(const [id,total] of [['PRE-CANALES-2026',1008.84],['INF-PRES-001',1398.96],['INF-PRES-002',200],['INF-PRES-003',470]])assert.equal(pr.calcular(pr.porId(id)).principal.total,total);
const {ticketIds,historial,...untouched}=pr.porId(old.id);const {historial:oldHistory,...oldRest}=old;assert.deepEqual(untouched,oldRest);assert.deepEqual(historial.slice(0,-1),oldHistory);assert.equal(ticketIds.length,0);
assert.equal(infra.trabajos().length,0);assert(!infra.paginaHtml('techo').includes('Recibir y revisar el presupuesto del herrero'));assert.deepEqual(pr.porId('INF-PRES-001').espacios,['Oficinas','Almacenes']);
assert.equal(OBJETIVOS.length,6);assert.equal(new Set(OBJETIVOS.flatMap(o=>o.registros)).size,Object.keys(REGISTROS).length);
assert.equal(objetivoDe(REGISTROS['pi-canales']).id,'mi-taller');
const tasks=JSON.parse(tasksBefore);assert.equal(tasks.length,69);assert.equal(seg.seleccionar(tasks).length,69);
const a=infra.guardar({titulo:'Prueba techo',elemento:'techo',espacio:'Taller',proyectoId:'pi-canales',fechaReporte:'2026-12-18',estado:'Nuevo',autor:'QA'});assert(a.ok);assert(!a.orden.id.includes('LOCAL'));assert.equal(infra.trabajos().length,1);
assert(vinc.actualizarVinculos('INF-PRES-002',[a.orden.id]).ok);assert(vinc.actualizarVinculos('INF-PRES-002',['pi-canales-a1']).error);
const tp=await import('../infraestructura/js/trabajos-presupuestos.js');const page=tp.panelHtml();assert(page.includes('Trabajos nuevos'));assert(page.includes('Trabajos completados'));assert(page.includes('Trabajos reparados'));assert(!page.includes('<select'));assert(!/<details class="mas mt-grupo tp-grupo"[^>]* open/.test(page));assert(infra.paginaHtml().includes('aria-label="Ventanas de Mantenimiento"'));assert(infra.fichaHtml(a.orden.id).includes('INF-PRES-002'));
assert(infra.guardar({titulo:'x',elemento:'techo',fechaReporte:'2026-12-18',estado:'Completado'},a.orden.id).error);
localStorage.setItem(P+'mant-ordenes',ordersBefore);assert.equal(localStorage.getItem(P+'tareas'),tasksBefore);
// Never recreate a remotely deleted quote or restore links explicitly cleared by a user.
const budgets=JSON.parse(localStorage.getItem(P+'presupuestos'));delete budgets['INF-PRES-001'];budgets['PRE-CANALES-2026'].ticketIds=[];localStorage.setItem(P+'presupuestos',JSON.stringify(budgets));localStorage.setItem(P+'nube-base',JSON.stringify({presupuestos:{'INF-PRES-001':{h:null,v:2}}}));assert.equal(incorporarAprobados(),false);assert.equal(pr.porId('INF-PRES-001'),null);assert.deepEqual(pr.porId('PRE-CANALES-2026').ticketIds,[]);
assert.equal(localStorage.getItem(P+'mant-ordenes'),ordersBefore);assert.equal(localStorage.getItem(P+'tareas'),tasksBefore);
console.log('PASS: jerarquía 6 objetivos; 69 tareas originales; solo tickets generales; actividades originales intactas; vínculos bidireccionales; desplegables por estado; cuatro pestañas comunes; importes; conservación de órdenes, historial y estados; incorporación idempotente y respeto de eliminaciones remotas.');
