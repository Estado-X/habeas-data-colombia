// Pruebas del directorio abierto: node --test pruebas/
// También revisan cada fila de datos/empresas.csv, para que una contribución mal hecha no pase.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../assets/directorio.js');

const csv = fs.readFileSync(path.join(__dirname, '..', 'datos', 'empresas.csv'), 'utf8');
const lista = D.parsear(csv);

test('el CSV trae las columnas acordadas', () => {
  const cab = csv.split(/\r?\n/)[0].split(',');
  assert.deepStrictEqual(cab, D.COLUMNAS);
  assert.ok(lista.length >= 10);
});

test('cada fila tiene canal, fuente oficial y fecha de revisión', () => {
  const vistos = new Set();
  lista.forEach((f) => {
    assert.ok(f.empresa, 'falta el nombre');
    assert.ok(!vistos.has(f.empresa), 'empresa repetida: ' + f.empresa);
    vistos.add(f.empresa);
    assert.ok(['correo', 'formulario'].includes(f.tipo_canal), f.empresa + ': tipo_canal');
    if (f.tipo_canal === 'correo') assert.match(f.canal, /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i, f.empresa + ': correo');
    else assert.match(f.canal, /^https:\/\//, f.empresa + ': formulario');
    assert.match(f.fuente, /^https:\/\//, f.empresa + ': fuente');
    assert.match(f.revisado, /^\d{4}-\d{2}-\d{2}$/, f.empresa + ': fecha de revisión');
    assert.ok(['telecomunicaciones', 'banco', 'cobranza', 'aseguradora', 'otro'].includes(f.sector), f.empresa + ': sector');
  });
});

test('si el correo y la fuente son de dominios distintos, la nota lo explica', () => {
  const base = (h) => h.toLowerCase().split('.').filter((p) => !['www', 'com', 'co', 'net', 'org', 'descubre', 'banco'].includes(p)).pop();
  lista.forEach((f) => {
    if (f.tipo_canal !== 'correo') return;
    const host = new URL(f.fuente).hostname;
    if (base(host) !== base(f.canal.split('@')[1])) assert.ok(f.nota, f.empresa + ': correo y fuente de dominios distintos sin nota');
  });
});

test('propone el correo al escribir la empresa', () => {
  assert.match(D.buscar(lista, 'Claro').canal, /@claro\.com\.co$/);
  assert.match(D.buscar(lista, 'COMCEL S.A.').canal, /@claro\.com\.co$/);
  assert.match(D.buscar(lista, 'banco de bogotá').canal, /@bancodebogota\.com\.co$/);
  assert.match(D.buscar(lista, 'Itaú').canal, /@itau\.co$/);
  assert.match(D.buscar(lista, 'Seguros Sura').canal, /@suramericana\.com\.co$/);
  assert.strictEqual(D.buscar(lista, 'cl'), null);
  assert.strictEqual(D.buscar(lista, 'Ofertas S.A.S.'), null);
  // «Claro» no sale por una palabra que solo la contiene
  assert.strictEqual(D.buscar(lista, 'Aclarol'), null);
});

test('el lector de CSV respeta comillas y comas dentro del campo', () => {
  const r = D.parsear('a,b\n"uno, dos","tres ""cuatro"""\n');
  assert.deepStrictEqual(r, [{ a: 'uno, dos', b: 'tres "cuatro"' }]);
});
