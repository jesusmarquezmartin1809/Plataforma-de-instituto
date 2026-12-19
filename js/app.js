/* =========================================================================
   iPasen · réplica de clase · lógica de la app (JavaScript sin librerías)
   - Navegación por hash: #/alumnado, #/horario, #/calificaciones...
   - Los cambios (faltas justificadas, mensajes, firmas...) se guardan en
     localStorage del móvil. "Restablecer datos" vuelve a los de data.js.
   ========================================================================= */
(function () {
  'use strict';

  /* ----------------------------------------------------------- Estado */
  var KEY = 'ipasen-replica';
  var S;
  function fresh() { var s = JSON.parse(JSON.stringify(DEMO)); s.version = DATA_VERSION; s.filtros = { festivo: true, actividad: true, centro: true, evaluacion: true, tutoria: true }; s.comunicadas = []; return s; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.version === DATA_VERSION) { S = s; return; } }
    } catch (e) {}
    S = fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var unlocked = false;
  try { unlocked = sessionStorage.getItem(KEY + '-u') === '1'; } catch (e) {}
  function setUnlocked(v) {
    unlocked = v;
    try { if (v) sessionStorage.setItem(KEY + '-u', '1'); else sessionStorage.removeItem(KEY + '-u'); } catch (e) {}
  }

  /* --------------------------------------------------------- Utilidades */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MES_C = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
  var DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var DKEYS = ['L', 'M', 'X', 'J', 'V'];
  var DNOMBRE = { L: 'Lunes', M: 'Martes', X: 'Miércoles', J: 'Jueves', V: 'Viernes' };

  function pd(s) { var p = s.slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function hoy() { return iso(new Date()); }
  function fShort(s) { var d = pd(s); return d.getDate() + ' ' + MES_C[d.getMonth()] + '.'; }
  function fAgenda(s) { var d = pd(s); return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MES_C[d.getMonth()]; }
  function fLong(s) { var d = pd(s); return DIAS[d.getDay()].toLowerCase() + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }
  function fDate(s) { var d = pd(s); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function fTime(s) { return s.length > 10 ? s.slice(11, 16) : ''; }
  function dayKey(s) { var g = pd(s).getDay(); return g >= 1 && g <= 5 ? DKEYS[g - 1] : null; }
  function saludo() { var h = new Date().getHours(); return h >= 6 && h < 14 ? 'Buenos días' : (h >= 14 && h < 21 ? 'Buenas tardes' : 'Buenas noches'); }
  function iniciales(n) { var p = n.replace(',', '').split(' ').filter(Boolean); return ((p[0] || '')[0] + (p[1] || '')[0]).toUpperCase(); }
  function mat(code) { return S.materias[code] || { nombre: code, profe: '', color: '#555' }; }
  function nombreAlumno() { return S.usuario.apellidos + ', ' + S.usuario.nombre + ' (' + S.matricula.unidad + ')'; }
  function tramoTxt(i) { var t = S.tramos[i]; return (i + 1) + 'ª hora (' + t.ini + ' - ' + t.fin + ')'; }
  function materiaFalta(f) { var k = dayKey(f.fecha); return k && S.horario[k] ? S.horario[k][f.tramo] : null; }
  function textColor(m) { return m.dark ? '#ffffff' : '#121212'; }

  /* -------------------------------------------------------- Contadores */
  function nMsgs() { return S.mensajes.filter(function (m) { return m.carpeta === 'recibidos' && !m.leido; }).length; }
  function faltasPendientes() { return S.faltas.filter(function (f) { return f.tipo !== 'Justificada' && !f.justif; }); }
  function accionesPendientes() {
    return S.faltas.filter(function (f) { return f.accion && !f.justif && f.tipo !== 'Justificada'; })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : (a.fecha > b.fecha ? -1 : a.tramo - b.tramo); });
  }
  function nAvisos() { return S.avisos.filter(function (a) { return !a.leido; }).length; }

  /* ----------------------------------------------------- Ruta y query */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('?');
    var q = {};
    (parts[1] || '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    var segs = (parts[0] || '').split('/').filter(Boolean);
    return { name: segs[0] || 'inicio', id: segs[1] || null, q: q };
  }
  function go(path, replace) { if (replace) replaceHash('#/' + path); else location.hash = '#/' + path; }
  /* Cambia la URL sin crear una entrada nueva en el historial (pestañas, filtros) */
  function replaceHash(h) { try { history.replaceState(history.state, '', h); } catch (e) { location.replace(h); return; } render(); }
  function qs(obj) { var a = []; for (var k in obj) if (obj[k] != null && obj[k] !== '') a.push(encodeURIComponent(k) + '=' + encodeURIComponent(obj[k])); return a.length ? '?' + a.join('&') : ''; }

  var PADRE = {
    horario: 'alumnado', claves: 'alumnado', faltas: 'alumnado', actividades: 'alumnado', calificaciones: 'alumnado',
    observaciones: 'alumnado', conductas: 'alumnado', autorizaciones: 'alumnado', firmas: 'alumnado', recogida: 'alumnado',
    'comunicar-falta': 'alumnado', tutoria: 'alumnado', nuevo: 'mensajes', mensaje: 'mensajes', notificaciones: 'mensajes',
    centro: 'inicio', agenda: 'inicio', acceso: 'inicio'
  };
  var TAB = { inicio: 'inicio', centro: 'inicio', alumnado: 'alumnado', agenda: 'agenda', mensajes: 'mensajes', mensaje: 'mensajes', nuevo: 'mensajes', notificaciones: 'mensajes' };

  /* ----------------------------------------------------- Piezas comunes */
  function topbar(title, opts) {
    opts = opts || {};
    return '<header class="topbar"><div class="topbar-row">' +
      '<div class="tb-left">' + (opts.noBack ? '' : '<button class="icon-btn" data-action="back" aria-label="Volver">' + icon('back') + '</button>') + '</div>' +
      '<h1>' + esc(title) + '</h1>' +
      '<div class="tb-right">' + (opts.right || '') + '</div>' +
      '</div>' + (opts.below || '') + '</header>';
  }
  function nav(active) {
    var items = [
      ['inicio', LOGO.replace('<img ', '<img class="logo" '), 'Inicio'],
      ['alumnado', icon('people'), 'Alumnado'],
      ['agenda', icon('agenda'), 'Agenda'],
      ['mensajes', icon('chat'), 'Mensajes']
    ];
    return '<nav class="nav">' + items.map(function (it) {
      return '<a href="#/' + it[0] + '" class="' + (active === it[0] ? 'active' : '') + '">' + it[1] + '<i class="bar"></i><span>' + it[2] + '</span></a>';
    }).join('') + '</nav>';
  }
  function menuItem(href, ic, label, extra) {
    return '<a class="menu-item" href="#/' + href + '"><div class="r"><span class="circ">' + icon(ic) + '</span><span class="lbl">' + esc(label) + '</span>' + icon('chevR', 'chev') + '</div>' + (extra || '') + '</a>';
  }
  var LOGO = '<img src="img/logo.png" onerror="this.onerror=null;this.src=\'img/logo.svg\'" alt="">';
  function empty(ic, txt) { return '<div class="empty">' + icon(ic) + esc(txt) + '</div>'; }
  function gradeClass(n) { return n == null ? 'g-none' : (n >= 5 ? 'g-ok' : 'g-ko'); }

  /* ===================================================== PANTALLAS */
  var V = {};

  /* ------------------------------------------------------------ Inicio */
  function fDiaMes(s) { var d = pd(s); return d.getDate() + ' de ' + MESES[d.getMonth()]; }
  function fNum(s) { return fDate(s) + '<br>' + fTime(s); }
  function fTablon(s) { var d = pd(s); return DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }

  V.inicio = function () {
    var unread = S.mensajes.filter(function (m) { return m.carpeta === 'recibidos' && !m.leido; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var nm = S.contadorMensajes != null ? Math.max(S.contadorMensajes - (DEMO.mensajes.filter(function (m) { return m.carpeta === 'recibidos' && !m.leido; }).length - unread.length), unread.length) : unread.length;
    var acc = accionesPendientes();
    var corto = S.usuario.nombre + ' (' + S.matricula.unidad + ')';
    var msgCards = unread.slice(0, 3).map(function (m) {
      return '<a class="ncard" href="#/mensaje/' + m.id + '"><div class="nc-top"><b class="nc-who">' + esc(m.de + (m.cargo ? ' (' + m.cargo + ')' : '')) + '</b><b class="nc-ver">Ver detalle</b></div>' +
        '<div class="nc-mid"><span class="nc-subj">' + esc(m.asunto) + '</span><span class="nc-date">' + fNum(m.fecha) + '</span></div>' +
        '<span class="nc-chip">' + esc(corto) + '</span></a>';
    }).join('') + (unread.length ? '<a class="nc-all" href="#/mensajes">Ver todos los mensajes</a>' : '');
    var accCards = acc.map(function (f) {
      return '<a class="ncard" href="#/faltas"><div class="nc-top"><b>Falta de asistencia</b><b class="nc-ver">Ver detalle</b></div>' +
        '<div class="nc-row">' + icon('gorro') + '<span>' + esc(mat(materiaFalta(f)).nombre) + '</span></div>' +
        '<div class="nc-row">' + icon('cal') + '<span>' + fDiaMes(f.fecha) + '</span></div>' +
        '<span class="nc-chip">(' + esc(S.matricula.unidad) + ')</span></a>';
    }).join('');
    var tablon = '', lastD = '';
    (S.novedades || []).slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).forEach(function (n) {
      if (n.fecha !== lastD) { lastD = n.fecha; tablon += '<div class="tb-date">' + fTablon(n.fecha) + '</div>'; }
      tablon += '<button class="tb-card" data-action="novedad" data-id="' + n.id + '"><img src="' + esc(n.imagen) + '" alt=""><span class="tb-info"><b>' + esc(n.titulo) + '</b><span class="tb-chip">' + esc(n.centro) + '</span></span></button>';
    });
    return '<div class="screen">' +
      '<header class="home-head sticky"><h1>' + saludo() + ', ' + esc(S.usuario.nombre) + '</h1><div class="handle"></div></header>' +
      '<h2 class="sec-title">Notificaciones</h2>' +
      '<div class="notif">' +
        '<button class="notif-row" data-action="toggle" data-target="nl-m" aria-expanded="false"><span style="color:#b9c16a">' + icon('chat') + '</span><span class="txt">' + (nm ? 'Tienes <span class="num">' + nm + '</span> mensajes pendientes' : 'No tienes mensajes pendientes') + '</span>' + icon('chevD', 'chev') + '</button>' +
        '<div class="notif-list" id="nl-m">' + msgCards + '</div>' +
        '<button class="notif-row" data-action="toggle" data-target="nl-a" aria-expanded="false"><span style="color:#d9a48f">' + icon('clipboard') + '</span><span class="txt">' + (acc.length ? 'Tienes <span class="num">' + acc.length + '</span> acciones pendientes' : 'No tienes acciones pendientes') + '</span>' + icon('chevD', 'chev') + '</button>' +
        '<div class="notif-list" id="nl-a">' + accCards + '</div>' +
      '</div>' +
      '<h2 class="sec-title">Matrículas</h2>' +
      '<a class="matricula" href="#/alumnado"><div class="top"><img src="' + esc(S.usuario.foto) + '" alt=""><div class="info"><div class="t1">' + esc(S.matricula.curso) + '</div><div class="t2">' + esc(S.centro.nombre) + '</div></div></div>' +
        (acc.length ? '<span class="pill-peach">' + icon('clipboard') + acc.length + ' acciones pendientes</span>' : '') + '</a>' +
      '<h2 class="sec-title">Centros</h2>' +
      '<div class="centro"><a class="centro-top" href="#/centro"><span class="centro-ico">' + icon('school') + '</span><span class="centro-name">' + esc(S.centro.nombre) + '<span class="centro-tag"></span></span>' + icon('chevR') + '</a>' +
        '<div class="btn-pair"><button class="btn-out" data-action="llamar">' + icon('phone') + 'Llamar</button><a class="btn-out" href="#/nuevo?para=centro">' + icon('mail') + 'Contactar</a></div></div>' +
      (tablon ? '<h2 class="sec-title">Tablón de novedades</h2><div class="tablon">' + tablon + '</div>' : '') +
      '</div>';
  };

  /* ---------------------------------------------------------- Alumnado */
  V.alumnado = function () {
    var fp = faltasPendientes().length;
    var autp = S.autorizaciones.filter(function (a) { return a.estado === 'Pendiente'; }).length;
    var firp = S.firmas.filter(function (a) { return a.estado === 'Pendiente'; }).length;
    return '<div class="screen">' +
      '<h1 class="page-title">Estás viendo a...</h1>' +
      '<div class="scard-wrap" id="swrap"><div class="student-card" id="scard"><img src="' + esc(S.usuario.foto) + '" alt=""><div class="lines">' + esc(S.matricula.unidad) + '<br>' + esc(S.centro.nombre) + '</div></div></div>' +
      '<div class="quick">' +
        '<a href="#/nuevo">' + icon('chatPlus') + 'Nuevo<br>mensaje</a>' +
        '<a href="#/comunicar-falta">' + icon('calX') + 'Comunicar<br>falta</a>' +
        '<a href="#/tutoria">' + icon('tutor') + 'Pedir tutoría</a>' +
      '</div>' +
      '<h2 class="sec-title sm">Aula</h2>' +
      '<div class="menu">' + menuItem('horario', 'horario', 'Horario') + menuItem('claves', 'key', 'Claves de acceso') + '</div>' +
      '<h2 class="sec-title sm">Seguimiento</h2>' +
      '<div class="menu">' +
        menuItem('faltas', 'faltas', 'Faltas de asistencia', fp ? '<span class="red-pill">' + fp + ' faltas recientes por justificar</span>' : '') +
        menuItem('actividades', 'actividades', 'Actividades evaluables') +
        menuItem('calificaciones', 'califs', 'Calificaciones') +
        menuItem('observaciones', 'lupa', 'Observaciones') +
        menuItem('conductas', 'conductas', 'Conductas contrarias') +
        menuItem('autorizaciones', 'firma', 'Autorizaciones') +
        menuItem('firmas', 'bandeja', 'Bandeja de Firmas') +
        menuItem('recogida', 'recogida', 'Autorizaciones de recogida') +
      '</div></div>';
  };

  /* ----------------------------------------------------------- Horario */
  /* Pestañas + carrusel deslizable (Horario y Calificaciones) */
  function pagerHTML(id, labels, active, pages, rounded) {
    var tabs = '<div class="tabs2' + (rounded ? ' rounded' : '') + '" id="' + id + '-tabs"><span class="tab-ind"></span>' + labels.map(function (l, i) {
      return '<button class="tab2' + (i === active ? ' on' : '') + '" data-action="tab" data-pager="' + id + '" data-i="' + i + '">' + esc(l) + '</button>';
    }).join('') + '</div>';
    return {
      tabs: rounded ? '<div class="tabs-wrap">' + tabs + '</div>' : tabs,
      pager: '<div class="pager" id="' + id + '" data-active="' + active + '">' + pages.map(function (p) { return '<section class="page">' + p + '</section>'; }).join('') + '</div>'
    };
  }

  V.horario = function (r) {
    var today = dayKey(hoy());
    var dia = DKEYS.indexOf(r.q.dia) >= 0 ? r.q.dia : (today || 'L');
    var pages = DKEYS.map(function (k) {
      var list = (S.horario[k] || []).map(function (code, i) {
        if (!code) return '';
        var t = S.tramos[i], m = mat(code);
        return '<button class="hitem" data-action="materia" data-m="' + code + '" data-i="' + i + '" data-dia="' + k + '">' +
          '<span class="hbox" style="background:' + m.color + ';color:' + textColor(m) + '"><b>' + t.ini + '</b><b>' + t.fin + '</b></span>' +
          '<span class="hcard"><span class="ht">' + esc(m.nombre) + '</span><span class="hp">' + esc(m.profe) + '</span></span></button>';
      }).join('');
      return '<div class="hlist">' + (list || empty('horario', 'No hay clases este día')) + '</div>';
    });
    var pg = pagerHTML('hpager', DKEYS.map(function (k) { return DNOMBRE[k]; }), DKEYS.indexOf(dia), pages, false);
    return '<div class="screen">' + topbar('Horario', { below: pg.tabs }) + pg.pager + '</div>';
  };

  /* ----------------------------------------------------- Calificaciones */
  var NODATA_SVG = '<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="78" r="62" fill="#e4dcef"/>' +
    '<g transform="rotate(-6 80 70)"><rect x="46" y="26" width="66" height="84" rx="6" fill="#fff"/><rect x="56" y="40" width="44" height="5" rx="2.5" fill="#d9d9de"/><rect x="56" y="52" width="38" height="5" rx="2.5" fill="#d9d9de"/><rect x="56" y="64" width="44" height="5" rx="2.5" fill="#d9d9de"/><rect x="56" y="76" width="30" height="5" rx="2.5" fill="#d9d9de"/></g>' +
    '<g fill="#8a5fb3"><circle cx="60" cy="112" r="17"/><circle cx="60" cy="112" r="6" fill="#fff"/>' +
    '<path d="M57 90h6l1 6h-8zM57 134h6l1-6h-8zM38 109v6l6 1v-8zM82 109v6l-6 1v-8zM43 96l4-4 5 4-5 5zM77 128l-4 4-5-4 5-5zM43 128l4 4 5-4-5-5zM77 96l-4-4-5 4 5 5z"/>' +
    '<circle cx="98" cy="104" r="11"/><circle cx="98" cy="104" r="4" fill="#fff"/><path d="M96 89h4l1 4h-6zM96 119h4l1-4h-6zM83 102v4l4 1v-6zM113 102v4l-4 1v-6z"/></g></svg>';
  function noData() { return '<div class="nodata">' + NODATA_SVG + 'No hay datos para mostrar</div>'; }

  V.calificaciones = function (r) {
    var evs = Object.keys(S.calificaciones);
    var def = S.evaluacionActual && evs.indexOf(S.evaluacionActual) >= 0 ? S.evaluacionActual : evs[0];
    var ev = evs.indexOf(r.q.ev) >= 0 ? r.q.ev : def;
    var pages = evs.map(function (e) {
      var notas = S.calificaciones[e];
      if (!notas) return noData();
      return '<div class="clist">' + (S.ordenModulos || Object.keys(notas)).filter(function (c) { return c in notas; }).map(function (c) {
        var m = mat(c), n = notas[c];
        return '<button class="citem" data-action="nota" data-m="' + c + '" data-ev="' + esc(e) + '" style="--mc:' + m.color + '">' +
          '<span class="cname">' + esc(m.nombre) + '</span><span class="cgrade ' + (n == null ? 'none' : (n < 5 ? 'ko' : '')) + '">' + (n == null ? '-' : String(n).replace('.', ',')) + '</span></button>';
      }).join('') + '</div>';
    });
    var pg = pagerHTML('cpager', evs, evs.indexOf(ev), pages, true);
    return '<div class="screen">' + topbar('Calificaciones', { below: pg.tabs }) + pg.pager + '</div>';
  };

  /* ----------------------------------------------------------- Faltas */
  V.faltas = function (r) {
    var f = r.q.f || 'todas';
    var all = S.faltas.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : (a.fecha > b.fecha ? -1 : a.tramo - b.tramo); });
    var pend = faltasPendientes();
    var list = all.filter(function (x) {
      if (f === 'pendientes') return x.tipo !== 'Justificada' && !x.justif;
      if (f === 'justificadas') return x.tipo === 'Justificada' || x.justif;
      return true;
    });
    var groups = {};
    list.forEach(function (x) { (groups[x.fecha] = groups[x.fecha] || []).push(x); });
    var chips = '<div class="chips-scroll">' + [['todas', 'Todas'], ['pendientes', 'Por justificar'], ['justificadas', 'Justificadas']].map(function (c) {
      return '<a class="fchip' + (f === c[0] ? ' active' : '') + '" href="#/faltas?f=' + c[0] + '" data-replace="1">' + c[1] + '</a>';
    }).join('') + '</div>';
    var resumen = '<div class="block"><div class="card p stats3">' +
      '<div><b class="r">' + pend.length + '</b><span>Por justificar</span></div>' +
      '<div><b>' + S.faltas.filter(function (x) { return x.tipo === 'Justificada'; }).length + '</b><span>Justificadas</span></div>' +
      '<div><b>' + S.faltas.filter(function (x) { return x.tipo === 'Retraso'; }).length + '</b><span>Retrasos</span></div></div>' +
      (pend.length ? '<button class="btn mt" data-action="justificar">Justificar faltas</button>' : '') + '</div>';
    var html = Object.keys(groups).map(function (d) {
      var items = groups[d];
      var hasPend = items.some(function (x) { return x.tipo !== 'Justificada' && !x.justif; });
      return '<div class="date-head"><span>' + esc(fAgenda(d)) + '</span>' + (hasPend ? '<button class="link" data-action="justificar" data-fecha="' + d + '">Justificar</button>' : '') + '</div>' +
        '<div class="card list">' + items.map(function (x) {
          var m = mat(materiaFalta(x));
          var chip = x.justif ? '<span class="chip yel">Justificación enviada</span>' :
            (x.tipo === 'Justificada' ? '<span class="chip ok">Justificada</span>' : (x.tipo === 'Retraso' ? '<span class="chip red">Retraso</span>' : '<span class="chip red">Injustificada</span>'));
          return '<div class="row"><span class="mbar" style="background:' + m.color + '"></span><div class="main"><div class="t">' + esc(m.nombre) + '</div><div class="s">' + tramoTxt(x.tramo) + '</div></div>' + chip + '</div>';
        }).join('') + '</div>';
    }).join('');
    return '<div class="screen">' + topbar('Faltas de asistencia') + resumen + chips + '<div class="block">' + (html || empty('faltas', 'No hay faltas en este apartado')) + '</div></div>';
  };

  /* ------------------------------------------------------ Comunicar falta */
  V['comunicar-falta'] = function () {
    var tramos = S.tramos.map(function (t, i) { return '<label class="check"><input type="checkbox" name="tramo" value="' + i + '"> ' + tramoTxt(i) + '</label>'; }).join('');
    var prev = (S.comunicadas || []).slice().reverse().map(function (c) {
      return '<div class="row"><div class="main"><div class="t">' + esc(fAgenda(c.fecha)) + '</div><div class="s">' + esc(c.horas) + ' · ' + esc(c.motivo) + '</div></div><span class="chip ok">Comunicada</span></div>';
    }).join('');
    return '<div class="screen">' + topbar('Comunicar falta') + '<div class="block">' +
      '<form data-form="comunicar" class="card p">' +
        '<div class="field"><label for="cf-f">Fecha de la ausencia</label><input class="input" type="date" id="cf-f" name="fecha" value="' + hoy() + '" required></div>' +
        '<div class="field"><span class="lab">Horas</span><label class="check"><input type="checkbox" name="todo" value="1" checked data-change="todo"> Toda la jornada</label><div id="cf-tramos" style="display:none">' + tramos + '</div></div>' +
        '<div class="field"><label for="cf-m">Motivo</label><select class="input" id="cf-m" name="motivo"><option>Enfermedad</option><option>Cita médica</option><option>Asunto familiar</option><option>Deber inexcusable</option><option>Otro</option></select></div>' +
        '<div class="field"><label for="cf-o">Observaciones</label><textarea class="input" id="cf-o" name="obs" placeholder="Escribe aquí si quieres añadir algo"></textarea></div>' +
        '<button class="btn" type="submit">Comunicar falta</button>' +
      '</form>' +
      (prev ? '<div class="label-up">Faltas comunicadas</div><div class="card list">' + prev + '</div>' : '') +
      '</div></div>';
  };

  /* ------------------------------------------------------------ Tutoría */
  V.tutoria = function () {
    var citas = (S.citas || []).slice().reverse().map(function (c) {
      return '<div class="row"><div class="main"><div class="t">' + esc(fAgenda(c.fecha)) + ' · ' + esc(c.modalidad) + '</div><div class="s">' + esc(c.motivo) + '</div></div><span class="chip yel">' + esc(c.estado) + '</span></div>';
    }).join('');
    return '<div class="screen">' + topbar('Pedir tutoría') + '<div class="block">' +
      '<div class="card p"><div class="msg-meta" style="margin:0"><span class="avatar">' + iniciales(S.matricula.tutor) + '</span><div class="who"><b>' + esc(S.matricula.tutor) + '</b><span>Tutor/a de ' + esc(S.matricula.unidad) + '</span></div></div>' +
        '<div class="note">' + icon('agenda') + '<span>Horario de atención: ' + esc(S.matricula.atencion) + '</span></div></div>' +
      '<form data-form="tutoria" class="card p">' +
        '<div class="field"><label for="tu-f">Fecha preferida</label><input class="input" type="date" id="tu-f" name="fecha" min="' + hoy() + '" required></div>' +
        '<div class="field"><label for="tu-m">Modalidad</label><select class="input" id="tu-m" name="modalidad"><option>Presencial</option><option>Telefónica</option><option>Videollamada</option></select></div>' +
        '<div class="field"><label for="tu-t">Motivo</label><textarea class="input" id="tu-t" name="motivo" required placeholder="¿De qué quieres hablar?"></textarea></div>' +
        '<button class="btn" type="submit">Solicitar tutoría</button>' +
      '</form>' +
      (citas ? '<div class="label-up">Tutorías solicitadas</div><div class="card list">' + citas + '</div>' : '') +
      '</div></div>';
  };

  /* ------------------------------------------------- Claves de acceso */
  V.claves = function () {
    return '<div class="screen">' + topbar('Claves de acceso') + '<div class="block">' +
      S.claves.map(function (c) {
        return '<div class="card p"><div class="t" style="font-weight:700;font-size:17px">' + esc(c.servicio) + '</div>' +
          '<div class="kv"><span>Usuario</span><span>' + esc(c.usuario) + '</span></div>' +
          '<div class="kv"><span>Contraseña</span><span>' + esc(c.clave) + '</span></div>' +
          '<button class="btn sec sm mt" data-action="copiar" data-v="' + esc(c.usuario) + '">Copiar usuario</button></div>';
      }).join('') + '</div></div>';
  };

  /* ------------------------------------------------ Actividades evaluables */
  V.actividades = function (r) {
    var f = r.q.f || 'proximas', h = hoy();
    var list = S.actividades.filter(function (a) { return f === 'todas' || (f === 'proximas' ? a.fecha >= h : a.fecha < h); });
    list.sort(function (a, b) { return f === 'proximas' ? (a.fecha < b.fecha ? -1 : 1) : (a.fecha < b.fecha ? 1 : -1); });
    var chips = '<div class="chips-scroll">' + [['proximas', 'Próximas'], ['realizadas', 'Realizadas'], ['todas', 'Todas']].map(function (c) {
      return '<a class="fchip' + (f === c[0] ? ' active' : '') + '" href="#/actividades?f=' + c[0] + '" data-replace="1">' + c[1] + '</a>';
    }).join('') + '</div>';
    var html = list.map(function (a) {
      var m = mat(a.m);
      return '<button class="citem act" data-action="actividad" data-id="' + a.id + '" style="--mc:' + m.color + '">' +
        '<span class="cname"><b>' + esc(a.titulo) + '</b><small>' + esc(m.nombre) + '</small><small>' + esc(a.tipo) + ' · ' + esc(fAgenda(a.fecha)) + '</small></span>' +
        (a.nota != null ? '<span class="cgrade' + (a.nota < 5 ? ' ko' : '') + '">' + String(a.nota).replace('.', ',') + '</span>' : '<span class="cgrade none">-</span>') + '</button>';
    }).join('');
    return '<div class="screen">' + topbar('Actividades evaluables') + chips + '<div class="clist">' + (html || empty('actividades', 'No hay actividades en este apartado')) + '</div></div>';
  };

  /* ------------------------------------------------------- Observaciones */
  V.observaciones = function () {
    var html = S.observaciones.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).map(function (o) {
      var m = mat(o.m);
      return '<div class="card p obs" style="--mc:' + m.color + '"><div class="spread"><b>' + esc(m.nombre) + '</b></div><div class="s muted">' + esc(m.profe) + ' · ' + esc(fShort(o.fecha)) + '</div><p class="mt">' + esc(o.texto) + '</p></div>';
    }).join('');
    return '<div class="screen">' + topbar('Observaciones') + '<div class="block">' + (html || empty('lupa', 'No hay observaciones')) + '</div></div>';
  };

  V.conductas = function () {
    var html = (S.conductas || []).map(function (c) { return '<div class="card p"><b>' + esc(c.titulo) + '</b><div class="muted">' + esc(fShort(c.fecha)) + '</div><p class="mt">' + esc(c.texto) + '</p></div>'; }).join('');
    return '<div class="screen">' + topbar('Conductas contrarias') + '<div class="block">' + (html || empty('conductas', 'No hay conductas contrarias registradas')) + '</div></div>';
  };

  V.recogida = function () {
    var html = (S.recogida || []).map(function (c) { return '<div class="card p"><b>' + esc(c.nombre) + '</b></div>'; }).join('');
    return '<div class="screen">' + topbar('Autorizaciones de recogida') + '<div class="block">' + (html || empty('recogida', 'No hay autorizaciones de recogida')) + '</div></div>';
  };

  /* ------------------------------------------------------ Autorizaciones */
  V.autorizaciones = function (r) {
    var f = r.q.f || 'pendientes';
    var list = S.autorizaciones.filter(function (a) { return f === 'pendientes' ? a.estado === 'Pendiente' : a.estado !== 'Pendiente'; });
    var chips = '<div class="chips-scroll">' + [['pendientes', 'Pendientes'], ['respondidas', 'Respondidas']].map(function (c) {
      return '<a class="fchip' + (f === c[0] ? ' active' : '') + '" href="#/autorizaciones?f=' + c[0] + '" data-replace="1">' + c[1] + '</a>';
    }).join('') + '</div>';
    var html = list.map(function (a) {
      var chip = a.estado === 'Pendiente' ? '<span class="chip red">Pendiente</span>' : (a.estado === 'Autorizada' ? '<span class="chip ok">Autorizada</span>' : '<span class="chip grey">No autorizada</span>');
      return '<div class="card p"><div class="spread"><b style="font-size:17px">' + esc(a.titulo) + '</b>' + chip + '</div>' +
        '<div class="kv"><span>Fecha</span><span>' + fDate(a.fecha) + '</span></div>' +
        '<div class="kv"><span>Plazo de respuesta</span><span>' + fDate(a.limite) + '</span></div>' +
        '<p class="mt muted">' + esc(a.descripcion) + '</p>' +
        (a.estado === 'Pendiente' ? '<div class="btns"><button class="btn" data-action="autorizar" data-id="' + a.id + '" data-v="Autorizada">Autorizar</button><button class="btn sec" data-action="autorizar" data-id="' + a.id + '" data-v="No autorizada">No autorizar</button></div>'
          : '<p class="mt muted small">Respondida el ' + fDate(a.respuesta) + '</p>') + '</div>';
    }).join('');
    return '<div class="screen">' + topbar('Autorizaciones') + chips + '<div class="block">' + (html || empty('firma', f === 'pendientes' ? 'No tienes autorizaciones pendientes' : 'No hay autorizaciones respondidas')) + '</div></div>';
  };

  /* ------------------------------------------------------ Bandeja de firmas */
  V.firmas = function () {
    var html = S.firmas.slice().sort(function (a, b) { return (a.estado === 'Pendiente' ? 0 : 1) - (b.estado === 'Pendiente' ? 0 : 1) || (a.fecha < b.fecha ? 1 : -1); }).map(function (d) {
      var pend = d.estado === 'Pendiente';
      return '<button class="row" data-action="doc" data-id="' + d.id + '"><span class="circ">' + icon('doc') + '</span><div class="main"><div class="t">' + esc(d.titulo) + '</div><div class="s">' + (pend ? 'Recibido el ' + fDate(d.fecha) : 'Firmado el ' + fDate(d.firmado || d.fecha)) + '</div></div>' +
        (pend ? '<span class="chip red">Pendiente</span>' : '<span class="chip ok">Firmado</span>') + '</button>';
    }).join('');
    return '<div class="screen">' + topbar('Bandeja de Firmas') + '<div class="block"><div class="card list">' + html + '</div></div></div>';
  };

  /* -------------------------------------------------------------- Agenda */
  function agendaItems() {
    var f = S.filtros, items = [];
    S.eventos.forEach(function (e) { if (f[e.tipo] !== false) items.push({ fecha: e.fecha, fin: e.fin, titulo: e.titulo, tipo: e.tipo }); });
    if (f.actividad !== false) S.actividades.forEach(function (a) { items.push({ fecha: a.fecha, titulo: a.titulo, sub: a.tipo + ' · ' + mat(a.m).nombre, tipo: 'actividad' }); });
    if (f.tutoria !== false) (S.citas || []).forEach(function (c) { items.push({ fecha: c.fecha, titulo: 'Tutoría solicitada (' + c.modalidad.toLowerCase() + ')', sub: c.motivo, tipo: 'tutoria' }); });
    items.sort(function (a, b) { return a.fecha < b.fecha ? -1 : (a.fecha > b.fecha ? 1 : 0); });
    return items;
  }
  var AG_ICON = { festivo: 'agenda', actividad: 'actividades', centro: 'school', evaluacion: 'califs', tutoria: 'tutor' };

  V.agenda = function (r) {
    var now = new Date();
    var sel = r.q.d || hoy();
    var m = r.q.m || sel.slice(0, 7);
    var y = +m.slice(0, 4), mo = +m.slice(5, 7) - 1;
    var collapsed = r.q.c === '1';
    var startY = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
    var opts = '';
    for (var i = 0; i < 12; i++) {
      var dd = new Date(startY, 8 + i, 1), v = iso(dd).slice(0, 7);
      opts += '<option value="' + v + '"' + (v === m ? ' selected' : '') + '>' + MESES[dd.getMonth()] + ' ' + dd.getFullYear() + '</option>';
    }
    if (opts.indexOf('selected') < 0) opts = '<option value="' + m + '" selected>' + MESES[mo] + ' ' + y + '</option>' + opts;

    var first = new Date(y, mo, 1), offset = (first.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
    var cells = [];
    for (i = 0; i < offset; i++) cells.push(null);
    for (i = 1; i <= days; i++) cells.push(iso(new Date(y, mo, i)));
    while (cells.length % 7) cells.push(null);
    if (collapsed) {
      var idx = cells.indexOf(sel.slice(0, 7) === m ? sel : (hoy().slice(0, 7) === m ? hoy() : cells[offset]));
      var w = Math.floor(Math.max(idx, 0) / 7);
      cells = cells.slice(w * 7, w * 7 + 7);
    }
    var t = hoy();
    var grid = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (d) { return '<div class="dow">' + d + '</div>'; }).join('') +
      cells.map(function (c) {
        if (!c) return '<div class="d empty"></div>';
        return '<button class="d' + (c === t ? ' today' : '') + (c === sel ? ' sel' : '') + '" data-action="selday" data-d="' + c + '"><span>' + pd(c).getDate() + '</span></button>';
      }).join('');

    var items = agendaItems(), html = '', curM = '', curD = '';
    items.forEach(function (it) {
      var mk = it.fecha.slice(0, 7);
      if (mk !== curM) { curM = mk; curD = ''; var md = pd(it.fecha); html += '<div class="ag-month">' + (MESES[md.getMonth()] + ' ' + md.getFullYear()).toUpperCase() + '</div>'; }
      if (it.fecha !== curD) { curD = it.fecha; html += '<div class="ag-day" data-date="' + it.fecha + '">' + esc(fAgenda(it.fecha)) + '</div>'; }
      html += '<div class="ag-card ag-' + it.tipo + '"><span class="ag-ico">' + icon(AG_ICON[it.tipo] || 'agenda') + '</span><span>' + esc(it.titulo) +
        (it.fin ? '<small>Hasta el ' + esc(fAgenda(it.fin).toLowerCase()) + '</small>' : '') + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span></div>';
    });

    return '<div class="screen">' + topbar('Agenda', { right: '<button class="icon-btn" data-action="filtros" aria-label="Filtros">' + icon('sliders') + '</button>' }) +
      '<div class="cal-top"><label class="month-pill"><span>' + MESES[mo] + '</span>' + icon('chevD') + '<select data-change="mes" aria-label="Mes">' + opts + '</select></label>' +
      '<button class="hoy-btn" data-action="hoy">Hoy ' + icon('hoy') + '</button></div>' +
      '<div class="cal">' + grid + '</div>' +
      '<div class="cal-collapse"><button class="icon-btn" data-action="collapse" aria-label="' + (collapsed ? 'Mostrar mes' : 'Mostrar semana') + '">' + icon(collapsed ? 'chevD' : 'chevU') + '</button></div>' +
      '<div class="agenda-list" id="aglist">' + (html || '<div class="ag-empty">No hay eventos en la agenda</div>') + '</div></div>';
  };

  /* ------------------------------------------------------------ Mensajes */
  V.mensajes = function (r) {
    var tab = r.q.tab === 'enviados' ? 'enviados' : 'recibidos';
    var filtro = r.q.f || 'todos';
    var list = S.mensajes.filter(function (m) { return m.carpeta === tab; })
      .filter(function (m) { return filtro === 'todos' || (filtro === 'noleidos' ? !m.leido : m.leido); })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var seg = '<div class="seg-wrap"><div class="seg"><a href="#/mensajes" data-replace="1" class="' + (tab === 'recibidos' ? 'active' : '') + '">Recibidos</a><a href="#/mensajes?tab=enviados" data-replace="1" class="' + (tab === 'enviados' ? 'active' : '') + '">Enviados</a></div></div>';
    var right = '<a class="icon-btn" href="#/notificaciones" aria-label="Notificaciones">' + icon('bell') + (nAvisos() ? '<i class="badge"></i>' : '') + '</a><button class="icon-btn" data-action="filtro-msg" aria-label="Filtrar">' + icon('sliders') + '</button>';
    var html = list.map(function (m) {
      var unread = tab === 'recibidos' && !m.leido;
      var quien = tab === 'enviados' ? 'Para: ' + m.para : m.de + (m.cargo ? ' (' + m.cargo + ')' : '');
      return '<a class="msg' + (unread ? ' unread' : '') + '" href="#/mensaje/' + m.id + '"><div class="subj">' + esc(m.asunto) + '</div><div class="prev">' + esc(m.cuerpo.split('\n')[0]) + '</div>' +
        '<div class="from">' + esc(quien) + '</div><span class="chip-olive">' + esc(nombreAlumno()) + '</span><span class="date">' + fShort(m.fecha) + '</span>' + (unread ? '<i class="udot"></i>' : '') + '</a>';
    }).join('');
    return '<div class="screen">' + topbar('Mensajes', { noBack: true, right: right, below: seg }) + '<div class="msgs">' + (html || empty('chat', 'No hay mensajes')) + '</div></div>' +
      '<a class="fab" href="#/nuevo" aria-label="Nuevo mensaje">' + icon('plus') + '</a>';
  };

  V.mensaje = function (r) {
    var m = S.mensajes.filter(function (x) { return x.id === r.id; })[0];
    if (!m) return '<div class="screen">' + topbar('Mensaje') + empty('chat', 'Mensaje no encontrado') + '</div>';
    if (!m.leido) { m.leido = true; save(); }
    var quien = m.carpeta === 'enviados' ? m.para : m.de;
    var thread = (m.hilo || []).map(function (h) { return '<div class="bubble ' + (h.de === 'yo' ? 'me' : 'them') + '">' + esc(h.texto) + '<small>' + fShort(h.fecha) + ' ' + fTime(h.fecha) + '</small></div>'; }).join('');
    var reply = m.carpeta === 'recibidos' && !m.noResponder ?
      '<form data-form="responder" data-id="' + m.id + '" class="mt"><div class="field"><label for="rp">Responder</label><textarea class="input" id="rp" name="texto" required placeholder="Escribe tu respuesta"></textarea></div><button class="btn" type="submit">' + icon('send') + 'Enviar respuesta</button></form>' :
      (m.noResponder ? '<div class="note">' + icon('info') + '<span>Este mensaje no admite respuesta.</span></div>' : '');
    return '<div class="screen">' + topbar('Mensaje') + '<div class="msg-detail"><h2>' + esc(m.asunto) + '</h2>' +
      '<div class="msg-meta"><span class="avatar">' + iniciales(quien) + '</span><div class="who"><b>' + (m.carpeta === 'enviados' ? 'Para: ' : '') + esc(quien) + '</b><span>' + esc(m.cargo || '') + (m.cargo ? ' · ' : '') + fShort(m.fecha) + ' ' + fTime(m.fecha) + '</span></div></div>' +
      '<span class="chip-olive">' + esc(nombreAlumno()) + '</span>' +
      '<div class="msg-body">' + esc(m.cuerpo) + '</div>' + (thread ? '<div class="thread">' + thread + '</div>' : '') + reply + '</div></div>';
  };

  function destinatarios() {
    var list = [{ v: 'tutor', n: S.matricula.tutor, c: 'Tutor/a' }];
    var seen = {};
    Object.keys(S.materias).forEach(function (k) { var p = S.materias[k].profe; if (p && !seen[p]) { seen[p] = 1; list.push({ v: 'p:' + p, n: p, c: 'Profesorado' }); } });
    list.push({ v: 'centro', n: 'Secretaría del centro', c: 'Centro' });
    return list;
  }
  V.nuevo = function (r) {
    var opts = destinatarios().map(function (d) { return '<option value="' + esc(d.v) + '"' + (r.q.para === d.v ? ' selected' : '') + '>' + esc(d.n) + ' (' + esc(d.c) + ')</option>'; }).join('');
    return '<div class="screen">' + topbar('Nuevo mensaje') + '<div class="block"><form data-form="nuevo" class="card p">' +
      '<div class="field"><span class="lab">Alumno/a</span><input class="input" value="' + esc(nombreAlumno()) + '" readonly></div>' +
      '<div class="field"><label for="nm-p">Destinatario</label><select class="input" id="nm-p" name="para">' + opts + '</select></div>' +
      '<div class="field"><label for="nm-a">Asunto</label><input class="input" id="nm-a" name="asunto" required maxlength="120"></div>' +
      '<div class="field"><label for="nm-t">Mensaje</label><textarea class="input" id="nm-t" name="texto" required></textarea></div>' +
      '<div class="field"><label class="file-btn">' + icon('clip') + '<span id="nm-fn">Adjuntar archivo</span><input type="file" data-change="file" data-target="nm-fn"></label></div>' +
      '<button class="btn" type="submit">' + icon('send') + 'Enviar</button></form></div></div>';
  };

  V.notificaciones = function () {
    var html = S.avisos.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).map(function (a) {
      return '<a class="msg' + (a.leido ? '' : ' unread') + '" href="#" data-action="aviso" data-id="' + a.id + '"><div class="subj">' + esc(a.titulo) + '</div><div class="prev">' + esc(a.texto) + '</div><span class="date">' + fShort(a.fecha) + '</span>' + (a.leido ? '' : '<i class="udot"></i>') + '</a>';
    }).join('');
    return '<div class="screen">' + topbar('Notificaciones') + '<div class="msgs">' + (html || empty('bell', 'No tienes notificaciones')) + '</div></div>';
  };

  V.centro = function () {
    var c = S.centro;
    return '<div class="screen">' + topbar('Centro') + '<div class="block"><div class="centro" style="margin:0">' +
      '<div class="centro-top"><span class="centro-ico">' + icon('school') + '</span><span class="centro-name">' + esc(c.nombre) + '<span class="muted" style="display:block;font-weight:400;font-size:15px">' + esc(c.tipo) + '</span></span></div>' +
      '<div style="padding:0 14px 12px"><div class="kv"><span>Dirección</span><span>' + esc(c.direccion) + '</span></div><div class="kv"><span>Teléfono</span><span>' + esc(c.telefono) + '</span></div><div class="kv"><span>Correo</span><span>' + esc(c.email) + '</span></div></div>' +
      '<div class="btn-pair"><button class="btn-out" data-action="llamar">' + icon('phone') + 'Llamar</button><a class="btn-out" href="#/nuevo?para=centro">' + icon('mail') + 'Contactar</a></div></div></div></div>';
  };

  /* ------------------------------------------------------ Acceso (PIN) */
  var pinBuf = '', pinShowLast = false, pinTimer = null, pinBusy = false;
  function viewPin() {
    var dots = ''; for (var i = 0; i < 4; i++) dots += '<i></i>';
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(function (k) {
      if (!k) return '<span></span>';
      if (k === 'del') return '<button data-action="pin" data-k="del" aria-label="Borrar">' + BACKSPACE_SVG + '</button>';
      return '<button data-action="pin" data-k="' + k + '">' + k + '</button>';
    }).join('');
    return '<div class="login">' +
      '<div class="login-head">' + LOGO + '<h1>' + saludo() + ', ' + esc(S.usuario.nombre) + '</h1></div>' +
      '<a class="switch-user" href="#/acceso">' + icon('user') + 'Cambiar de usuario</a>' +
      '<p class="pin-prompt">Introduce tu código PIN para poder acceder</p>' +
      '<div class="pin-dots" id="pindots">' + dots + '</div>' +
      '<div class="pin-spacer"></div>' +
      '<hr class="pin-sep"><div class="keypad">' + keys + '</div>' +
      '<button class="finger" data-action="huella">' + icon('fingerprint') + 'Acceder con huella</button></div>';
  }
  function viewAcceso() {
    return '<div class="login"><div class="login-head"><img src="img/logo.svg" alt=""><h1>Acceso a iPasen</h1></div>' +
      '<form class="login-form" data-form="login">' +
        '<div class="field"><label for="lg-u">Usuario</label><input class="input" id="lg-u" name="u" autocomplete="off" autocapitalize="none" required></div>' +
        '<div class="field"><label for="lg-p">Contraseña</label><input class="input" id="lg-p" name="p" type="password" autocomplete="off" required></div>' +
        '<p class="pin-error" id="lgerr"></p>' +
        '<button class="btn" type="submit">Entrar</button>' +
        '<p class="demo-hint"><a class="link" href="#/pin" data-replace="1">Volver al acceso con PIN</a></p>' +
      '</form></div>';
  }
  /* Igual que la app real: el número se ve un momento y luego pasa a "*" */
  function updatePinDots() {
    var el = $('#pindots'); if (!el) return;
    Array.prototype.forEach.call(el.children, function (d, i) {
      var on = i < pinBuf.length;
      d.className = on ? 'on' : '';
      d.innerHTML = !on ? '' : (i === pinBuf.length - 1 && pinShowLast ? esc(pinBuf[i]) : '<span class="ast">*</span>');
    });
  }
  function pinKey(k) {
    if (pinBusy) return;
    clearTimeout(pinTimer);
    if (k === 'del') { pinBuf = pinBuf.slice(0, -1); pinShowLast = false; updatePinDots(); return; }
    if (pinBuf.length >= 4) return;
    pinBuf += k; pinShowLast = true; updatePinDots();
    pinTimer = setTimeout(function () { pinShowLast = false; updatePinDots(); }, 350);
    if (pinBuf.length === 4) {
      pinBusy = true;
      setTimeout(function () {
        pinShowLast = false; updatePinDots();
        setTimeout(function () {
          pinBusy = false;
          if (pinBuf === String(S.usuario.pin)) { pinBuf = ''; unlock(); }
          else { pinBuf = ''; updatePinDots(); }
        }, 250);
      }, 350);
    }
  }
  function unlock() {
    setUnlocked(true);
    var r = parseHash();
    if (r.name === 'acceso' || r.name === 'pin') go('inicio', true);
    render();
  }

  /* ========================================================= Render */
  var lastPath = null;
  function render() {
    closeSheet(true);
    var r = parseHash();
    var app = $('#app');
    if (!unlocked) {
      app.innerHTML = r.name === 'acceso' ? viewAcceso() : viewPin();
      window.scrollTo(0, 0);
      return;
    }
    var fn = V[r.name] || V.inicio;
    var tab = TAB[r.name] || PADRE[r.name] || 'inicio';
    /* Igual que en la app real: la barra inferior solo sale en las 4 pantallas principales */
    var conNav = ['inicio', 'alumnado', 'agenda', 'mensajes'].indexOf(r.name) >= 0 || !V[r.name];
    app.innerHTML = fn(r) + (conNav ? nav(tab) : '');
    app.classList.toggle('sin-nav', !conNav);
    var path = r.name + '/' + (r.id || '');
    if (path !== lastPath) window.scrollTo(0, 0);
    lastPath = path;
    afterRender(r);
  }
  function afterRender(r) {
    ['hpager', 'cpager'].forEach(function (id) { var p = document.getElementById(id); if (p) setupPager(p, r); });
    onScroll();
    if (r.name === 'agenda' && r.q.d && r.q.go === '1') scrollAgendaTo(r.q.d);
  }

  /* La pastilla sigue al carrusel mientras se desliza (como en la app real) */
  function setupPager(pager, r) {
    var tabsEl = document.getElementById(pager.id + '-tabs');
    var ind = tabsEl.querySelector('.tab-ind');
    var tabs = tabsEl.querySelectorAll('.tab2');
    var param = pager.id === 'hpager' ? 'dia' : 'ev';
    var values = pager.id === 'hpager' ? DKEYS : Object.keys(S.calificaciones);
    var last = -1, settleT;
    function paint() {
      var w = pager.clientWidth || 1, f = Math.max(0, Math.min(tabs.length - 1, pager.scrollLeft / w));
      var i0 = Math.floor(f), i1 = Math.min(i0 + 1, tabs.length - 1), t = f - i0;
      var a = tabs[i0], b = tabs[i1];
      var left = a.offsetLeft + (b.offsetLeft - a.offsetLeft) * t, width = a.offsetWidth + (b.offsetWidth - a.offsetWidth) * t;
      ind.style.transform = 'translateX(' + left + 'px)';
      ind.style.width = width + 'px';
      ind.style.opacity = String(1 - 0.55 * Math.sin(Math.PI * t));
      var cur = Math.round(f);
      if (cur !== last) { Array.prototype.forEach.call(tabs, function (tb, k) { tb.classList.toggle('on', k === cur); }); last = cur; }
      tabsEl.scrollLeft = left + width / 2 - tabsEl.clientWidth / 2;
      clearTimeout(settleT);
      settleT = setTimeout(function () {
        var q = {}; q[param] = values[cur];
        try { history.replaceState(history.state, '', '#/' + r.name + qs(q)); } catch (e) {}
      }, 150);
    }
    var start = +pager.getAttribute('data-active') || 0;
    pager.style.scrollBehavior = 'auto';
    pager.scrollLeft = start * pager.clientWidth;
    pager.style.scrollBehavior = '';
    paint();
    pager.addEventListener('scroll', function () { requestAnimationFrame(paint); }, { passive: true });
    window.onresize = function () { pager.scrollLeft = last * pager.clientWidth; paint(); };
  }
  function scrollAgendaTo(d) {
    var heads = document.querySelectorAll('.ag-day');
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getAttribute('data-date') >= d) {
        var y = heads[i].getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: y, behavior: 'smooth' });
        return;
      }
    }
  }
  /* Alumnado: al bajar, la tarjeta sube, se encoge y se queda fija arriba */
  function onScroll() {
    var wrap = $('#swrap'), card = $('#scard');
    if (!wrap || !card) return;
    var TOP = 10, FULL = 103, MIN = 42;
    var rect = wrap.getBoundingClientRect();
    var d = TOP - rect.top;
    if (d <= 0) {
      card.classList.remove('fixed'); card.style.cssText = '';
      return;
    }
    var h = Math.max(MIN, FULL - d), p = Math.min(1, d / (FULL - MIN));
    card.classList.add('fixed');
    card.style.top = TOP + 'px'; card.style.left = rect.left + 'px'; card.style.width = rect.width + 'px'; card.style.right = 'auto';
    card.style.height = h + 'px';
    card.style.setProperty('--ph', (70 - 38 * p) + 'px');
    card.style.setProperty('--op', String(Math.max(0, 1 - p * 2.2)));
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------- Hoja y aviso */
  function openSheet(title, body) {
    var root = $('#sheet');
    root.innerHTML = '<div class="bd" data-action="close-sheet"></div><div class="sh" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="sh-handle"></div>' +
      '<div class="sh-head"><h3>' + esc(title) + '</h3><button class="icon-btn" data-action="close-sheet" aria-label="Cerrar">' + icon('x') + '</button></div><div class="sh-body">' + body + '</div></div>';
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('open'); }); });
    document.body.classList.add('no-scroll');
  }
  function closeSheet(instant) {
    var root = $('#sheet');
    if (!root.classList.contains('open') && !root.innerHTML) return;
    root.classList.remove('open');
    document.body.classList.remove('no-scroll');
    if (instant) root.innerHTML = ''; else setTimeout(function () { if (!root.classList.contains('open')) root.innerHTML = ''; }, 260);
  }
  var toastT;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ========================================================= Acciones */
  var A = {};
  A.back = function () {
    if (history.state && history.state.inApp) history.back();
    else go(PADRE[parseHash().name] || 'inicio', true);
  };
  A['close-sheet'] = function () { closeSheet(); };
  A.tab = function (el) {
    var pager = document.getElementById(el.getAttribute('data-pager'));
    if (pager) pager.scrollTo({ left: +el.getAttribute('data-i') * pager.clientWidth, behavior: 'smooth' });
  };
  A.toggle = function (el) {
    var t = document.getElementById(el.getAttribute('data-target'));
    var open = !t.classList.contains('open');
    t.classList.toggle('open', open); el.setAttribute('aria-expanded', open ? 'true' : 'false');
  };
  A.pin = function (el) { pinKey(el.getAttribute('data-k')); };
  A.huella = function () { toast('Lector de huella no disponible en esta versión'); };
  A.logout = function () { setUnlocked(false); go('inicio', true); render(); };
  A.reset = function () {
    openSheet('Restablecer datos', '<p class="muted">Se borrarán los cambios hechos en la demo (faltas justificadas, mensajes enviados, firmas...) y se volverá a los datos iniciales.</p><div class="btns"><button class="btn sec" data-action="close-sheet">Cancelar</button><button class="btn" data-action="reset-ok">Restablecer</button></div>');
  };
  A['reset-ok'] = function () { S = fresh(); save(); render(); toast('Datos restablecidos'); };
  A.llamar = function () {
    openSheet('Llamar al centro', '<div class="kv"><span>' + esc(S.centro.nombre) + '</span><span>' + esc(S.centro.telefono) + '</span></div><div class="note">' + icon('info') + '<span>Es una demo: el teléfono es de ejemplo y no se realiza ninguna llamada.</span></div><div class="btns"><button class="btn" data-action="close-sheet">Aceptar</button></div>');
  };
  A.novedad = function (el) {
    var n = (S.novedades || []).filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!n) return;
    openSheet(n.titulo, '<img src="' + esc(n.imagen) + '" alt="" style="width:100%;border-radius:8px;display:block">' +
      '<div class="kv"><span>Publicado</span><span>' + fDate(n.fecha) + '</span></div><div class="kv"><span>Centro</span><span>' + esc(n.centro) + '</span></div>');
  };
  A.copiar = function (el) {
    var v = el.getAttribute('data-v');
    try { navigator.clipboard.writeText(v).then(function () { toast('Usuario copiado'); }, function () { toast(v); }); } catch (e) { toast(v); }
  };

  A.materia = function (el) {
    var m = mat(el.getAttribute('data-m')), i = +el.getAttribute('data-i'), t = S.tramos[i];
    openSheet(m.nombre, '<div class="kv"><span>Día</span><span>' + DNOMBRE[el.getAttribute('data-dia')] + '</span></div><div class="kv"><span>Hora</span><span>' + t.ini + ' - ' + t.fin + '</span></div><div class="kv"><span>Profesor/a</span><span>' + esc(m.profe) + '</span></div><div class="kv"><span>Unidad</span><span>' + esc(S.matricula.unidad) + '</span></div>' +
      '<div class="btns"><a class="btn sec" href="#/nuevo?para=' + encodeURIComponent('p:' + m.profe) + '">' + icon('chatPlus') + 'Escribir al profesor/a</a></div>');
  };
  A.nota = function (el) {
    var c = el.getAttribute('data-m'), ev = el.getAttribute('data-ev'), m = mat(c), n = S.calificaciones[ev][c];
    openSheet(ev, '<div style="display:flex;gap:14px;align-items:center;margin-bottom:6px"><span class="cgrade' + (n == null ? ' none' : (n < 5 ? ' ko' : '')) + '">' + (n == null ? '-' : n) + '</span><b style="font-size:18px">' + esc(m.nombre) + '</b></div>' +
      '<div class="kv"><span>Profesor/a</span><span>' + esc(m.profe) + '</span></div>' +
      '<div class="kv"><span>Calificación</span><span>' + (n == null ? 'Sin calificar' : n + (n >= 5 ? ' (superado)' : ' (no superado)')) + '</span></div>');
  };
  A.actividad = function (el) {
    var a = S.actividades.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0]; if (!a) return;
    var m = mat(a.m);
    openSheet(a.tipo, '<b style="font-size:18px;display:block;margin-bottom:6px">' + esc(a.titulo) + '</b>' +
      '<div class="kv"><span>Módulo</span><span>' + esc(m.nombre) + '</span></div><div class="kv"><span>Profesor/a</span><span>' + esc(m.profe) + '</span></div>' +
      '<div class="kv"><span>Fecha</span><span>' + fDate(a.fecha) + '</span></div><div class="kv"><span>Nota</span><span>' + (a.nota != null ? String(a.nota).replace('.', ',') : 'Pendiente de calificar') + '</span></div>' +
      (a.descripcion ? '<p class="mt muted">' + esc(a.descripcion) + '</p>' : ''));
  };
  A.justificar = function (el) {
    var d = el.getAttribute('data-fecha');
    var pend = faltasPendientes().filter(function (f) { return !d || f.fecha === d; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var checks = pend.map(function (f) { return '<label class="check"><input type="checkbox" name="ids" value="' + f.id + '" checked> ' + esc(fShort(f.fecha)) + ' · ' + tramoTxt(f.tramo) + ' · ' + esc(mat(materiaFalta(f)).nombre) + '</label>'; }).join('');
    openSheet('Justificar faltas', '<form data-form="justificar">' + checks +
      '<div class="field"><label for="jf-m">Motivo</label><select class="input" id="jf-m" name="motivo"><option>Enfermedad</option><option>Cita médica</option><option>Asunto familiar</option><option>Deber inexcusable</option><option>Otro</option></select></div>' +
      '<div class="field"><label for="jf-o">Observaciones</label><textarea class="input" id="jf-o" name="obs" style="min-height:90px"></textarea></div>' +
      '<div class="field"><label class="file-btn">' + icon('clip') + '<span id="jf-fn">Adjuntar justificante</span><input type="file" data-change="file" data-target="jf-fn"></label></div>' +
      '<button class="btn" type="submit">Enviar justificación</button></form>');
  };
  A.autorizar = function (el) {
    var id = el.getAttribute('data-id'), v = el.getAttribute('data-v');
    var a = S.autorizaciones.filter(function (x) { return x.id === id; })[0];
    openSheet(v === 'Autorizada' ? 'Autorizar' : 'No autorizar', '<p><b>' + esc(a.titulo) + '</b></p><p class="muted mt">¿Confirmas tu respuesta? No se podrá cambiar desde la aplicación.</p>' +
      '<div class="btns"><button class="btn sec" data-action="close-sheet">Cancelar</button><button class="btn" data-action="autorizar-ok" data-id="' + id + '" data-v="' + v + '">Confirmar</button></div>');
  };
  A['autorizar-ok'] = function (el) {
    var a = S.autorizaciones.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
    a.estado = el.getAttribute('data-v'); a.respuesta = hoy(); save(); render(); toast('Respuesta enviada');
  };
  A.doc = function (el) {
    var d = S.firmas.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
    var pend = d.estado === 'Pendiente';
    openSheet(d.titulo, '<div class="card p" style="background:#f4f4f2;color:#222"><b>' + esc(d.titulo) + '</b><p style="margin-top:8px;font-size:14px;line-height:1.5">' + esc(S.centro.nombre) + ' · Curso ' + esc(S.matricula.anio) + '<br>Alumno/a: ' + esc(S.usuario.nombre + ' ' + S.usuario.apellidos) + '<br>Unidad: ' + esc(S.matricula.unidad) + '</p><p style="margin-top:8px;font-size:13px;color:#666">Documento de ejemplo para la demostración.</p></div>' +
      (pend ? '<form data-form="firmar" data-id="' + d.id + '" class="mt"><label class="check"><input type="checkbox" name="ok" required> He leído el documento y estoy conforme</label><button class="btn" type="submit">' + icon('firma') + 'Firmar</button></form>'
        : '<div class="note">' + icon('check') + '<span>Firmado el ' + fDate(d.firmado || d.fecha) + '</span></div>'));
  };
  A.selday = function (el) {
    var r = parseHash(), d = el.getAttribute('data-d');
    go('agenda' + qs({ m: d.slice(0, 7), d: d, c: r.q.c, go: '1' }), true);
  };
  A.hoy = function () { var r = parseHash(); go('agenda' + qs({ d: hoy(), m: hoy().slice(0, 7), c: r.q.c, go: '1' }), true); };
  A.collapse = function () { var r = parseHash(); go('agenda' + qs({ m: r.q.m, d: r.q.d, c: r.q.c === '1' ? '' : '1' }), true); };
  A.filtros = function () {
    var f = S.filtros;
    var rows = [['festivo', 'Festivos y días no lectivos'], ['actividad', 'Actividades evaluables'], ['evaluacion', 'Sesiones de evaluación'], ['centro', 'Eventos del centro'], ['tutoria', 'Tutorías']].map(function (x) {
      return '<label class="check"><input type="checkbox" name="' + x[0] + '"' + (f[x[0]] !== false ? ' checked' : '') + '> ' + x[1] + '</label>';
    }).join('');
    openSheet('Filtrar agenda', '<form data-form="filtros">' + rows + '<button class="btn" type="submit">Aplicar</button></form>');
  };
  A['filtro-msg'] = function () {
    var r = parseHash(), f = r.q.f || 'todos';
    openSheet('Filtrar mensajes', [['todos', 'Todos'], ['noleidos', 'No leídos'], ['leidos', 'Leídos']].map(function (x) {
      return '<a class="row" href="#/mensajes' + qs({ tab: r.q.tab, f: x[0] }) + '" data-replace="1"><div class="main"><div class="t">' + x[1] + '</div></div>' + (f === x[0] ? icon('check') : '') + '</a>';
    }).join(''));
  };
  A.aviso = function (el) {
    var a = S.avisos.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
    a.leido = true; save();
    if (a.enlace) go(a.enlace); else render();
  };

  /* ===================================================== Formularios */
  var F = {};
  F.login = function (form, fd) {
    if (String(fd.get('u')).trim() === S.usuario.usuario && fd.get('p') === S.usuario.clave) unlock();
    else $('#lgerr').textContent = 'Usuario o contraseña incorrectos';
  };
  F.justificar = function (form, fd) {
    var ids = fd.getAll('ids');
    if (!ids.length) { toast('Selecciona al menos una falta'); return; }
    S.faltas.forEach(function (f) { if (ids.indexOf(f.id) >= 0) f.justif = { motivo: fd.get('motivo'), obs: fd.get('obs'), fecha: hoy() }; });
    save(); render(); toast('Justificación enviada al tutor/a');
  };
  F.comunicar = function (form, fd) {
    var horas = fd.get('todo') ? 'Toda la jornada' : fd.getAll('tramo').map(function (i) { return (+i + 1) + 'ª'; }).join(', ') + ' hora';
    if (!fd.get('todo') && !fd.getAll('tramo').length) { toast('Elige las horas de la ausencia'); return; }
    S.comunicadas = S.comunicadas || [];
    S.comunicadas.push({ fecha: fd.get('fecha'), horas: horas, motivo: fd.get('motivo'), obs: fd.get('obs') });
    save(); render(); toast('Falta comunicada al tutor/a');
  };
  F.tutoria = function (form, fd) {
    S.citas = S.citas || [];
    S.citas.push({ fecha: fd.get('fecha'), modalidad: fd.get('modalidad'), motivo: fd.get('motivo'), estado: 'Solicitada' });
    save(); render(); toast('Tutoría solicitada');
  };
  F.nuevo = function (form, fd) {
    var v = fd.get('para'), d = destinatarios().filter(function (x) { return x.v === v; })[0];
    S.mensajes.push({ id: 'e' + Date.now(), carpeta: 'enviados', leido: true, fecha: hoy() + 'T' + new Date().toTimeString().slice(0, 5), para: d.n, cargo: d.c, asunto: fd.get('asunto'), cuerpo: fd.get('texto') });
    save(); toast('Mensaje enviado'); go('mensajes?tab=enviados', true);
  };
  F.responder = function (form, fd) {
    var m = S.mensajes.filter(function (x) { return x.id === form.getAttribute('data-id'); })[0];
    m.hilo = m.hilo || []; m.hilo.push({ de: 'yo', fecha: hoy() + 'T' + new Date().toTimeString().slice(0, 5), texto: fd.get('texto') });
    save(); render(); toast('Respuesta enviada');
  };
  F.firmar = function (form) {
    var d = S.firmas.filter(function (x) { return x.id === form.getAttribute('data-id'); })[0];
    d.estado = 'Firmado'; d.firmado = hoy(); save(); render(); toast('Documento firmado');
  };
  F.filtros = function (form, fd) {
    ['festivo', 'actividad', 'evaluacion', 'centro', 'tutoria'].forEach(function (k) { S.filtros[k] = !!fd.get(k); });
    save(); render();
  };

  var C = {};
  C.mes = function (el) { var r = parseHash(); go('agenda' + qs({ m: el.value, d: el.value + '-01', c: r.q.c }), true); };
  C.file = function (el) { var t = document.getElementById(el.getAttribute('data-target')); if (t) t.textContent = el.files[0] ? el.files[0].name : 'Adjuntar archivo'; };
  C.todo = function (el) { var t = $('#cf-tramos'); if (t) t.style.display = el.checked ? 'none' : 'block'; };

  /* ================================================== Delegación */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (el && A[el.getAttribute('data-action')]) { e.preventDefault(); A[el.getAttribute('data-action')](el, e); return; }
    var a = e.target.closest('a[data-replace]');
    if (a) { e.preventDefault(); replaceHash(a.getAttribute('href')); }
  });
  document.addEventListener('pointerdown', function (e) {
    var btn = e.target.closest('.keypad button');
    if (!btn) return;
    var r = btn.getBoundingClientRect();
    var rp = document.createElement('span');
    rp.className = 'ripple';
    rp.style.setProperty('--dx', (e.clientX - (r.left + r.width / 2)) + 'px');
    rp.style.setProperty('--dy', (e.clientY - (r.top + r.height / 2)) + 'px');
    btn.appendChild(rp);
    function end() { rp.classList.add('out'); setTimeout(function () { rp.remove(); }, 650); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); }
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    var fn = F[f.getAttribute('data-form')];
    if (fn) fn(f, new FormData(f));
  });
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-change]');
    if (el && C[el.getAttribute('data-change')]) C[el.getAttribute('data-change')](el, e);
  });
  document.addEventListener('keydown', function (e) {
    if (unlocked || !$('#pindots')) return;
    if (/^[0-9]$/.test(e.key)) pinKey(e.key);
    else if (e.key === 'Backspace') pinKey('del');
  });

  /* Historial: marcar las entradas creadas dentro de la app para que
     el botón "atrás" de la cabecera sepa si puede volver. */
  window.addEventListener('hashchange', function () {
    if (history.state === null) { try { history.replaceState({ inApp: true }, ''); } catch (e) {} }
    render();
  });

  /* ======================================================== Arranque */
  load();
  try { if (!history.state) history.replaceState({ root: true }, ''); } catch (e) {}
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
