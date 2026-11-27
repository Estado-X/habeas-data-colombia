// Pruebas de «No me respondieron»: node --test pruebas/
const test = require('node:test');
const assert = require('node:assert');
const Q = require('../assets/queja.js');

const f = (d, m, a) => new Date(a, m - 1, d);
const d = { nombre: 'Ana María Gómez', tipoDoc: 'cédula de ciudadanía', documento: '52123456', correo: 'ana@ejemplo.co', empresa: 'Ofertas S.A.S.', correoEmpresa: 'datos@ofertas.co' };

test('reclamo sin respuesta: va a la SIC desde el día hábil siguiente al plazo', () => {
  const r = Q.generar({ carta: 'borrar', fechaEnvio: f(26, 11, 2026), paso: 'noresponden' }, d, 'Bogotá, 22 de diciembre de 2026', f(22, 12, 2026));
  assert.strictEqual(r.destino, 'sic');
  assert.strictEqual(r.desde.toDateString(), f(21, 12, 2026).toDateString());
  assert.strictEqual(r.listo, true);
  assert.match(r.texto, /Superintendencia de Industria y Comercio\nDelegatura para la Protección de Datos Personales/);
  assert.match(r.texto, /hasta el 18 de diciembre de 2026/);
  assert.match(r.texto, /artículo 16 de la Ley 1581 de 2012/);
  assert.match(r.texto, /2\.2\.2\.25\.2\.6 del Decreto 1074 de 2015/);
  assert.match(r.texto, /no he recibido respuesta/);
  assert.match(r.texto, /Copia de la carta que envié el 26 de noviembre de 2026/);
});

test('antes de que venza el plazo, avisa que todavía no se puede', () => {
  const r = Q.generar({ carta: 'borrar', fechaEnvio: f(26, 11, 2026), paso: 'noresponden' }, d, 'x', f(18, 12, 2026));
  assert.strictEqual(r.listo, false);
});

test('si avisaron una demora, espera la prórroga', () => {
  const r = Q.generar({ carta: 'borrar', fechaEnvio: f(26, 11, 2026), paso: 'noresponden', avisaronDemora: true }, d, 'x', f(28, 12, 2026));
  // prórroga hasta el jue 31 dic; desde el lun 4 ene 2027
  assert.strictEqual(r.desde.toDateString(), f(4, 1, 2027).toDateString());
  assert.strictEqual(r.listo, false);
  assert.match(r.texto, /venció el 31 de diciembre de 2026/);
});

test('consulta: 10 días hábiles y art. 14', () => {
  const r = Q.generar({ carta: 'consulta', fechaEnvio: f(24, 11, 2026), paso: 'noresponden' }, d, 'x', f(10, 12, 2026));
  assert.match(r.texto, /artículo 14 de la Ley 1581 de 2012, tenían 10 días hábiles/);
  assert.strictEqual(r.desde.toDateString(), f(10, 12, 2026).toDateString());
  assert.strictEqual(r.listo, true);
});

test('respuesta mala: se puede quejar ya y anexa la respuesta', () => {
  const r = Q.generar({ carta: 'corregir', fechaEnvio: f(2, 11, 2026), paso: 'malrespuesta', fechaRespuesta: f(10, 11, 2026), detalle: 'dicen que no pueden corregir la dirección' }, d, 'x', f(11, 11, 2026));
  assert.strictEqual(r.desde, null);
  assert.strictEqual(r.listo, true);
  assert.match(r.texto, /El 10 de noviembre de 2026 Ofertas S\.A\.S\. respondió, pero la respuesta no resuelve lo que pedí: dicen que no pueden corregir la dirección/);
  assert.ok(r.anexos.some((a) => /La respuesta de Ofertas/.test(a)));
});

test('cobranza de un banco: va a la Superintendencia Financiera', () => {
  const r = Q.generar({ carta: 'cobranza', fechaEnvio: f(2, 11, 2026), paso: 'siguen', vigilada: true }, d, 'x', f(3, 11, 2026));
  assert.strictEqual(r.destino, 'sfc');
  assert.match(r.texto, /Superintendencia Financiera de Colombia\nDelegatura para Consumidor Financiero/);
  assert.match(r.texto, /Ley 2300 de 2023/);
  assert.doesNotMatch(r.texto, /artículo 16 de la Ley 1581/);
  assert.strictEqual(r.listo, true);
  assert.ok(r.anexos.some((a) => /capturas/.test(a)));
});

test('cobranza de una empresa no vigilada: va a la SIC', () => {
  const r = Q.generar({ carta: 'cobranza', fechaEnvio: f(2, 11, 2026), paso: 'siguen', vigilada: false }, d, 'x');
  assert.strictEqual(r.destino, 'sic');
});

test('sin datos, deja corchetes en lugar de inventar', () => {
  const r = Q.generar({ carta: 'llamadas', paso: 'siguen' }, {}, 'x');
  assert.match(r.texto, /\[tu nombre completo\]/);
  assert.match(r.texto, /\[Nombre de la empresa\]/);
  assert.match(r.texto, /\[fecha en que enviaste la carta\]/);
  assert.match(r.texto, /\[Cuenta cuándo/);
});

test('respuesta mala sin fecha de envío: no mete el párrafo de cobranza', () => {
  const r = Q.generar({ carta: 'borrar', paso: 'malrespuesta', detalle: 'no borraron nada' }, d, 'x');
  assert.doesNotMatch(r.texto, /Ley 2300/);
  assert.doesNotMatch(r.texto, /días hábiles para responder/);
  assert.match(r.texto, /respondió, pero la respuesta no resuelve lo que pedí: no borraron nada/);
  assert.match(r.texto, /artículo 16 de la Ley 1581/);
});

test('consulta: no se puede radicar el mismo día en que vence el plazo', () => {
  // Envío mar 24 nov 2026: vence el mié 9 dic; desde el jue 10 dic
  const q = { carta: 'consulta', fechaEnvio: f(24, 11, 2026), paso: 'noresponden' };
  assert.strictEqual(Q.generar(q, d, 'x', f(9, 12, 2026)).listo, false);
  assert.strictEqual(Q.generar(q, d, 'x', f(10, 12, 2026)).listo, true);
});
