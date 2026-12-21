/* Vista general: una tarjeta por registro, sin duplicar tareas ni asignarles otro estado. */
import {REGISTROS,COLUMNAS} from './datos.js';
import {OBJETIVOS,objetivoDe} from './jerarquia-catalogo.js';
import {proyectoCompletado} from './estado-proyectos.js';
import {rutaRegistro} from './rutas.js';
import {esc} from './componentes.js';
export const filtros={objetivo:'',tipo:'',estado:''};
export function cambiarFiltro(k,v){if(Object.hasOwn(filtros,k))filtros[k]=v;}
export function limpiar(){for(const k of Object.keys(filtros))filtros[k]='';}
export function resumirRegistros(tareas=[],inicios={},resultados={}){
 return Object.values(REGISTROS).map(r=>{
  const ts=tareas.filter(t=>t.proyecto===r.id),ini=inicios[r.id]||{};
  const pendientes=ts.filter(t=>t.estado!=='completed'||t.porConfirmar);
  const confirmadas=ts.filter(t=>!t.porConfirmar),bloqueadas=pendientes.filter(t=>t.estado==='blocked'&&!t.porConfirmar).length;
  const hechas=ts.filter(t=>t.estado==='completed'&&!t.porConfirmar).length;
  let estado='todo';
  if(r.tipo==='investigacion'&&ts.length&&hechas===ts.length)estado=resultados[r.id]?.estado==='aprobada'?'completed':'testing';
  else if(proyectoCompletado(r,ts,ini))estado='completed';
  else if(pendientes.length&&bloqueadas===pendientes.length)estado='blocked';
  else if(pendientes.length&&pendientes.every(t=>t.estado==='testing'&&!t.porConfirmar))estado='testing';
  else if(confirmadas.some(t=>['doing','testing','completed'].includes(t.estado)))estado='doing';
  if(r.tipo==='condicionado'&&!ini.ejecucion?.iniciada)estado='todo';
  return {id:r.id,registro:r,tipo:r.tipo==='investigacion'?'investigacion':'proyecto',titulo:r.nombre,objetivo:objetivoDe(r),responsable:ini.responsable||'',total:ts.length,hechas,bloqueadas,porConfirmar:ts.filter(t=>t.porConfirmar).length,estado};
 });
}
const nombres={todo:'Por hacer',doing:'En progreso',blocked:'Bloqueado',testing:'En validación',completed:'Completado'};
function tarjeta(x){const inv=x.tipo==='investigacion';return `<li class="kg-card"><p class="pg-kicker">${inv?'Investigación':'Proyecto'}</p><h3>${esc(x.titulo)}</h3><p class="nota">${esc(x.objetivo.corto)}</p>${x.responsable?`<p class="kg-meta">${esc(x.responsable)}</p>`:''}<p class="kg-meta">${x.total?`${x.hechas} / ${x.total} tareas completadas`:'Sin tareas registradas'}</p>${x.bloqueadas?`<p class="kg-aviso">${x.bloqueadas} ${x.bloqueadas===1?'tarea bloqueada':'tareas bloqueadas'}</p>`:''}${x.porConfirmar?'<p class="nota">Hay estados por confirmar</p>':''}<div class="accesos-proyecto"><a class="btn btn-sm" href="${rutaRegistro(x.registro)}">Abrir ${inv?'investigación':'proyecto'}</a></div></li>`;}
export function kanbanHtml(tareas,inicios={},resultados={}){
 const todos=resumirRegistros(tareas,inicios,resultados),lista=todos.filter(x=>(!filtros.objetivo||x.objetivo.id===filtros.objetivo)&&(!filtros.tipo||x.tipo===filtros.tipo)&&(!filtros.estado||x.estado===filtros.estado));
 const ctrl=(label,key,opts)=>`<label>${label}<select data-kg-filtro="${key}">${opts.map(([id,txt])=>`<option value="${esc(id)}" ${filtros[key]===id?'selected':''}>${esc(txt)}</option>`).join('')}</select></label>`;
 return `<header class="pg-head"><p class="pg-kicker">Infraestructura · Seguimiento</p><h1 id="pg-titulo" tabindex="-1">Kanban general</h1><p class="pg-intro">Proyectos e investigaciones de un vistazo. Abre cada uno para consultar sus tareas.</p></header><nav class="seg-vistas" aria-label="Vistas de seguimiento"><a class="btn btn-primary" href="#/kanban" aria-current="page">Kanban general</a><a class="btn" href="#/calendario">Calendario de tareas</a></nav><details class="mas" data-keep="kg-filtros"><summary>Filtrar tablero</summary><div class="seg-filtros">${ctrl('Objetivo','objetivo',[['','Todos'],...OBJETIVOS.map(o=>[o.id,o.corto])])}${ctrl('Tipo','tipo',[['','Todos'],['proyecto','Proyectos'],['investigacion','Investigaciones']])}${ctrl('Estado','estado',[['','Todos'],...COLUMNAS.map(c=>[c.id,nombres[c.id]])])}<button class="btn btn-sm" data-kg-limpiar>Quitar filtros</button></div></details><p class="seg-resumen" role="status">${lista.length} de ${todos.length} proyectos e investigaciones · una tarjeta por registro.</p><p class="nota kg-nota">El estado resume el avance registrado. Abre el proyecto o la investigación para gestionar sus tareas.</p><div class="seg-tablero kg-tablero" aria-label="Proyectos e investigaciones por estado">${COLUMNAS.map(c=>{const xs=lista.filter(x=>x.estado===c.id);return `<section class="kb-col"><header><h2>${nombres[c.id]}</h2><span>${xs.length}</span></header><ul class="kg-list">${xs.map(tarjeta).join('')||'<li class="kb-empty">Sin registros en este estado.</li>'}</ul></section>`;}).join('')}</div><details class="seg-legado"><summary>Cómo se resume el avance</summary><p>Las tareas permanecen dentro de su proyecto o investigación. Las columnas resumen tareas confirmadas: pendientes, en progreso, todas bloqueadas o pendientes de validación. Los proyectos completados tienen todas sus tareas terminadas; una investigación con todas las tareas terminadas queda en validación hasta aprobar su conclusión. Los proyectos condicionados sin ejecución iniciada permanecen por hacer.</p><a class="btn btn-sm" href="#/kanban-anterior">Ver tablero anterior de objetivos</a></details>`;
}
