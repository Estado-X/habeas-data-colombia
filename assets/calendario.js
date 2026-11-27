/* «Agéndalo»: arma un archivo de calendario (.ics, RFC 5545) con las fechas de tu carta.
   Funciona sin cuentas: el archivo se arma en tu navegador y lo abres con tu calendario.
   Basado en el calendario de Estado-X/carro-al-dia-colombia (licencia MIT). */
(function (raiz) {
  'use strict';

  var P = (typeof module !== 'undefined' && module.exports) ? require('./plazos.js') : raiz.Plazos;
  var C = (typeof module !== 'undefined' && module.exports) ? require('./cartas.js') : raiz.Cartas;

  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(f) { return f.getFullYear() + dos(f.getMonth() + 1) + dos(f.getDate()); }
  function masUnDia(f) { return new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1); }
  function sello(t) {
    return t.getUTCFullYear() + dos(t.getUTCMonth() + 1) + dos(t.getUTCDate()) + 'T' +
      dos(t.getUTCHours()) + dos(t.getUTCMinutes()) + dos(t.getUTCSeconds()) + 'Z';
  }
  function escapar(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  /* Parte las líneas de más de 75 bytes (UTF-8), como pide el estándar. */
  function doblar(linea) {
    var out = [], actual = '', bytes = 0;
    for (var i = 0; i < linea.length; i++) {
      var c = linea[i], cod = linea.charCodeAt(i), b;
      if (cod >= 0xD800 && cod <= 0xDBFF) { c += linea[++i]; b = 4; }
      else b = cod < 0x80 ? 1 : cod < 0x800 ? 2 : 3;
      if (bytes + b > 75) { out.push(actual); actual = ' '; bytes = 1; }
      actual += c; bytes += b;
    }
    out.push(actual);
    return out.join('\r\n');
  }

  /* Hash corto (FNV-1a de 32 bits) para que el UID sea único por empresa. */
  function hashCorto(s) {
    var h = 0x811c9dc5;
    s = String(s || '');
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }

  var QUE = { consulta: 'tu consulta', reclamo: 'tu reclamo' };
  var ARTICULO = { consulta: 'artículo 14', reclamo: 'artículo 15' };

  /* Las dos fechas de una consulta o un reclamo: el día en que vence el plazo y el día
     desde el que puedes quejarte ante la SIC (Ley 1581, art. 16). La cobranza no tiene
     plazo de respuesta en la ley, así que no lleva fechas. */
  function eventosDelPlazo(tipo, envio, empresa) {
    var t = C.TIPOS[tipo];
    if (!t || !t.dias) return [];
    var nombre = (empresa || '').trim() || 'la empresa';
    var limite = P.sumarHabiles(envio, t.dias);
    var conProrroga = P.sumarHabiles(limite, t.prorroga);
    var queja = P.sumarHabiles(limite, 1);
    var quejaProrroga = P.sumarHabiles(conProrroga, 1);
    return [
      {
        fecha: limite, clave: 'vence-' + hashCorto(nombre.toLowerCase()), alarma: '-PT15H',
        titulo: 'Vence el plazo de ' + nombre + ' para responder ' + QUE[tipo],
        descripcion: 'Enviaste la carta el ' + P.corta(envio) + '. Según el ' + ARTICULO[tipo] + ' de la Ley 1581 de 2012, ' +
          nombre + ' tiene ' + t.dias + ' días hábiles para responder: hasta hoy, ' + P.corta(limite) + '.\n' +
          'Si te avisaron una demora, el plazo máximo es el ' + P.corta(conProrroga) + ' (' + t.prorroga + ' días hábiles más).\n' +
          (tipo === 'consulta' ? 'La ley cuenta los 10 días «a partir de la fecha de recibo»: la empresa podría tomar como último día el hábil anterior.\n' : '') +
          'Hoy: revisa tu correo y guarda la respuesta, si llegó.'
      },
      {
        fecha: queja, clave: 'queja-' + hashCorto(nombre.toLowerCase()), alarma: 'PT9H',
        titulo: 'Si ' + nombre + ' no respondió, desde hoy puedes quejarte ante la SIC',
        descripcion: 'Si no te respondieron o la respuesta no resuelve lo que pediste, puedes presentar una queja ante la Superintendencia de Industria y Comercio (Ley 1581 de 2012, art. 16).\n' +
          'Si te avisaron una demora, espera hasta el ' + P.corta(quejaProrroga) + '.\n' +
          'Ármala en https://estado-x.github.io/habeas-data-colombia/ con «No me respondieron» y adjunta tu carta y la prueba del envío.'
      }
    ];
  }

  function ics(eventos, ahora) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Estado X//Habeas data Colombia//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:Mi carta de hábeas data'];
    var stamp = sello(ahora || new Date());
    (eventos || []).forEach(function (e) {
      L.push('BEGIN:VEVENT', 'UID:' + ymd(e.fecha) + '-' + e.clave + '@habeas-data-colombia', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(e.fecha), 'DTEND;VALUE=DATE:' + ymd(masUnDia(e.fecha)),
        'SUMMARY:' + escapar(e.titulo), 'DESCRIPTION:' + escapar(e.descripcion), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + escapar(e.titulo), 'TRIGGER:' + (e.alarma || '-PT15H'), 'END:VALARM',
        'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return { texto: L.map(doblar).join('\r\n') + '\r\n', eventos: (eventos || []).length };
  }

  var api = { eventosDelPlazo: eventosDelPlazo, ics: ics, doblar: doblar, escapar: escapar, hashCorto: hashCorto };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Calendario = api;
})(this);
