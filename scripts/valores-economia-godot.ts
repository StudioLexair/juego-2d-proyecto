// Valores de contraste derivados del código web; no modifica el juego.
import { ITEMS, EQUIP, fmtMoney } from '../src/game/core';
import { priceMod } from '../src/game/state';
import { writeFileSync } from 'node:fs';

const casos: any[] = [];
const escenarios = [
  { estabilidad: 55, mercado: 1, fama: 0, guerra: false },
  { estabilidad: 20, mercado: 1.2, fama: 20, guerra: true },
  { estabilidad: 90, mercado: 0.8, fama: 95, guerra: false },
  { estabilidad: 0, mercado: 2, fama: -20, guerra: true },
];
const afiliaciones = [[], ['comerciantes'], ['ladrones'], ['alquimistas'], ['artesanos'], ['comerciantes','ladrones','alquimistas','artesanos']];
for (const e of escenarios) for (const gremios of afiliaciones) {
 const g: any = { joined: Object.fromEntries(gremios.map(x => [x, 0])), fame: { valtheris: e.fama }, world: { kingdoms: { valtheris: { stability: e.estabilidad, atWar: e.guerra ? 'x' : null } }, market: { valtheris: e.mercado } } };
 const compra = priceMod(g, 'valtheris', true), venta = priceMod(g, 'valtheris', false);
 const objetos = Object.values(ITEMS).map(it => ({ id: it.id, precio: Math.round(it.price * compra * ((it.heal || it.mp) && gremios.includes('alquimistas') ? 0.8 : 1)), disponible: it.price <= 600 * Math.pow(2.2, 0) || it.price < 300 }));
 const equipos = ['w_blade_0','a_0','c_0'].map(id => ({ id, precio: Math.round(EQUIP[id].price * compra * (gremios.includes('artesanos') ? 0.85 : 1)) }));
 casos.push({ ...e, gremios, compra, venta, objetos, equipos, valorMateriales: 1234, precioVenta: Math.round(1234 * venta * 0.6) });
}
const dinero = [0, 1, 99, 100, 750, 9999, 10000, 10101, 1000000, 1234567, -10].map(n => ({ n, texto: fmtMoney(n) }));
writeFileSync('godot/pruebas/referencias_economia.json', JSON.stringify({casos, dinero},null,2)+'\n');
console.log(`Generados ${casos.length} escenarios de economía desde código web.`);
