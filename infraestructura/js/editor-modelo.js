/* Catálogo editable: el guardado compartido versiona el conjunto y conserva conflictos. */
import {REGISTROS,MACROOBJETIVOS,HABILITADOS} from './datos.js';
import {OBJETIVOS} from './jerarquia-catalogo.js';
import {ESTRUCTURA_LOCAL} from './objetivos-propuestos.js';
import {almacen,normInicio,normTarea} from './almacen.js';
const KEY='ccs-infraestructura-v2:catalogo-editable';
const clone=x=>JSON.parse(JSON.stringify(x));
const texto=(x,n=200)=>String(x??'').trim().slice(0,n);
const normal=x=>texto(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const uid=p=>p+'-'+crypto.randomUUID().slice(0,12);
const BASE={objetivos:clone(OBJETIVOS),textos:clone(ESTRUCTURA_LOCAL.textos),arbol:clone(ESTRUCTURA_LOCAL.arbol),legado:clone(ESTRUCTURA_LOCAL.legado),macros:clone(MACROOBJETIVOS),registros:clone(REGISTROS),habilitados:[...HABILITADOS]};
export function estado(){return {objetivos:clone(OBJETIVOS),textos:clone(ESTRUCTURA_LOCAL.textos),arbol:clone(ESTRUCTURA_LOCAL.arbol),legado:clone(ESTRUCTURA_LOCAL.legado),macros:clone(MACROOBJETIVOS),registros:clone(REGISTROS)};}
function aplicar(s){validarCatalogo(s);for(const id of Object.keys(REGISTROS))if(!Object.hasOwn(s.registros,id))delete REGISTROS[id];for(const id of Object.keys(ESTRUCTURA_LOCAL.legado))delete ESTRUCTURA_LOCAL.legado[id];HABILITADOS.clear();for(const id of BASE.habilitados)if(s.registros[id])HABILITADOS.add(id);OBJETIVOS.splice(0,OBJETIVOS.length,...s.objetivos);ESTRUCTURA_LOCAL.textos.splice(0,ESTRUCTURA_LOCAL.textos.length,...s.textos);ESTRUCTURA_LOCAL.arbol.splice(0,ESTRUCTURA_LOCAL.arbol.length,...s.arbol);Object.assign(ESTRUCTURA_LOCAL.legado,s.legado);MACROOBJETIVOS.splice(0,MACROOBJETIVOS.length,...s.macros);Object.assign(REGISTROS,s.registros);for(const r of Object.values(s.registros))if(r.editorCreado)HABILITADOS.add(r.id);}
function guardar(s){validarCatalogo(s);localStorage.setItem(KEY,JSON.stringify(s));aplicar(s);}
export function iniciar(){const raw=localStorage.getItem(KEY);if(raw)aplicar(JSON.parse(raw));else aplicar(clone(BASE));}
export function objetivos(){return OBJETIVOS.map((o,i)=>({...o,descripcion:ESTRUCTURA_LOCAL.textos[i][1],espacios:ESTRUCTURA_LOCAL.arbol[i].filter(n=>n.tipo==='Espacio').map(n=>n.titulo)}));}
function buscar(nodos,id){for(const n of nodos){if(n.ref===id)return n;const x=buscar(n.children||[],id);if(x)return x;}return null;}
function quitar(nodos,id){for(let i=nodos.length-1;i>=0;i--){if(nodos[i].ref===id)nodos.splice(i,1);else quitar(nodos[i].children||[],id);}}
export function ubicacion(id){const r=REGISTROS[id];const i=r?.objetivoLocalId?OBJETIVOS.findIndex(o=>o.id===r.objetivoLocalId):OBJETIVOS.findIndex(o=>o.registros.includes(id));if(i<0)return {objetivoId:'',espacio:''};const nodos=ESTRUCTURA_LOCAL.arbol[i];const espacio=nodos.find(n=>n.tipo==='Espacio'&&buscar(n.children,id));return {objetivoId:OBJETIVOS[i].id,espacio:espacio?.titulo||''};}
export function guardarObjetivo(d){const s=estado(),titulo=texto(d.titulo,160),descripcion=texto(d.descripcion,1000);if(!titulo)throw Error('Escribe el nombre del objetivo.');const index=d.id?s.objetivos.findIndex(o=>o.id===d.id):s.objetivos.length;if(d.id&&index<0)throw Error('Objetivo no encontrado.');if(s.objetivos.some((o,i)=>i!==index&&normal(o.titulo)===normal(titulo)))throw Error('Ya existe un objetivo con ese nombre.');const espacios=[...new Set(String(d.espacios||'').split('\n').map(x=>texto(x,80)).filter(Boolean))];if(espacios.length>20)throw Error('Admite hasta veinte espacios por objetivo.');if(d.id){const anteriores=s.arbol[index].filter(n=>n.tipo==='Espacio');if(anteriores.some(n=>!espacios.includes(n.titulo)))throw Error('Conserva los espacios existentes; en esta etapa puedes añadir otros.');s.objetivos[index]={...s.objetivos[index],titulo,corto:titulo};s.textos[index]=[titulo,descripcion];for(const nombre of espacios)if(!anteriores.some(n=>n.titulo===nombre))s.arbol[index].push({titulo:nombre,tipo:'Espacio',children:[]});}else{const id=uid('obj');s.objetivos.push({id,numero:String(index+1).padStart(2,'0'),titulo,corto:titulo,registros:[]});s.textos.push([titulo,descripcion]);s.arbol.push(espacios.map(titulo=>({titulo,tipo:'Espacio',children:[]})));s.legado[id]=index;s.macros.push({...s.objetivos[index]});}guardar(s);return s.objetivos[index].id;}
function guardarRegistro(d,tipo='proyecto'){const s=estado(),nombre=texto(d.nombre,160),i=s.objetivos.findIndex(o=>o.id===d.objetivoId);if(!nombre)throw Error(tipo==='investigacion'?'Escribe el nombre de la investigación.':'Escribe el nombre del proyecto.');if(i<0)throw Error('Selecciona un objetivo.');const espacios=s.arbol[i].filter(n=>n.tipo==='Espacio');if(d.espacio&&!espacios.some(n=>n.titulo===d.espacio))throw Error('El espacio no pertenece al objetivo.');if(espacios.length&&!d.espacio)throw Error('Selecciona el espacio al que pertenece.');const id=d.id||uid(tipo==='investigacion'?'inv':'pr');const previo=s.registros[id];if(d.id&&!previo)throw Error('Registro no encontrado.');if(previo&&((previo.tipo==='investigacion')!==(tipo==='investigacion')))throw Error('El registro no corresponde al tipo seleccionado.');if(Object.values(s.registros).some(r=>r.id!==id&&normal(r.nombre)===normal(nombre)))throw Error('Ya existe un proyecto o investigación con ese nombre.');const vieja=previo?ubicacion(id):null;const cambia=!vieja||vieja.objetivoId!==d.objetivoId||vieja.espacio!==(d.espacio||'');s.registros[id]={...(previo||{id,tipo,slug:id,actividades:[],relaciones:[],editorCreado:true}),nombre,objetivoLocalId:d.objetivoId};if(cambia){for(const a of s.arbol)quitar(a,id);const nodo={ref:id,children:[],nota:''};const destino=d.espacio?s.arbol[i].find(n=>n.tipo==='Espacio'&&n.titulo===d.espacio).children:s.arbol[i];destino.push(nodo);for(const o of s.objetivos)o.registros=o.registros.filter(x=>x!==id);s.objetivos[i].registros.push(id);s.registros[id].macro=d.objetivoId;if(!s.macros.some(m=>m.id===d.objetivoId))s.macros.push({...s.objetivos[i],registros:[id]});}
const inicios=almacen.proyectos(),old=inicios[id]||normInicio();inicios[id]={...old,descripcion:texto(d.descripcion,2000),responsable:texto(d.responsable,120),prioridad:['','baja','media','alta','critica'].includes(d.prioridad)?d.prioridad:'',entrega:/^\d{4}-\d{2}-\d{2}$/.test(d.entrega||'')?d.entrega:'',sembrado:true,historial:[...old.historial,{fecha:new Date().toISOString(),tipo:'edicion',nota:previo?'Datos o ubicación editados desde el dashboard.':tipo==='investigacion'?'Investigación creada desde el dashboard; sin tareas ni resultados iniciales.':'Proyecto creado desde el dashboard; sin tareas iniciales.'}]};guardar(s);if(!almacen.guardarProyectos(inicios))throw Error('No se pudieron guardar los datos del proyecto.');return id;}
export function guardarProyecto(d){return guardarRegistro(d,'proyecto');}
export function guardarInvestigacion(d){return guardarRegistro(d,'investigacion');}
export function proyecto(id){return REGISTROS[id];}

export function tareas(){return almacen.tareas();}
export function guardarTarea(d){
 const lista=tareas(),old=d.id?lista.find(t=>t.id===d.id):null;
 if(d.id&&!old)throw Error('Tarea no encontrada.');
 const proyecto=old?.proyecto||d.proyecto;
 if(!REGISTROS[proyecto])throw Error('Selecciona un proyecto.');
 const titulo=texto(d.titulo,200);if(!titulo)throw Error('Escribe el nombre de la tarea.');
 const fecha=texto(d.fecha,10);
 if(fecha){const f=new Date(fecha+'T12:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha)||!Number.isFinite(f.getTime())||f.toISOString().slice(0,10)!==fecha)throw Error('Revisa la fecha de la tarea.');}
 const id=old?.id||uid('tk'),base=old||{id,proyecto,estado:'todo',porConfirmar:false,orden:lista.filter(t=>t.proyecto===proyecto).length+1,historial:[]};
 const n={...base,...normTarea({...base,titulo,descripcion:texto(d.descripcion,2000),criterio:texto(d.criterio,1000),responsable:texto(d.responsable,120),prioridad: d.prioridad||'',fecha,historial:[...base.historial,{fecha:new Date().toISOString(),tipo:'edicion',nota:old?'Datos o programación editados desde el dashboard; estado conservado.':'Tarea creada por el usuario desde el dashboard, por hacer.'}]})};
 if(old)lista[lista.findIndex(t=>t.id===id)]=n;else lista.push(n);
 if(!almacen.guardarTareas(lista))throw Error('No se pudo guardar la tarea.');return id;
}

export function validarCatalogo(s){
 if(!s||![s.objetivos,s.textos,s.arbol,s.macros].every(Array.isArray)||!s.registros||typeof s.registros!=='object'||Array.isArray(s.registros)||!s.legado||typeof s.legado!=='object')throw Error('El catálogo compartido no tiene un formato válido.');
 if(s.objetivos.length!==s.textos.length||s.objetivos.length!==s.arbol.length)throw Error('El catálogo de objetivos está incompleto.');
 const seguro=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
 const ids=new Set();for(const [i,o] of s.objetivos.entries()){if(!seguro(o.id)||ids.has(o.id)||typeof o.titulo!=='string'||!Array.isArray(o.registros)||!Array.isArray(s.textos[i])||!Array.isArray(s.arbol[i]))throw Error('Revisa los objetivos del catálogo.');ids.add(o.id);}
 for(const [id,r] of Object.entries(s.registros)){if(!seguro(id)||r.id!==id||typeof r.nombre!=='string'||typeof r.slug!=='string'||!Array.isArray(r.actividades)||!Array.isArray(r.relaciones)||!['proyecto','investigacion','condicionado','tarea-directa'].includes(r.tipo))throw Error('Revisa los proyectos e investigaciones del catálogo.');}
 for(const o of s.objetivos)if(o.registros.some(id=>!s.registros[id]))throw Error('Hay un registro de objetivo sin proyecto asociado.');
 const revisar=nodos=>{for(const n of nodos){if(!n||!Array.isArray(n.children)||n.ref&&!s.registros[n.ref]&&!String(n.ref).startsWith('propuesta-'))throw Error('Hay una ubicación inválida en el catálogo.');revisar(n.children);}};s.arbol.forEach(revisar);
 if(Object.entries(s.legado).some(([id,i])=>!seguro(id)||!Number.isInteger(i)||i<0||i>=s.objetivos.length))throw Error('El índice de objetivos es inválido.');
}
