/* Interfaz: arma la carta (o la queja) a la vista, calcula el plazo, propone el correo de la
   empresa y deja copiar, abrir en el correo, agendar o imprimir.
   No guarda nada: al cerrar la página, se borra. */
(function () {
  'use strict';

  var C = window.Cartas, P = window.Plazos, K = window.Calendario, Q = window.Queja, D = window.Directorio;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  function valor(name) { var r = document.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  function texto(id) { var n = document.getElementById(id); return n ? n.value : ''; }
  function marcado(id) { var n = document.getElementById(id); return !!(n && n.checked); }

  function leerFecha(id, siVacia) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto(id));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : siVacia;
  }
  function hoy() { var h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate()); }
  function iso(f) { var dd = function (n) { return (n < 10 ? '0' : '') + n; }; return f.getFullYear() + '-' + dd(f.getMonth() + 1) + '-' + dd(f.getDate()); }

  function datos() {
    return {
      nombre: texto('nombre'), tipoDoc: texto('tipoDoc'), documento: texto('documento'),
      correo: texto('correo'), direccion: texto('direccion'), telefonoContacto: texto('telefonoContacto'),
      empresa: texto('empresa'), nit: texto('nit'), correoEmpresa: texto('correoEmpresa'),
      hechos: texto('hechos'), pruebaAutorizacion: marcado('pruebaAutorizacion'), anexoCedula: marcado('anexoCedula'),
      alcance: valor('alcance'), correccion: texto('correccion'),
      motivo: valor('motivo'), telefonos: texto('telefonos'), correosAfectados: texto('correosAfectados'), rne: marcado('rne'),
      canalesCobranza: $$('input[name="canal"]:checked').map(function (c) { return c.value; }),
      fueraHorario: marcado('fueraHorario'), referencias: marcado('referencias'), visitas: marcado('visitas')
    };
  }

  var actual = null, eventos = [];

  function mostrarOcultar() {
    var tipo = valor('tipo');
    $$('[data-para]').forEach(function (n) { n.hidden = n.getAttribute('data-para') !== tipo; });
    $$('[data-no-queja]').forEach(function (n) { n.hidden = tipo === 'queja'; });
    var alcance = valor('alcance');
    $$('[data-para-alcance]').forEach(function (n) { n.hidden = n.getAttribute('data-para-alcance') !== alcance; });
    var motivo = valor('motivo');
    $$('[data-para-motivo]').forEach(function (n) { n.hidden = n.getAttribute('data-para-motivo') !== motivo; });
    // En la queja: «siguen llamando» solo para las cartas de llamadas y cobranza
    var carta = texto('cartaEnviada');
    var llamadas = carta === 'llamadas' || carta === 'cobranza';
    $$('[data-solo-llamadas]').forEach(function (n) {
      n.hidden = !llamadas;
      if (!llamadas && n.querySelector('input').checked) { $('input[name="paso"][value="noresponden"]').checked = true; }
    });
    var paso = valor('paso');
    $$('[data-para-paso]').forEach(function (n) { n.hidden = n.getAttribute('data-para-paso') !== paso; });
    $$('[data-solo-cobranza]').forEach(function (n) { n.hidden = carta !== 'cobranza'; });
    // Teclado numérico solo para la cédula de ciudadanía
    var doc = $('#documento');
    if (texto('tipoDoc') === 'cédula de ciudadanía') doc.setAttribute('inputmode', 'numeric'); else doc.removeAttribute('inputmode');
    $$('[data-solo-noresponden]').forEach(function (n) { n.hidden = paso !== 'noresponden' || carta === 'cobranza'; });
    $('#l-fecha').textContent = tipo === 'queja' ? 'Fecha de la queja' : 'Fecha en que la envías';
    $$('.opcion').forEach(function (o) { o.classList.toggle('activa', o.querySelector('input').checked); });
    $$('.chip').forEach(function (o) { o.classList.toggle('activa', o.querySelector('input').checked); });
  }

  function linea(items) {
    var ol = $('#linea');
    ol.textContent = '';
    ol.hidden = !items.length;
    items.forEach(function (it) {
      var li = document.createElement('li');
      var b = document.createElement('strong'); b.textContent = it[0];
      var s = document.createElement('span'); s.textContent = it[1];
      li.appendChild(b); li.appendChild(s);
      ol.appendChild(li);
    });
  }

  /* La carta a la vista: lo que falta queda marcado entre corchetes. */
  function pintarCarta(t) {
    var pre = $('#carta');
    pre.textContent = '';
    var re = /\[[^\]\n]+\]/g, ultimo = 0, m;
    while ((m = re.exec(t))) {
      pre.appendChild(document.createTextNode(t.slice(ultimo, m.index)));
      var mk = document.createElement('mark'); mk.textContent = m[0];
      pre.appendChild(mk);
      ultimo = m.index + m[0].length;
    }
    pre.appendChild(document.createTextNode(t.slice(ultimo)));
  }

  function avance(d, queja) {
    var faltan = [];
    if (!d.nombre.trim()) faltan.push('tu nombre');
    if (!d.documento.trim()) faltan.push('tu documento');
    if (!texto('ciudad').trim()) faltan.push('la ciudad');
    if (!d.correo.trim() && !d.direccion.trim()) faltan.push('tu correo o dirección');
    if (!d.empresa.trim()) faltan.push('la empresa');
    if (queja && !texto('fechaEnvio')) faltan.push('el día en que enviaste la carta');
    if (!queja && !d.correoEmpresa.trim()) faltan.push('el correo de la empresa');
    var que = queja ? 'Tu queja' : 'Tu carta';
    $('#avance').textContent = faltan.length
      ? que + ' se arma sola mientras escribes. Faltan ' + faltan.length + ': ' + faltan.join(', ') + '.'
      : que + ' está completa. Revísala antes de enviarla.';
    $('#avance').classList.toggle('avance--lista', !faltan.length);
  }

  function plazo(titulo, fecha, norma, prorroga) {
    $('#plazo-titulo').textContent = titulo;
    $('#plazo-fecha').textContent = fecha;
    $('#plazo-norma').textContent = norma;
    $('#plazo-prorroga').textContent = prorroga;
    $('#barra-etq').textContent = titulo;
    $('#barra-fecha').textContent = fecha;
  }

  function cortaConDia(f) { return P.conDia(f).replace(/ de \d{4}$/, ''); }

  function actualizar() {
    mostrarOcultar();
    var d = datos();
    var tipo = valor('tipo');
    var ciudad = texto('ciudad').trim() || '[Ciudad]';
    var fechaCarta = leerFecha('fecha', hoy());
    var ciudadFecha = ciudad + ', ' + P.larga(fechaCarta);
    if (tipo === 'queja') return actualizarQueja(d, ciudadFecha);

    $('#t-carta-txt').textContent = 'Tu carta';
    $('#barra-ver').textContent = 'Ver mi carta';
    $('#copiar').textContent = 'Copiar la carta';
    $('#correo-btn').hidden = false;
    $('#donde').hidden = true;
    $('#nota-carta').hidden = false;
    $('#carta').setAttribute('aria-label', 'Tu carta');

    actual = C.generar(tipo, d, ciudadFecha);
    pintarCarta(actual.texto);
    avance(d, false);

    var t = C.TIPOS[actual.tipo];
    var envio = fechaCarta;
    if (actual.tipo === 'cobranza') {
      plazo('Desde que reciben tu carta', 'rigen tus canales', 'Ley 2300 de 2023, arts. 2 y 3.', 'La ley no fija un plazo de respuesta: desde que la reciben, solo pueden contactarte por los canales que autorizaste, en los horarios de la ley.');
      linea([
        ['Envías la carta', P.corta(envio)],
        ['Desde ese día', 'solo los canales que autorizaste, una vez al día como máximo y sin llamar a tus referencias'],
        ['Si siguen', 'queja ante la Superintendencia Financiera (bancos y entidades vigiladas) o ante la SIC (las demás empresas), con tu carta y la prueba del envío']
      ]);
      eventos = [];
    } else {
      var limite = P.sumarHabiles(envio, t.dias);
      var conProrroga = P.sumarHabiles(limite, t.prorroga);
      plazo('Deben responderte a más tardar el', P.conDia(limite), t.dias + ' días hábiles · ' + t.norma + '.', 'Si avisan una demora, máximo ' + P.corta(conProrroga) + ' (' + t.prorroga + ' días hábiles más).' +
        (actual.tipo === 'consulta' ? ' La ley cuenta los 10 días «a partir de la fecha de recibo»: la empresa podría tomar un día menos.' : ''));
      $('#barra-fecha').textContent = cortaConDia(limite);
      var pasos = [['Envías la carta', P.corta(envio)]];
      if (actual.tipo === 'reclamo') pasos.push(['Deben marcar «reclamo en trámite»', 'a más tardar ' + P.corta(P.sumarHabiles(envio, 2))]);
      pasos.push(['Deben responder', 'a más tardar ' + P.corta(limite)]);
      pasos.push(['Si no responden', 'desde el ' + P.corta(P.sumarHabiles(limite, 1)) + ' puedes quejarte ante la SIC (desde el ' + P.corta(P.sumarHabiles(conProrroga, 1)) + ' si te avisaron una demora)']);
      linea(pasos);
      eventos = K.eventosDelPlazo(actual.tipo, envio, d.empresa);
    }
    var ag = $('#agendar');
    ag.hidden = false;
    ag.disabled = !eventos.length;
    $('#nota-agendar').textContent = eventos.length
      ? '«Agéndalo» descarga un archivo de calendario con dos recordatorios: el ' + P.corta(eventos[0].fecha) + ', cuando vence el plazo, y el ' + P.corta(eventos[1].fecha) + ', desde cuando puedes quejarte. Ábrelo con tu calendario; no necesitas cuenta.'
      : 'En la cobranza la ley no fija un plazo de respuesta, así que no hay fechas para agendar.';
    ponerCorreo(d);
  }

  function actualizarQueja(d, ciudadFecha) {
    var q = {
      carta: texto('cartaEnviada'), fechaEnvio: leerFecha('fechaEnvio', null), paso: valor('paso'),
      fechaRespuesta: leerFecha('fechaRespuesta', null), detalle: texto('detalle'),
      avisaronDemora: marcado('avisaronDemora') && valor('paso') === 'noresponden', vigilada: marcado('vigilada') && texto('cartaEnviada') === 'cobranza'
    };
    actual = Q.generar(q, d, ciudadFecha, hoy());
    $('#t-carta-txt').textContent = 'Tu queja';
    $('#barra-ver').textContent = 'Ver mi queja';
    $('#copiar').textContent = 'Copiar la queja';
    $('#correo-btn').hidden = true;
    $('#agendar').hidden = true;
    $('#nota-agendar').textContent = '';
    $('#nota-carta').hidden = true;
    $('#carta').setAttribute('aria-label', 'Tu queja');
    pintarCarta(actual.texto);
    avance(d, true);

    var ent = actual.entidad;
    if (!q.fechaEnvio && q.paso !== 'malrespuesta' && q.carta !== 'cobranza') {
      plazo('Escribe el día en que enviaste la carta', '', 'Con esa fecha calculamos desde cuándo puedes radicar la queja.', '');
    } else if (actual.listo) {
      plazo('Ya puedes radicarla ante', ent.corto === 'la SIC' ? 'la SIC' : 'la Superintendencia Financiera', ent.nombre + '.', q.paso === 'malrespuesta' ? 'La empresa ya respondió: el trámite ante ella está agotado (Ley 1581, art. 16).' : '');
    } else {
      plazo('Todavía no: puedes radicarla desde el', P.conDia(actual.desde), 'La empresa tiene plazo hasta el ' + P.corta(q.avisaronDemora ? Q.fechas(q).conProrroga : actual.limite) + '.', 'La queja va después de agotar el trámite ante la empresa (Ley 1581, art. 16).');
      $('#barra-fecha').textContent = cortaConDia(actual.desde);
    }
    donde(actual.destino);
    linea([]);
  }

  /* Dónde se radica (revisado el 26 nov 2026 en las páginas de cada Superintendencia). */
  function donde(dest) {
    var n = $('#donde');
    n.hidden = false;
    n.textContent = '';
    var h = document.createElement('h3'); h.textContent = 'Dónde la radicas';
    var ul = document.createElement('ul'); ul.className = 'reglas';
    function item(partes) {
      var li = document.createElement('li');
      partes.forEach(function (p) {
        if (typeof p === 'string') li.appendChild(document.createTextNode(p));
        else { var a = document.createElement('a'); a.href = p[1]; a.textContent = p[0]; a.target = '_blank'; a.rel = 'noopener'; li.appendChild(a); }
      });
      ul.appendChild(li);
    }
    if (dest === 'sfc') {
      item(['En la página de la Superintendencia Financiera: ', ['Reportar una inconformidad con una entidad del sistema financiero', 'https://www.superfinanciera.gov.co/publicaciones/10110761/atencion-y-servicios-a-la-ciudadaniaatencion-al-ciudadanoformulario-solicitudes-y-pqrsf-10110761/'], '. Pega el texto y adjunta los anexos.']);
      item(['También puedes acudir al Defensor del Consumidor Financiero de la entidad. Orientación: 601 307 8042 en Bogotá o 01 8000 120 100.']);
    } else {
      item(['En el ', ['formulario de PQRSF de la SIC', 'https://servicioslinea.sic.gov.co/servilinea/pqrsf/'], ': escoge la categoría de queja, pega el texto y adjunta los anexos. Guarda el número de radicado.']);
      item(['En persona: Calle 24 n.º 7-43, local 108, Bogotá, de lunes a viernes de 8:00 a. m. a 4:30 p. m. Línea gratuita: 01 8000 910165.']);
    }
    item(['Revisado el 26 nov 2026. Antes de radicar, confirma el canal en la página de la Superintendencia.']);
    n.appendChild(h); n.appendChild(ul);
  }

  function ponerCorreo(d) {
    var href = 'mailto:' + encodeURIComponent((d.correoEmpresa || '').trim()) +
      '?subject=' + encodeURIComponent(actual.asunto) + '&body=' + encodeURIComponent(actual.texto);
    $('#correo-btn').setAttribute('href', href);
  }

  function aviso(boton, txt) {
    var antes = boton.textContent;
    boton.textContent = txt; boton.classList.add('ok');
    setTimeout(function () { boton.textContent = antes; boton.classList.remove('ok'); }, 1500);
  }

  function copiar(textoCopiar, boton) {
    var hecho = function () { aviso(boton, 'Copiada'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(textoCopiar).then(hecho, function () { viejo(textoCopiar); hecho(); });
    } else { viejo(textoCopiar); hecho(); }
  }
  function viejo(t) {
    var a = document.createElement('textarea');
    a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(a);
  }

  function agendar(e) {
    if (!eventos.length) return;
    var r = K.ics(eventos);
    var blob = new Blob([r.texto], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'mi-carta-habeas-data.ics';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    aviso(e.currentTarget, 'Listo: ábrelo con tu calendario');
  }

  /* Directorio abierto (datos/empresas.csv). Si no carga, la página sigue funcionando. */
  function seguro(url) { return /^https:\/\//i.test(url || '') ? url : ''; }

  var directorio = [];
  function cargarDirectorio() {
    var tb = $('#tabla-directorio tbody');
    if (!window.fetch) { tb.innerHTML = ''; return; }
    fetch('datos/empresas.csv', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (t) {
      directorio = D.parsear(t).sort(function (a, b) { return a.empresa.localeCompare(b.empresa, 'es'); });
      tb.textContent = '';
      directorio.forEach(function (f) {
        var tr = document.createElement('tr');
        var td1 = document.createElement('td'); td1.textContent = f.empresa;
        if (f.nit) { var sm = document.createElement('small'); sm.textContent = 'NIT ' + f.nit; td1.appendChild(document.createElement('br')); td1.appendChild(sm); }
        var td2 = document.createElement('td');
        var enlace = f.tipo_canal !== 'correo' && seguro(f.canal);
        var code = document.createElement(enlace ? 'a' : 'span');
        code.className = 'canal'; code.textContent = f.canal;
        if (enlace) { code.href = enlace; code.target = '_blank'; code.rel = 'noopener'; }
        td2.appendChild(code);
        if (f.nota) { var p = document.createElement('small'); p.textContent = f.nota; td2.appendChild(document.createElement('br')); td2.appendChild(p); }
        var td3 = document.createElement('td');
        if (seguro(f.fuente)) {
          var a = document.createElement('a'); a.href = seguro(f.fuente); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Su política';
          td3.appendChild(a);
        }
        var td4 = document.createElement('td'); td4.setAttribute('data-etq', 'Revisado el'); td4.textContent = f.revisado.split('-').reverse().join('/');
        [td1, td2, td3, td4].forEach(function (td) { tr.appendChild(td); });
        tb.appendChild(tr);
      });
      sugerir();
    }).catch(function () {
      tb.innerHTML = '';
      var tr = document.createElement('tr'), td = document.createElement('td');
      td.colSpan = 4; td.textContent = 'No se pudo cargar el directorio. Está en datos/empresas.csv del repositorio.';
      tr.appendChild(td); tb.appendChild(tr);
    });
  }

  var sugerida = null;
  function sugerir() {
    var caja = $('#sugerencia');
    var f = D.buscar(directorio, texto('empresa'));
    if (!f || f.tipo_canal !== 'correo' || valor('tipo') === 'queja') { caja.hidden = true; sugerida = null; return; }
    var clave = f.empresa + '|' + D.normal(texto('empresa'));
    if (sugerida === clave && !caja.hidden) return;
    sugerida = clave;
    caja.textContent = '';
    var p1 = document.createElement('p');
    p1.appendChild(document.createTextNode('Según la política de ' + f.empresa + ', el canal es '));
    var b = document.createElement('strong'); b.textContent = f.canal; p1.appendChild(b);
    p1.appendChild(document.createTextNode('. '));
    if (seguro(f.fuente)) {
      var a = document.createElement('a'); a.href = seguro(f.fuente); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ver la fuente';
      p1.appendChild(a);
    }
    p1.appendChild(document.createTextNode(' · revisado el ' + f.revisado.split('-').reverse().join('/') + '.'));
    var p2 = document.createElement('p'); p2.className = 'sugerencia__aviso';
    p2.textContent = 'Verifica en su política antes de enviar: las empresas cambian sus correos.';
    var completo = D.normal(texto('empresa')) === D.normal(f.empresa);
    var p3 = null;
    if (!completo) {
      p3 = document.createElement('p');
      p3.textContent = 'Puede ser otra razón social del mismo grupo: confirma que es la empresa que te escribe o te llama.';
    }
    var fila = document.createElement('div'); fila.className = 'sugerencia__acciones';
    var usar = document.createElement('button'); usar.type = 'button'; usar.className = 'boton boton--chico'; usar.textContent = 'Usar este correo';
    usar.addEventListener('click', function () {
      $('#correoEmpresa').value = f.canal;
      if (!texto('nit') && f.nit) $('#nit').value = f.nit;
      actualizar();
      aviso(usar, 'Listo');
    });
    var mal = document.createElement('a'); mal.target = '_blank'; mal.rel = 'noopener'; mal.textContent = '¿Está mal? Corrígelo';
    mal.href = 'https://github.com/Estado-X/habeas-data-colombia/issues/new?template=agregar-empresa.yml&title=' + encodeURIComponent('Corregir: ' + f.empresa);
    fila.appendChild(usar); fila.appendChild(mal);
    caja.appendChild(p1); if (p3) caja.appendChild(p3); caja.appendChild(p2); caja.appendChild(fila);
    caja.hidden = false;
  }

  /* En el celular: barra fija con el plazo y «Ver mi carta», que se esconde cuando la carta ya se ve. */
  function barraMovil() {
    var barra = $('#barra'), vista = $('#vista');
    var celular = window.matchMedia('(max-width: 999px)');
    var visible = false;
    function poner() { barra.hidden = !celular.matches || visible; document.body.classList.toggle('con-barra', !barra.hidden); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (ent) { visible = ent[0].isIntersecting; poner(); }, { rootMargin: '0px 0px -40% 0px' }).observe(vista);
    }
    if (celular.addEventListener) celular.addEventListener('change', poner);
    poner();
  }

  function iniciar() {
    var h = iso(hoy());
    $('#fecha').value = h;
    document.addEventListener('input', function (e) { actualizar(); if (e.target && e.target.id === 'empresa') sugerir(); });
    document.addEventListener('change', function () { actualizar(); sugerir(); });
    $('#copiar').addEventListener('click', function (e) { copiar(actual.texto, e.currentTarget); });
    $('#imprimir').addEventListener('click', function () { window.print(); });
    $('#agendar').addEventListener('click', agendar);
    actualizar();
    cargarDirectorio();
    barraMovil();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
