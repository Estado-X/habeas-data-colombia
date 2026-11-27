/* «¿A qué correo la mando?»: lee el directorio abierto (datos/empresas.csv) y propone el
   canal de datos personales de la empresa que escribes. Cada fila trae la fuente (la
   política de tratamiento de la propia empresa) y la fecha en que se revisó. */
(function (raiz) {
  'use strict';

  var COLUMNAS = ['empresa', 'buscar', 'nit', 'sector', 'canal', 'tipo_canal', 'fuente', 'revisado', 'nota'];

  /* CSV con comillas dobles (RFC 4180), sin dependencias. */
  function filasCSV(texto) {
    var filas = [], fila = [], campo = '', dentro = false;
    texto = String(texto || '').replace(/^\uFEFF/, '');
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (dentro) {
        if (c === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else dentro = false; }
        else campo += c;
      } else if (c === '"') dentro = true;
      else if (c === ',') { fila.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && texto[i + 1] === '\n') i++;
        fila.push(campo); campo = '';
        if (fila.length > 1 || fila[0] !== '') filas.push(fila);
        fila = [];
      } else campo += c;
    }
    if (campo !== '' || fila.length) { fila.push(campo); filas.push(fila); }
    return filas;
  }

  function parsear(texto) {
    var filas = filasCSV(texto);
    if (!filas.length) return [];
    var cab = filas[0].map(function (s) { return s.trim(); });
    return filas.slice(1).map(function (f) {
      var o = {};
      cab.forEach(function (k, i) { o[k] = (f[i] || '').trim(); });
      return o;
    });
  }

  function normal(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function alias(fila) {
    return (fila.buscar || fila.empresa || '').split('|').map(normal).filter(Boolean);
  }

  /* Devuelve la fila cuyo alias aparece como palabra completa en lo escrito, o que empieza
     con lo escrito (desde 3 letras). Gana el alias más largo. */
  function buscar(lista, escrito) {
    var t = normal(escrito);
    if (t.length < 3) return null;
    var mejor = null, largo = 0;
    (lista || []).forEach(function (fila) {
      alias(fila).forEach(function (a) {
        var ok = (' ' + t + ' ').indexOf(' ' + a + ' ') >= 0 || a.indexOf(t) === 0;
        if (ok && a.length > largo) { mejor = fila; largo = a.length; }
      });
    });
    return mejor;
  }

  var api = { COLUMNAS: COLUMNAS, parsear: parsear, buscar: buscar, normal: normal };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Directorio = api;
})(this);
