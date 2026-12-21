/* Una vista de los registros existentes: no crea órdenes, presupuestos ni estados. */
import * as MT from './mant-datos.js';
import * as PR from './pres-datos.js';
import { esc } from './componentes.js';
const dinero = (n, m) => n == null ? 'Importe pendiente' : `${esc(m || 'Moneda sin definir')} ${Number(n).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const presupuestosDe = id => PR.presupuestos().filter(p => (p.ticketIds || []).includes(id));
export function todosLosTrabajos() {
  const ordenes = MT.ordenes();
  const propios = ordenes.map(o => ({ ...o, fuente: 'dashboard', abierta: MT.ordenAbierta(o) }));
  const originales = [...MT.trabajosAbiertos(), ...MT.historialTrabajos()].filter(t => t.fuente === 'odoo' && !ordenes.some(o => o.origenOdoo === MT.solicitudPorId(t.id)?.odooId));
  return [...new Map([...propios, ...originales].map(t => [t.id, t])).values()];
}
const nombre = t => { const e = MT.equipoPorId(t.equipoId); return e ? `${e.codigo || ''} · ${e.nombreCorto}` : t.esTareaProyecto ? 'Techo · Taller' : [t.elemento, ...(t.espaciosReferencia?.length ? t.espaciosReferencia : [t.espacio])].filter(Boolean).join(' · ') || 'Equipo o espacio por identificar'; };
const href = p => '#/presupuestos/' + encodeURIComponent(p.id);
const cantidadTrabajos = p => new Set(p.ticketIds || []).size;
function importe(p) { const c = PR.calcular(p); return c.principal?.completo ? dinero(c.principal.total, p.moneda) : 'Importe pendiente'; }
function presupuestoHtml(p) {
  return `<div class="tp-pres"><a class="mq-link" href="${href(p)}">${esc(p.titulo)}</a><strong class="tp-importe">${importe(p)}</strong><span class="mq-chip c-otra">${esc(p.estado || 'Aprobación por definir')}</span>${cantidadTrabajos(p) > 1 ? '<small>Presupuesto compartido · no sumar por fila</small>' : ''}</div>`;
}
export function resumenEconomico(trabajos, presupuestos = PR.presupuestos()) {
  const ids = new Set(trabajos.map(t => t.id));
  const vinculados = presupuestos.filter(p => (p.ticketIds || []).some(id => ids.has(id)));
  const cubiertos = new Set(vinculados.flatMap(p => p.ticketIds || []).filter(id => ids.has(id)));
  const totales = new Map(); let incompletos = 0;
  for (const p of vinculados) {
    const c = PR.calcular(p).principal;
    if (!c?.completo || !p.moneda) { incompletos++; continue; }
    totales.set(p.moneda, (totales.get(p.moneda) || 0) + Math.round(c.total * 100));
  }
  return { vinculados, con: cubiertos.size, sin: trabajos.length - cubiertos.size, sinTrabajo: presupuestos.filter(p => !(p.ticketIds || []).length), totales, incompletos };
}
export function bloquePresupuestoHtml(id) {
  const list = presupuestosDe(id);
  return `<section class="tp-destacado" aria-label="Presupuesto del trabajo"><h3>Presupuesto del trabajo</h3>${list.length ? list.map(presupuestoHtml).join('') : '<p class="tp-pendiente"><strong>Sin presupuesto vinculado</strong></p><p>No hay un importe presupuestado asociado a este trabajo.</p>'}<p class="nota">El presupuesto no equivale a un pago ni al costo ejecutado. Los importes compartidos corresponden al conjunto de trabajos.</p><a class="btn btn-sm" href="#/presupuestos">${list.length ? 'Ver todos los presupuestos' : 'Ver presupuestos para vincular'}</a></section>`;
}
const botonTrabajo = (t, texto) => t.esTareaProyecto || t.ambito === 'infraestructura'
  ? `<a class="mq-link" href="#/mantenimiento/infraestructura/ticket/${encodeURIComponent(t.id)}">${esc(texto)}</a>`
  : `<button class="mq-link" type="button" data-act="${t.fuente === 'odoo' ? 'mt-trabajo' : 'mt-orden'}" ${t.fuente === 'odoo' ? 'data-sid' : 'data-oid'}="${esc(t.id)}">${esc(texto)}</button>`;
export function gruposDe(trabajos) {
  const estados = ['Nuevo', 'Completado', 'Reparado', ...new Set(trabajos.map(t => t.estado || 'Estado por confirmar'))];
  return [...new Set(estados)].map(estado => ({ estado, trabajos: trabajos.filter(t => (t.estado || 'Estado por confirmar') === estado) }));
}
function tablaTrabajosHtml(lista) {
  return `<div class="tabla-wrap tp-tabla"><table class="map-tabla"><thead><tr><th>Trabajo y equipo / espacio</th><th>Estado del trabajo</th><th>Presupuesto · importe · aprobación</th><th>Acciones</th></tr></thead><tbody>${lista.map(t => {
      const ps = presupuestosDe(t.id);
      return `<tr><td>${botonTrabajo(t,t.titulo)}<small>${esc(nombre(t))}<br>${esc(t.id)} · ${t.fuente === 'odoo' ? 'Odoo · consulta' : t.esTareaProyecto ? 'Actividad del proyecto' : 'Dashboard'}</small>${t.atiende ? `<small>Responsable: ${esc(t.atiende)}</small>` : ''}</td><td><span class="mq-chip c-otra">${esc(t.estado)}</span>${t.estadoFuente ? `<small>${esc(t.estadoFuente)}</small>` : ''}${t.prioridad ? `<small>Prioridad ${esc(t.prioridad)}</small>` : ''}${t.bloqueo ? `<small class="tp-pendiente">${esc(typeof t.bloqueo === 'string' ? t.bloqueo : t.bloqueo.motivo || 'Bloqueado')}</small>` : ''}</td><td>${ps.length ? ps.map(presupuestoHtml).join('') : '<strong class="tp-pendiente">Sin presupuesto</strong><small>Importe sin definir</small>'}</td><td>${botonTrabajo(t,'Abrir trabajo')}${!ps.length ? '<p><a class="btn btn-sm" href="#/presupuestos">Ver presupuestos</a></p>' : ''}</td></tr>`;
    }).join('') || '<tr><td colspan="4">No hay trabajos en este estado.</td></tr>'}</tbody></table></div>`;
}
export function panelHtml() {
  const todos = todosLosTrabajos(), resumen = resumenEconomico(todos);
  const grupos = gruposDe(todos);
  const etiquetas = { Nuevo: 'Trabajos nuevos', Completado: 'Trabajos completados', Reparado: 'Trabajos reparados' };
  const alertas = MT.T.solicitudes.filter(s => s.clase !== 'real');
  return `<p class="pg-intro">El trabajo, su presupuesto y la aprobación en una misma vista.</p><div class="tp-metricas">
    <article><span>Trabajos con presupuesto</span><strong>${resumen.con} / ${todos.length}</strong></article>
    <article><span>Trabajos sin presupuesto</span><strong>${resumen.sin}</strong></article>
    <article><span>Presupuestos sin trabajo</span><strong>${resumen.sinTrabajo.length}</strong></article>
    <article><span>Importe vinculado</span><strong>${[...resumen.totales].map(([m, c]) => dinero(c / 100, m)).join('<br>') || 'Sin importe completo'}</strong><small>${resumen.vinculados.length} presupuesto(s) único(s).${resumen.incompletos ? ` ${resumen.incompletos} con importe o moneda pendientes.` : ''} No es gasto pagado.</small></article>
    </div><p class="nota">Resumen de todos los trabajos, incluido el historial. Cada presupuesto se cuenta una sola vez; las monedas se muestran por separado.</p>
    <div class="mq-barra"><h2>Trabajos por estado</h2><span class="sp"></span><button class="btn btn-primary" type="button" data-act="mt-orden-nuevo">+ Nuevo trabajo</button><a class="btn" href="#/mantenimiento/infraestructura">Trabajos de infraestructura</a></div>
    <p class="nota">Abre el estado que desees consultar. Solo se muestran tickets generales; las actividades de organización permanecen en el proyecto.</p>
    <div class="tp-grupos">${grupos.map(g => `<details class="mas mt-grupo tp-grupo" data-keep="tp-estado-${esc(g.estado)}"><summary>${esc(etiquetas[g.estado] || g.estado)} <span class="mt-cuenta">${g.trabajos.length} ${g.trabajos.length === 1 ? 'ticket' : 'tickets'}</span></summary><div class="mt-grupo-c">${tablaTrabajosHtml(g.trabajos)}</div></details>`).join('')}</div>
    <section class="pj-sec"><h2>Presupuestos pendientes de vincular</h2><div class="tp-pres-grid">${resumen.sinTrabajo.map(p => `<article class="tp-pres-card">${presupuestoHtml(p)}<p>${esc(p.proveedor || 'Proveedor: consultar desglose')}</p><a class="btn btn-sm" href="${href(p)}">Ver presupuesto y vincular trabajos</a></article>`).join('') || '<p>No hay presupuestos sin trabajo.</p>'}</div></section>
    ${alertas.length ? `<details class="mas"><summary>Registros de prueba o plantilla de Odoo (${alertas.length}) · fuera del resumen</summary><ul>${alertas.map(s => `<li>${esc(s.asunto)} · ${esc(s.etapa)} · ${esc(s.motivoClase)}</li>`).join('')}</ul></details>` : ''}`;
}
