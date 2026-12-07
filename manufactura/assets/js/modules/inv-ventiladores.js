/* Consulta de inventario confirmado. No escribe en hojas ni inventarios. */
import { esc, ICON, openModal } from '../ui.js';
import { VENTILADORES, CORTE, CARACTERISTICAS, FUENTE_TECNICA, instalados, diferencia, totales } from './ventiladores-data.js';
export function mount(root) {
 const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href=new URL('../../css/ventiladores.css',import.meta.url).href;document.head.appendChild(stylesheet);
 const S={q:'',marca:'',modo:'todos'};let ficha=null;const total=totales();
 const kpi=(label,value,sub,cls='')=>'<div class="panel kpi '+cls+'"><p class="lbl">'+label+'</p><p class="val">'+value+'</p><p class="sub">'+sub+'</p></div>';
 root.innerHTML='<div class="vent">'+
 '<header class="inv-head"><div><p class="neo-hero-kicker">Inventario · Nodos</p><h1>Inventario de ventiladores</h1><p class="inv-desc">Existencias por marca y modelo y distribución en nodos.</p><p class="inv-source">Conteo confirmado al '+CORTE+'. Datos de referencia; actualización automática pendiente.</p></div><span class="chip chip-other">Vista previa</span></header>'+
 '<section class="kpis vent-kpis" aria-label="Resumen del inventario">'+kpi('Comprados',total.comprados,'Orden P01486')+kpi('En stock',total.stock,'Disponibles','vent-stock')+kpi('En nodos',total.instalados,'3 nodos','vent-nodos')+kpi('Sin localizar',total.diferencia,'Compra conciliada')+'</section>'+
 '<section class="panel vent-panel"><h2>Existencias por modelo</h2><div class="vent-tools"><div class="seg" role="group" aria-label="Disponibilidad"><button type="button" data-mode="todos" aria-pressed="true">Todos</button><button type="button" data-mode="stock" aria-pressed="false">En stock</button><button type="button" data-mode="nodos" aria-pressed="false">En nodos</button></div>'+
 '<div class="search">'+ICON.search+'<label class="sr-only" for="vent-q">Buscar marca o modelo</label><input id="vent-q" type="search" placeholder="Buscar marca o modelo…"></div><label class="sr-only" for="vent-marca">Marca</label><select id="vent-marca" class="select"><option value="">Todas las marcas</option>'+[...new Set(VENTILADORES.map(f=>f.marca))].map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></div>'+
 '<div class="vent-scroll" tabindex="0" role="region" aria-label="Tabla de ventiladores"><table class="vent-table"><caption class="sr-only">Comparación entre compra, stock y unidades instaladas de P01486</caption><thead><tr><th scope="col">Marca / modelo</th><th scope="col">Comprados</th><th scope="col">Stock</th><th scope="col">En nodos</th><th scope="col">Sin localizar</th><th scope="col"><span class="sr-only">Ficha</span></th></tr></thead><tbody data-rows></tbody><tfoot data-total></tfoot></table></div><p class="inv-source" data-count role="status"></p></section>'+
 '<div class="vent-bottom"><section class="panel vent-panel"><h2>Distribución en nodos</h2>'+VENTILADORES.flatMap(f=>f.nodos.map(n=>'<div class="vent-node"><div><strong>'+esc(n.id)+'</strong><p class="inv-source">'+esc(f.marca)+' '+esc(f.modelo)+'</p></div><span class="chip chip-todo">'+n.cantidad+' unidades</span></div>')).join('')+'<a class="btn btn-sm" href="#/nodos-venezuela/control">Ver control de nodos</a></section>'+
 '<section class="panel vent-panel"><p class="neo-hero-kicker">Otros lotes</p><h2>Rui Zhan</h2><p><b>2 unidades salieron con NO-MO-V2-001.</b></p><p class="inv-source">Fuera de las 17 unidades de P01486. No se presupone un stock de cero: su saldo total no está confirmado.</p><p class="inv-source">Código en la hoja: RZ12038H12B-6 · 12 V / 2,7 A · 4-pin PWM. Compra de origen pendiente de documentar.</p></section></div>'+
 '<p class="inv-source vent-foot">Cantidades: conteo físico confirmado. Caracterización: <a href="'+FUENTE_TECNICA+'" target="_blank" rel="noopener">Inventario de Ventiladores en Drive</a>. Las cantidades antiguas de esa hoja no se usan en esta vista. Esta vista no modifica el inventario general de Consumibles.</p></div>';
 const $=s=>root.querySelector(s);
 function render(){
  const q=S.q.trim().toLocaleLowerCase('es');
  const items=VENTILADORES.filter(f=>(!S.marca||f.marca===S.marca)&&(f.marca+' '+f.modelo).toLocaleLowerCase('es').includes(q)&&(S.modo==='todos'||(S.modo==='stock'?f.stock>0:instalados(f)>0)));
  $('[data-rows]').innerHTML=items.map(f=>'<tr><th scope="row">'+esc(f.marca)+'<span class="vent-model">'+esc(f.modelo)+'</span></th><td>'+f.comprados+'</td><td><b>'+f.stock+'</b></td><td>'+instalados(f)+'</td><td>'+diferencia(f)+'</td><td><button type="button" class="btn btn-sm" data-ficha="'+f.id+'" aria-label="Ver ficha de '+esc(f.marca)+' '+esc(f.modelo)+'">Ver ficha</button></td></tr>').join('')||'<tr><td colspan="6" class="vent-empty">No hay modelos con estos filtros.</td></tr>';
  const t=totales(items);$('[data-total]').innerHTML='<tr><th scope="row">Total de la selección</th><td>'+t.comprados+'</td><td>'+t.stock+'</td><td>'+t.instalados+'</td><td>'+t.diferencia+'</td><td></td></tr>';
  $('[data-count]').textContent='Mostrando '+items.length+' de '+VENTILADORES.length+' modelos. Los indicadores superiores muestran el lote completo.';
  root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===S.modo)));
 }
 const onInput=e=>{if(e.target.id==='vent-q'){S.q=e.target.value;render();}};
 const onChange=e=>{if(e.target.id==='vent-marca'){S.marca=e.target.value;render();}};
 const onClick=e=>{
  const mode=e.target.closest('[data-mode]');if(mode){S.modo=mode.dataset.mode;render();return;}
  const button=e.target.closest('[data-ficha]');if(!button)return;
  const f=VENTILADORES.find(f=>f.id===button.dataset.ficha);if(!f)return;
  ficha?.close('force');const c=CARACTERISTICAS[f.id];
  ficha=openModal({html:'<div class="modal-head"><h2 data-modal-title>'+esc(f.marca)+' '+esc(f.modelo)+'</h2><button type="button" class="icon-btn" data-close aria-label="Cerrar ficha">'+ICON.close+'</button></div><div class="modal-body"><p>Comprados: <b>'+f.comprados+'</b> · En stock: <b>'+f.stock+'</b> · En nodos: <b>'+instalados(f)+'</b></p><p>'+(f.nodos.length?f.nodos.map(n=>esc(n.id)+': '+n.cantidad+' unidades').join('<br>'):'Sin asignaciones a nodos en este conteo.')+'</p><dl class="vent-facts">'+[['Rodamiento',c.rodamiento],['Voltaje / corriente',c.alimentacion],['Conector',c.conector],['Velocidad',c.rpm],['Caudal',c.flujo],['Presión',c.presion]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="inv-source">Valores declarados en <a href="'+FUENTE_TECNICA+'" target="_blank" rel="noopener">la hoja de caracterización</a>; no representan mediciones realizadas en este conteo. Dimensiones y potencia no documentadas en la hoja.</p><p class="inv-source">Conteo confirmado por Cristian · '+CORTE+'. Nombre del modelo según el desglose de compra comunicado por Alberto.</p></div>'});
 };
 root.addEventListener('input',onInput);root.addEventListener('change',onChange);root.addEventListener('click',onClick);render();
 return ()=>{ficha?.close('force');stylesheet.remove();root.removeEventListener('input',onInput);root.removeEventListener('change',onChange);root.removeEventListener('click',onClick);};
}
