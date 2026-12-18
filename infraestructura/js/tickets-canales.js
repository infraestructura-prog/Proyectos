// Read-through view: the project tasks remain the only source of work data.
const K='ccs-infraestructura-v2:tareas';
export const ESTADOS={todo:'Pendiente',doing:'En progreso',blocked:'En espera',testing:'Pendiente de validación',completed:'Completado'};
export function ticketsCanales(){
 let tareas;try{tareas=JSON.parse(localStorage.getItem(K)||'[]')}catch{return []}
 return tareas.filter(t=>t.proyecto==='pi-canales').map(t=>({...t,ambito:'infraestructura',elemento:'techo',espacio:'Taller',proyectoId:t.proyecto,estadoOriginal:t.estado,estado:ESTADOS[t.estado]||t.estado,atiende:t.responsable,fechaReporte:t.historial?.[0]?.fecha?.slice(0,10)||'',fechaPrevista:t.fecha,fechaCierre:t.cierre?.fecha||'',esTareaProyecto:true,fuente:t}));
}
