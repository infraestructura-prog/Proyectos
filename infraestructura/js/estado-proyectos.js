/* Clasificación de consulta: no mueve ni modifica registros. */
export function proyectoCompletado(registro, tareas = [], inicio = {}) {
  if (!registro || registro.tipo === 'investigacion') return false;
  if (registro.tipo === 'condicionado' && !inicio.ejecucion?.iniciada) return false;
  const propias = tareas.filter(t => t.proyecto === registro.id);
  return propias.length > 0 && propias.every(t => t.estado === 'completed' && !t.porConfirmar);
}
export function separarProyectos(registros, tareas = [], inicios = {}) {
  const resultado = { activos: [], completados: [] };
  for (const r of registros) {
    if (r.tipo === 'investigacion') continue;
    resultado[proyectoCompletado(r, tareas, inicios[r.id]) ? 'completados' : 'activos'].push(r);
  }
  return resultado;
}
