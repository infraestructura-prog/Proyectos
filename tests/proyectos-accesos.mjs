import assert from 'node:assert/strict';import fs from 'node:fs';
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const P='ccs-infraestructura-v2:';const snapshot=JSON.parse(fs.readFileSync(new URL('./fixtures/infraestructura-base.json',import.meta.url))).registros;
for(const [col,shape] of [['tareas','lista'],['presupuestos','mapa'],['mant-ordenes','mapa']]){const rows=snapshot.filter(r=>r.coleccion===col&&r.datos);store.set(P+col,JSON.stringify(shape==='lista'?rows.map(r=>r.datos):Object.fromEntries(rows.map(r=>[r.id,r.datos]))));}
const pr=await import('../infraestructura/js/pres-datos.js');const {incorporarAprobados}=await import('../infraestructura/js/incorporacion-presupuestos.js');incorporarAprobados();
const C=await import('../infraestructura/js/componentes.js');const V=await import('../infraestructura/js/vinculos-presupuestos.js');const N=await import('../infraestructura/js/objetivos-propuestos.js');const Proy=await import('../infraestructura/js/proyecto.js');const {normInicio}=await import('../infraestructura/js/almacen.js');const {REGISTROS}=await import('../infraestructura/js/datos.js');
const before=JSON.stringify([...store]);const tasks=JSON.parse(store.get(P+'tareas'));
const catalog=C.proyectosHtml(false,tasks);assert(catalog.includes('Abrir proyecto'));assert(catalog.includes('Ver tareas'));assert(!/<h3><a/.test(catalog));
const obj=N.objetivosHtml(tasks);assert(obj.includes('Ver presupuesto'));assert(obj.includes('accesos-proyecto'));assert(!/Presupuesto · Lavado/.test(obj));
const node=N.fichaLocalHtml('propuesta-mantenimiento-toldos');assert(node.includes('href="#/presupuestos/INF-PRES-002"'));assert(node.includes('class="btn btn-sm acceso-proyecto"'));assert(node.includes('Ver presupuesto'));
const linked=V.enlacesProyectoHtml('pi-canales');assert(linked.includes('Ver presupuesto'));assert(linked.includes('1.008,84'));assert(linked.includes('Por revisar'));assert(linked.includes('aria-label="Ver presupuesto:'));
const ini=normInicio({responsable:'Responsable de prueba',descripcion:'Descripción detallada de prueba',colaboradores:'Colaborador de prueba',proximaAccion:'Próxima acción de prueba'});const page=Proy.inicioHtml(REGISTROS['pi-canales'],ini,tasks.filter(t=>t.proyecto==='pi-canales'),{});
assert(page.includes('Responsable de prueba'));assert(page.includes('Próxima acción de prueba'));assert(page.includes('Ver datos, colaboración y antecedentes'));assert(page.includes('Ver avance y tareas pendientes'));assert(page.includes('Descripción detallada de prueba'));assert(page.includes('Colaborador de prueba'));
assert(!/<details[^>]*data-keep="proyecto-(?:datos|avance)-[^>]*\sopen(?:\s|>)/.test(page));
assert(page.includes('href="#/proyectos/reparacion-canales/kanban"'));assert(page.includes('Ver tareas'));assert(page.includes('data-act="editar-proyecto"'));
assert.equal(JSON.stringify([...store]),before);console.log('PASS: accesos de proyecto/presupuesto/tareas como botones, importes y aprobación visibles, detalles cerrados con información intacta y sin cambios de datos.');

// El alcance de extintores es Oficinas y Almacenes; no Taller ni Tienda.
const objetivos=N.objetivosHtml([]);
const bloque=(inicio,fin)=>objetivos.split('data-keep="nuevo-'+inicio+'"')[1].split(fin?'data-keep="nuevo-'+fin+'"':'data-keep="nuevo-objetivo-1"')[0];
for(const espacio of [['Taller','Oficinas'],['Tienda','Almacenes']]){
 assert(!bloque(...espacio).includes('nuevo-pi-extintores'));
 assert(!bloque(...espacio).includes('nuevo-ii-extintores'));
}
for(const espacio of [['Oficinas','Tienda'],['Almacenes',null]]){
 assert(bloque(...espacio).includes('nuevo-pi-extintores'));
 assert(bloque(...espacio).includes('nuevo-ii-extintores'));
}
assert.equal((objetivos.match(/data-keep="nuevo-pi-extintores"/g)||[]).length,2);
assert(bloque('Taller','Oficinas').includes('nuevo-propuesta-mantenimiento-toldos'));
console.log('PASS: extintores solo en Oficinas y Almacenes; mismo proyecto e investigación, resto del Taller conservado.');
