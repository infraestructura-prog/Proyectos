/* Las propuestas integradas apuntan al proyecto real, conservando sus referencias anteriores. */
import {REGISTROS} from './datos.js';
export function resolverPropuesta(id){return REGISTROS[id]||Object.values(REGISTROS).find(r=>(r.propuestasFusionadas||[]).includes(id))||null;}
export function propuestasPendientes(lista){return lista.filter(([id])=>!resolverPropuesta(id));}
