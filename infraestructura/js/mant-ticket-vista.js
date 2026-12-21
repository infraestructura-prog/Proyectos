/* Categorías comunes para tickets de maquinaria e infraestructura. Solo presentación. */
import {esc} from './componentes.js';
import * as MT from './mant-datos.js';
import * as PR from './pres-datos.js';
import * as TP from './trabajos-presupuestos.js';
import * as CIERRE from './mant-cierre.js';
import {REGISTROS} from './datos.js';
import {objetivoDe} from './jerarquia-catalogo.js';
import {rutaRegistro} from './rutas.js';
const campo=(t,v)=>`<div><dt>${t}</dt><dd class="pre">${v?esc(v):'<span class="nota">Sin registrar</span>'}</dd></div>`;
const desplegable=(o,key,title,body)=>`<details class="mas ticket-categoria" data-keep="ticket-${key}-${esc(o.id)}"><summary${key==='presupuesto'?' class="ticket-presupuesto-resumen"':''}>${title}</summary><div class="ticket-categoria-cuerpo">${body}</div></details>`;
const fecha=s=>{if(!s)return '';const d=new Date(s);return isNaN(d)?String(s):d.toLocaleString('es-VE',{timeZone:'America/Caracas'});};
function presupuestoResumen(id){
 const ps=TP.presupuestosDe(id);
 if(!ps.length)return '<span class="ticket-presupuesto-etiqueta">Presupuesto</span><span class="ticket-presupuesto-sin">Sin vincular</span>';
 if(ps.length>1)return `<span class="ticket-presupuesto-etiqueta">Presupuestos</span><span class="ticket-presupuesto-sin">${ps.length} vinculados</span>`;
 const p=ps[0],c=PR.calcular(p).principal;
 return `<span class="ticket-presupuesto-etiqueta">Presupuesto</span><span class="ticket-presupuesto-valor">${c?.completo?`<span class="ticket-presupuesto-moneda">${esc(p.moneda||'Moneda por definir')}</span><strong class="ticket-presupuesto-importe">${Number(c.total).toLocaleString('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong>`:'<strong class="ticket-presupuesto-pendiente">Importe pendiente</strong>'}<span class="ticket-presupuesto-aprobacion">${esc(p.estado)}</span></span>`;
}

export function seccionesHtml(o){
 const e=MT.equipoPorId(o.equipoId),r=REGISTROS[o.proyectoId],objetivo=r?objetivoDe(r):null;
 const espacios=o.espaciosReferencia?.length?o.espaciosReferencia.join(' · '):o.espacio||'';
 const enlaces=`<div class="accesos-proyecto">${e?`<button type="button" class="btn btn-sm" data-act="mt-ficha" data-eid="${esc(e.id)}">Ver máquina</button>`:''}${r?`<a class="btn btn-sm" href="${rutaRegistro(r)}">Abrir proyecto</a>`:o.proyectoId==='propuesta-mantenimiento-toldos'?'<a class="btn btn-sm" href="#/propuesta-local/propuesta-mantenimiento-toldos">Abrir proyecto propuesto</a>':''}${objetivo?`<a class="btn btn-sm" href="#/objetivos?macro=${esc(objetivo.id)}">Ver objetivo</a>`:''}</div>`;
 const datos=`<dl class="org-dl">${campo('Identificador',o.id)}${campo('Equipo',e?`${e.codigo||''} · ${e.nombreCorto}`:o.equipoId||'')}${campo('Espacio',espacios)}${campo('Elemento',o.elemento)}${campo('Tipo',o.tipo)}${campo('Prioridad',o.prioridad)}${campo('Responsable',o.atiende)}${campo('Reporte',o.fechaReporte)}${campo('Fecha prevista',o.fechaPrevista)}${campo('Descripción',o.descripcion)}${campo('Próxima acción',o.proximaAccion)}${campo('Bloqueo o dependencia',o.bloqueo)}${r?campo('Proyecto',r.nombre):''}${objetivo?campo('Objetivo',objetivo.titulo):''}</dl>${o.estadoFuente?`<p class="nota">${esc(o.estadoFuente)}</p>`:''}${o.origenOdoo?`<p class="nota">Referencia original: solicitud #${esc(o.origenOdoo)} de Odoo.</p>`:''}${enlaces}`;
 const ejecucion=`<dl class="org-dl">${campo('Diagnóstico',o.diagnostico)}${campo('Trabajo realizado',o.intervenciones)}${campo('Repuestos',o.repuestos)}${campo('Costo final',o.costo==null?'':String(o.costo)+' '+(o.moneda||''))}${campo('Evidencias y enlaces',o.evidencias)}${campo('Resultado de pruebas',o.resultadoPruebas)}${campo('Fecha de cierre',o.fechaCierre)}</dl>`;
 const hist=o.historial||[];const valor=v=>typeof v==='string'?v:JSON.stringify(v??null);
 const historial=`<ol class="hist">${hist.slice().reverse().map(h=>`<li><p>${esc(fecha(h.fecha))}${h.autor?' · '+esc(h.autor):''}</p>${h.nota?`<p>${esc(h.nota)}</p>`:''}${h.cambios?.length?`<details class="mas"><summary>Ver cambios</summary><dl>${h.cambios.map(c=>`<dt>${esc(MT.etiquetaCampoOrden(c.campo))}</dt><dd>Antes: ${esc(valor(c.antes))}<br>Después: ${esc(valor(c.despues))}</dd>`).join('')}</dl></details>`:''}</li>`).join('')||'<li>Sin historial registrado.</li>'}</ol>`;
 return `<div class="ticket-categorias">${desplegable(o,'datos','Datos del trabajo',datos)}${desplegable(o,'presupuesto',presupuestoResumen(o.id),TP.bloquePresupuestoHtml(o.id))}${desplegable(o,'ejecucion','Ejecución y evidencias',ejecucion)}${CIERRE.panelHtml(o)}${desplegable(o,'historial',`Historial <small>${hist.length} registros</small>`,historial)}</div>`;
}
