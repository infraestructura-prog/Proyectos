/* Conteo confirmado por Cristian el 07/12/2026. Instantánea, sin sincronización automática. */
export const CORTE = '7 de diciembre de 2026';
export const FUENTE_TECNICA = 'https://docs.google.com/spreadsheets/d/1IKzi-pv-epE6pm0rqrPYDStl9IsR3pwlv5iKcX-XFi4/edit?gid=0#gid=0';
/* Caracterización: Sheet1!B4:J10. Las cantidades antiguas de esa hoja no se usan. */
export const CARACTERISTICAS = {
 'noctua-f12': { rodamiento:'SSO2 Bearing', alimentacion:'12 V / 0,30 A', conector:'4-pin PWM', rpm:'3000 RPM', flujo:'109,9 CFM', presion:'7,63 mmH₂O' },
 'corsair-rs120': { rodamiento:'Magnetic Dome', alimentacion:'12 V / 0,40 A', conector:'4-pin PWM', rpm:'420–2100 RPM', flujo:'13,3–72,8 CFM', presion:'0,2–4,15 mmH₂O' },
 'arctic-ln': { rodamiento:'Fluid Dynamic', alimentacion:'12 V / 0,11 A', conector:'4-pin PWM (PST)', rpm:'450–2000 RPM', flujo:'49 CFM', presion:'3,5 mmH₂O' },
 'bequiet-bl098': { rodamiento:'Fluid Dynamic', alimentacion:'7–12 V / 0,30 A', conector:'4-pin PWM', rpm:'Hasta 3000 RPM', flujo:'83,9 CFM', presion:'5,31 mmH₂O' },
 'arctic-co': { rodamiento:'Double Ball', alimentacion:'12 V / 0,33 A', conector:'4-pin PWM (PST)', rpm:'400–3000 RPM', flujo:'77 CFM', presion:'6,9 mmH₂O' }
};
export const VENTILADORES = [
 { id:'noctua-f12', marca:'Noctua', modelo:'NF-F12 iPPC 3000', comprados:2, stock:0, nodos:[{id:'NO-MO-V3-001',cantidad:2}] },
 { id:'corsair-rs120', marca:'Corsair', modelo:'RS120', comprados:2, stock:2, nodos:[] },
 { id:'arctic-ln', marca:'Arctic', modelo:'P12 Pro PST LN', comprados:5, stock:3, nodos:[{id:'NO-FI-V3-002',cantidad:2}] },
 { id:'bequiet-bl098', marca:'be quiet!', modelo:'Silent Wings Pro 4 · BL098', comprados:2, stock:0, nodos:[{id:'NO-AN-V3-001',cantidad:2}] },
 { id:'arctic-co', marca:'Arctic', modelo:'P12 Pro PST CO', comprados:6, stock:6, nodos:[] }
];
export const instalados = f => f.nodos.reduce((n,nodo)=>n+nodo.cantidad,0);
export const diferencia = f => f.comprados-f.stock-instalados(f);
export function totales(items=VENTILADORES){return items.reduce((t,f)=>({comprados:t.comprados+f.comprados,stock:t.stock+f.stock,instalados:t.instalados+instalados(f),diferencia:t.diferencia+diferencia(f)}),{comprados:0,stock:0,instalados:0,diferencia:0});}
