/* «No me respondieron»: arma el texto de la queja ante la Superintendencia de Industria y
   Comercio (SIC) o la Superintendencia Financiera (SFC), con la lista de anexos.
   Fuentes (revisadas el 26 nov 2026):
   - Ley 1581 de 2012, arts. 14, 15 y 16 (plazos y requisito de procedibilidad: la queja
     ante la SIC va después de agotar la consulta o el reclamo ante la empresa).
   - Decreto 1074 de 2015, art. 2.2.2.25.2.6 (si no suprimen los datos, la SIC puede ordenarlo).
   - Ley 2300 de 2023, art. 9 (la SFC y la SIC sancionan, según sus competencias).
   - SIC: preguntas frecuentes de la Delegatura para la Protección de Datos Personales (2022)
     y su sede electrónica (formulario de PQRSF). SFC: página «Quejas contra entidades vigiladas».
   Es una guía para ejercer tus derechos, no asesoría legal. */
(function (raiz) {
  'use strict';

  var P = (typeof module !== 'undefined' && module.exports) ? require('./plazos.js') : raiz.Plazos;
  var C = (typeof module !== 'undefined' && module.exports) ? require('./cartas.js') : raiz.Cartas;

  function v(x, alterno) { x = (x || '').trim(); return x || alterno; }
  function lista(items) { return items.filter(Boolean).map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n'); }

  /* La carta que mandaste: qué pediste, con qué plazo y qué norma. */
  var CARTAS = {
    consulta: { plazo: 'consulta', ley: '1581', pedi: 'una consulta para saber qué datos personales míos tienen, para qué los usan y de dónde los obtuvieron',
      pido: 'Que se le ordene responder mi consulta y entregarme la información que pedí (artículos 8 y 14 de la Ley 1581 de 2012).' },
    borrar: { plazo: 'reclamo', ley: '1581', pedi: 'un reclamo para que supriman mis datos personales y revoquen la autorización para tratarlos',
      pido: 'Que se le ordene la supresión de mis datos y la revocatoria de la autorización, como lo prevé el artículo 2.2.2.25.2.6 del Decreto 1074 de 2015.' },
    nopublicidad: { plazo: 'reclamo', ley: '1581', pedi: 'un reclamo para revocar la autorización de usar mis datos con fines comerciales o publicitarios',
      pido: 'Que se le ordene la revocatoria de la autorización para usar mis datos con fines comerciales o publicitarios, como lo prevé el artículo 2.2.2.25.2.6 del Decreto 1074 de 2015.' },
    corregir: { plazo: 'reclamo', ley: '1581', pedi: 'un reclamo para que corrijan o actualicen mis datos personales',
      pido: 'Que se le ordene corregir o actualizar mis datos como lo pedí (artículos 8 y 15 de la Ley 1581 de 2012).' },
    llamadas: { plazo: 'reclamo', ley: '2300+1581', pedi: 'una solicitud para dejar de recibir llamadas y mensajes comerciales, con la revocatoria de la autorización para usar mis datos con esos fines',
      pido: 'Que se le ordene dejar de contactarme con fines comerciales o publicitarios y respetar la revocatoria de mi autorización (artículo 5 de la Ley 2300 de 2023 y artículo 15 de la Ley 1581 de 2012).' },
    cobranza: { plazo: null, ley: '2300', pedi: 'un reclamo para que su gestión de cobranza se ajuste a la Ley 2300 de 2023 y solo me contacten por los canales que autoricé',
      pido: 'Que se le ordene contactarme solo por los canales que autoricé y dentro de los horarios y la frecuencia de la Ley 2300 de 2023 (artículos 2, 3 y 4).' }
  };

  var DESTINOS = {
    sic: { nombre: 'Superintendencia de Industria y Comercio', area: 'Delegatura para la Protección de Datos Personales', corto: 'la SIC' },
    sfc: { nombre: 'Superintendencia Financiera de Colombia', area: 'Delegatura para Consumidor Financiero', corto: 'la Superintendencia Financiera' }
  };

  /* A dónde va: hábeas data (Ley 1581) ante la SIC. Cobranza (Ley 2300): ante la SFC si
     quien cobra es una entidad vigilada por ella; si no, ante la SIC (Ley 2300, art. 9). */
  function destino(carta, vigilada) {
    return carta === 'cobranza' && vigilada ? 'sfc' : 'sic';
  }

  /* Desde cuándo se puede radicar la queja (Ley 1581, art. 16). */
  function fechas(q) {
    var c = CARTAS[q.carta] || CARTAS.consulta;
    if (!c.plazo || !q.fechaEnvio) return { limite: null, desde: null };
    var t = C.TIPOS[c.plazo];
    var limite = P.sumarHabiles(q.fechaEnvio, t.dias);
    var conProrroga = P.sumarHabiles(limite, t.prorroga);
    var finPlazo = q.avisaronDemora ? conProrroga : limite;
    var r = { limite: limite, conProrroga: conProrroga, dias: t.dias, prorroga: t.prorroga, articulo: c.plazo === 'consulta' ? 14 : 15 };
    // Si ya respondieron (mal o incompleto), el trámite ante la empresa está agotado.
    r.desde = q.paso === 'malrespuesta' ? null : P.sumarHabiles(finPlazo, 1);
    return r;
  }

  function dia(f) { return f ? f.getFullYear() * 10000 + (f.getMonth() + 1) * 100 + f.getDate() : 0; }

  function generar(q, d, ciudadFecha, hoy) {
    q = q || {}; d = d || {};
    var c = CARTAS[q.carta] || CARTAS.consulta;
    var dest = destino(q.carta, q.vigilada);
    var D = DESTINOS[dest];
    var f = fechas(q);
    hoy = hoy || new Date();
    var listo = !f.desde || dia(hoy) >= dia(f.desde);
    var empresa = v(d.empresa, '[Nombre de la empresa]');
    var envio = q.fechaEnvio ? P.larga(q.fechaEnvio) : '[fecha en que enviaste la carta]';
    var nombre = v(d.nombre, '[tu nombre completo]');

    var norma = c.ley === '1581' ? 'Ley 1581 de 2012' : c.ley === '2300' ? 'Ley 2300 de 2023' : 'Ley 2300 de 2023 y Ley 1581 de 2012';
    var motivo = q.paso === 'malrespuesta' ? 'respuesta que no resuelve lo que pedí' : q.paso === 'siguen' ? 'contactos que siguen después de mi solicitud' : 'falta de respuesta';
    var asunto = 'Queja contra ' + empresa + ' por ' + motivo + ' (' + norma + ')';

    var hechos = [];
    hechos.push('El ' + envio + ' le envié a ' + empresa + ' ' + c.pedi + (d.correoEmpresa ? ', al correo ' + d.correoEmpresa.trim() : '') + '. Adjunto copia de la carta y la prueba del envío.');
    if (c.plazo) {
      if (f.limite) hechos.push('Según el artículo ' + f.articulo + ' de la Ley 1581 de 2012, tenían ' + f.dias + ' días hábiles para responder, es decir, hasta el ' + P.larga(f.limite) +
        (q.avisaronDemora ? '. Me avisaron una demora, y la prórroga máxima de ' + f.prorroga + ' días hábiles venció el ' + P.larga(f.conProrroga) : '') + '.');
      // Sin fecha de envío, este hecho se omite.
    } else {
      hechos.push('Desde que recibieron mi carta, solo podían contactarme por los canales que autoricé, una vez al día como máximo y en los horarios de la ley, sin contactar a mis referencias (artículos 2, 3 y 4 de la Ley 2300 de 2023).');
    }
    if (q.paso === 'malrespuesta') {
      hechos.push((q.fechaRespuesta ? 'El ' + P.larga(q.fechaRespuesta) + ' ' : '') + empresa + ' respondió, pero la respuesta no resuelve lo que pedí' + (q.detalle ? ': ' + q.detalle.trim() : '.'));
    } else if (q.paso === 'siguen') {
      hechos.push('Después de recibir mi carta, ' + empresa + ' sigue contactándome' + (q.detalle ? ': ' + q.detalle.trim() : '. [Cuenta cuándo, por qué canal y desde qué número o correo]'));
    } else {
      hechos.push('A la fecha de esta queja no he recibido respuesta' + (q.detalle ? '. ' + q.detalle.trim() : '.'));
    }
    if (c.ley !== '2300') hechos.push('Con lo anterior agoté el trámite ante la empresa, como lo exige el artículo 16 de la Ley 1581 de 2012.');
    else hechos.push('Antes de esta queja presenté mi reclamo directamente ante la empresa.');

    var peticiones = [
      'Que ' + D.corto + ' revise el caso y, si encuentra que ' + empresa + ' incumplió la ' + (c.ley === '2300' ? 'Ley 2300 de 2023' : c.ley === '1581' ? 'Ley 1581 de 2012' : 'Ley 2300 de 2023 o la Ley 1581 de 2012') + ', adopte las medidas que correspondan.',
      c.pido,
      'Que se me informe el trámite que se le dé a esta queja.'
    ];

    var anexos = [
      'Copia de la carta que envié el ' + envio + '.',
      'Prueba del envío: el correo enviado, el número de radicado o la copia con sello de recibido.',
      q.paso === 'malrespuesta' ? 'La respuesta de ' + empresa + (q.fechaRespuesta ? ' del ' + P.larga(q.fechaRespuesta) : '') + '.' : '',
      q.paso === 'siguen' ? 'Pruebas de que siguen contactándome: capturas de pantalla o el registro de llamadas y mensajes, con fecha y hora.' : '',
      d.anexoCedula ? 'Copia de mi documento de identidad.' : ''
    ].filter(Boolean);

    var respuesta = [d.correo, d.direccion].map(function (x) { return (x || '').trim(); }).filter(Boolean).join(' y en ') || '[tu correo o dirección]';
    var texto = [
      ciudadFecha, '',
      'Señores', D.nombre, D.area, '',
      'Asunto: ' + asunto, '', '',
      'Yo, ' + nombre + ', identificado(a) con ' + v(d.tipoDoc, 'cédula de ciudadanía') + ' n.º ' + v(d.documento, '[número]') +
        ', presento queja contra ' + empresa + (d.nit ? ', NIT ' + d.nit.trim() : '') + ', por los siguientes hechos:', '',
      'Hechos:', lista(hechos), '',
      'Peticiones:', lista(peticiones), '',
      'Anexos:', lista(anexos), '',
      'Recibo notificaciones en: ' + respuesta + '.', '',
      'Atentamente,', '', '',
      nombre, v(d.tipoDoc, 'Cédula de ciudadanía') + ' n.º ' + v(d.documento, '[número]')
    ];
    if (d.telefonoContacto) texto.push(d.telefonoContacto.trim());

    return { asunto: asunto, destino: dest, entidad: D, texto: texto.join('\n'), anexos: anexos, limite: f.limite, desde: f.desde, listo: listo };
  }

  var api = { CARTAS: CARTAS, DESTINOS: DESTINOS, destino: destino, fechas: fechas, generar: generar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Queja = api;
})(this);
