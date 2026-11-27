// Pruebas de «Agéndalo»: node --test pruebas/
const test = require('node:test');
const assert = require('node:assert');
const K = require('../assets/calendario.js');

const f = (d, m, a) => new Date(a, m - 1, d);

test('reclamo: vence el plazo y desde cuándo quejarse', () => {
  // Envío el jue 26 nov 2026: 15 hábiles = vie 18 dic (el 8 dic es festivo)
  const e = K.eventosDelPlazo('reclamo', f(26, 11, 2026), 'Ofertas S.A.S.');
  assert.strictEqual(e.length, 2);
  assert.strictEqual(e[0].fecha.toDateString(), f(18, 12, 2026).toDateString());
  assert.match(e[0].titulo, /Vence el plazo de Ofertas S\.A\.S\. para responder tu reclamo/);
  assert.match(e[0].descripcion, /artículo 15 de la Ley 1581/);
  // Con prórroga de 8 hábiles: 21, 22, 23, 24, 28, 29, 30 y 31 dic → jue 31 dic
  assert.match(e[0].descripcion, /31\/12\/2026/);
  // Desde el día hábil siguiente: lun 21 dic
  assert.strictEqual(e[1].fecha.toDateString(), f(21, 12, 2026).toDateString());
  assert.match(e[1].titulo, /desde hoy puedes quejarte ante la SIC/);
  // Si avisaron demora: el día hábil siguiente al 31 dic es el lun 4 ene 2027 (1 ene festivo)
  assert.match(e[1].descripcion, /04\/01\/2027/);
});

test('consulta: 10 días hábiles', () => {
  const e = K.eventosDelPlazo('consulta', f(24, 11, 2026), '');
  assert.strictEqual(e[0].fecha.toDateString(), f(9, 12, 2026).toDateString());
  assert.match(e[0].titulo, /la empresa para responder tu consulta/);
});

test('cobranza no lleva fechas: la ley no fija plazo', () => {
  assert.deepStrictEqual(K.eventosDelPlazo('cobranza', f(26, 11, 2026), 'X'), []);
});

test('el .ics cumple lo básico del estándar', () => {
  const e = K.eventosDelPlazo('reclamo', f(26, 11, 2026), 'Ofertas, S.A.S.; datos');
  const r = K.ics(e, new Date(Date.UTC(2026, 10, 26, 15, 0, 0)));
  assert.strictEqual(r.eventos, 2);
  const t = r.texto;
  assert.ok(t.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(t.endsWith('END:VCALENDAR\r\n'));
  assert.match(t, /DTSTART;VALUE=DATE:20261218\r\n/);
  assert.match(t, /DTEND;VALUE=DATE:20261219\r\n/);
  assert.match(t, /DTSTAMP:20261126T150000Z/);
  // Comas y punto y coma van escapados (RFC 5545, 3.3.11); se revisa sin el doblado de líneas
  assert.ok(t.replace(/\r\n /g, '').includes('Ofertas\\, S.A.S.\\; datos'));
  // Ninguna línea pasa de 75 bytes y todas terminan en CRLF
  t.split('\r\n').forEach((l) => assert.ok(Buffer.byteLength(l, 'utf8') <= 75, l));
  assert.doesNotMatch(t.replace(/\r\n/g, ''), /\n/);
});

test('doblar no parte una letra con tilde', () => {
  const larga = 'DESCRIPTION:' + 'ñ'.repeat(60);
  const partes = K.doblar(larga).split('\r\n');
  partes.forEach((p) => assert.ok(Buffer.byteLength(p, 'utf8') <= 75));
  assert.strictEqual(partes.map((p, i) => (i ? p.slice(1) : p)).join(''), larga);
});

test('dos cartas del mismo día a empresas distintas no se pisan en el calendario', () => {
  const uids = (t) => t.replace(/\r\n /g, '').match(/^UID:.*$/gm);
  const ua = uids(K.ics(K.eventosDelPlazo('reclamo', f(26, 11, 2026), 'Claro')).texto);
  const ub = uids(K.ics(K.eventosDelPlazo('reclamo', f(26, 11, 2026), 'ETB')).texto);
  assert.strictEqual(ua.length, 2);
  ua.forEach((u) => assert.ok(!ub.includes(u), u));
  // La misma empresa da el mismo UID: volver a importar actualiza, no duplica
  assert.deepStrictEqual(uids(K.ics(K.eventosDelPlazo('reclamo', f(26, 11, 2026), 'claro')).texto), ua);
});

test('la consulta avisa cómo cuenta la ley el plazo', () => {
  const e = K.eventosDelPlazo('consulta', f(24, 11, 2026), 'X');
  assert.match(e[0].descripcion, /a partir de la fecha de recibo/);
});
