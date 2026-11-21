// Todo Derecho Vecino. Rediseño de noviembre de 2026 (docs/rediseno-2026-11.md).
// Sin cambios en el backend: el sitio manda el mismo pedido a Cloud Run y ordena en el navegador
// el HTML que devuelve el modelo.
(function () {
    'use strict';

    var CLOUD_RUN_SERVICE_URL = 'https://tdv-rag-app-693380294336.us-central1.run.app/';
    // var CLOUD_RUN_SERVICE_URL = 'http://localhost:8080'; // Para probar en local
    var LIMITE_MS = 180000; // Corta la espera a los 3 minutos
    var LOGO = 'images/tdv_logo_96.jpg';
    var TITULO = 'Todo Derecho Vecino';
    var BOLETIN = 'https://boletinjudicial.bandatos.org/';

    // ── Medición (GTM, GA4). Ningún evento lleva el texto de la consulta. ──
    window.dataLayer = window.dataLayer || [];
    function medir(evento, datos) {
        window.dataLayer.push(Object.assign({ event: evento }, datos || {}));
    }

    function $(sel, raiz) { return (raiz || document).querySelector(sel); }
    function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function guardar(tipo, clave, valor) {
        try { window[tipo].setItem(clave, JSON.stringify(valor)); } catch (e) {}
    }
    function leer(tipo, clave) {
        try { return JSON.parse(window[tipo].getItem(clave)); } catch (e) { return null; }
    }
    function sonar() {
        try {
            var ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(660, ac.currentTime);
            o.frequency.setValueAtTime(880, ac.currentTime + 0.09);
            g.gain.setValueAtTime(0.06, ac.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.25);
            o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.26);
        } catch (e) {}
    }

    // ── Guías ──
    var GUIAS = {
        '311': {
            titulo: 'Denunciar en el 311 (SUAC)',
            corto: 'Ruido, locales, servicios. Necesita una cuenta.',
            enRespuesta: 'Quejas a la Alcaldía: ruido, locales, obras. Necesita una cuenta.',
            sitio: 'https://311locatel.cdmx.gob.mx/', boton: 'Abrir el sitio del 311', dominio: '311locatel.cdmx.gob.mx',
            necesita: [
                'Un correo y un celular para crear su cuenta.',
                'La dirección exacta del lugar.',
                'La descripción del problema. Si hizo una consulta, cópiela de su respuesta.',
                'Fotos o PDF (opcional, recomendado).'
            ],
            pasos: [
                ['photo_4918166754756857275_y.jpg', 'Entre a <b>311locatel.cdmx.gob.mx</b> y toque <b>Iniciar reporte SUAC</b>.', 'Página de inicio del 311 con el botón Iniciar reporte SUAC'],
                ['photo_4918166754756857274_z.jpg', 'Inicie sesión con su correo y contraseña. Si no tiene cuenta, toque <b>Crear cuenta</b>.', 'Formulario de inicio de sesión del 311'],
                ['photo_4918166754756857273_y.jpg', 'Elija si quiere recibir el código de seguridad por correo o por mensaje, y escríbalo.', 'Pantalla para elegir correo o SMS para el código'],
                ['photo_4918166754756857272_x.jpg', 'Escriba la <b>dirección de los hechos</b>: dónde pasa el problema, no su domicilio.', 'Formulario de dirección de los hechos'],
                ['photo_4918166754756857271_y.jpg', 'En la <b>descripción del problema</b> pegue el texto que copió de su respuesta.', 'Campo de descripción del problema'],
                ['photo_4918166754756857270_z.jpg', 'Suba fotos o PDF si los tiene, acepte compartir los datos con las autoridades y toque <b>Enviar reporte</b>.', 'Final del formulario con el botón Enviar reporte'],
                ['photo_4918166754756857269_z.jpg', 'Le muestra su <b>folio</b>. Guárdelo en Mis trámites para darle seguimiento.', 'Confirmación del reporte con el número de folio']
            ]
        },
        'paot': {
            titulo: 'Denunciar en la PAOT',
            corto: 'Obras, uso de suelo, medio ambiente.',
            enRespuesta: 'Obras, uso de suelo y daños al ambiente o a su casa.',
            sitio: 'https://paot.org.mx/denunciantes/inicia-tu-denuncia.php', boton: 'Abrir el sitio de la PAOT', dominio: 'paot.org.mx',
            necesita: [
                'Sus datos de contacto y su domicilio.',
                'La dirección exacta de los hechos.',
                'La descripción del problema. Si hizo una consulta, cópiela de su respuesta.'
            ],
            pasos: [
                ['photo_4918166754756857279_y.jpg', 'Entre a la página de denuncias de la PAOT y llene el tema, sus datos de contacto, su domicilio y la <b>dirección de los hechos</b>. En la <b>descripción</b>, pegue el texto de su denuncia. Los campos con asterisco rojo son obligatorios.', 'Formulario de denuncia de la PAOT'],
                ['photo_4918166754756857277_y.jpg', 'Al final, elija si quiere que sus datos sean confidenciales, lea el aviso de privacidad y toque <b>Enviar</b>.', 'Final del formulario de la PAOT con la opción de confidencialidad'],
                ['photo_4918166754756857276_y.jpg', 'Le llega un correo con su <b>folio</b>. Guárdelo en Mis trámites para darle seguimiento.', 'Correo de confirmación de la PAOT con el folio']
            ]
        },
        'local-sin-permiso': {
            titulo: 'Plan para un local sin permiso',
            corto: 'De las pruebas al amparo, en seis pasos.',
            necesita: [
                'La dirección del local y desde cuándo opera.',
                'Tiempo para juntar pruebas durante varias semanas.',
                'Si puede, otras personas vecinas afectadas.'
            ],
            plan: [
                ['Defina el conflicto', ['Ubique el hecho: funcionamiento irregular, ruido o riesgos de seguridad.', 'Determine la consecuencia: la violación del uso de suelo o la omisión de la autoridad.', 'Escriba qué pasa, por qué es ilegal y si busca la clausura o una sanción.']],
                ['Reúna pruebas', ['Fotos y videos con fecha y hora, y el uso de suelo permitido del predio.', 'Declaraciones de otras personas afectadas.', 'Mediciones de ruido con una app o informes de impacto vecinal.', 'Una bitácora: anote cada día la fecha, la hora y lo que pasó.']],
                ['Elija la vía', ['Administrativa: denuncia ante la Alcaldía para pedir inspecciones de protección civil y de uso de suelo, y la clausura. Lleve su identificación, el relato de los hechos y firmas de vecinos.', 'Civil o penal: demanda porque le impiden disfrutar de su casa, o denuncia penal si hay un riesgo grave.']],
                ['Arme su estrategia', ['Separe lo que no se discute (que el local opera) de lo que sí (si tiene licencias).', 'Apóyese en el derecho a la tranquilidad del hogar y en lo que la autoridad está obligada a hacer.', 'Muestre que la afectación es continua, documentada y colectiva.']],
                ['Presente ante la autoridad', ['Entregue el expediente completo, con las pruebas desde el inicio.', 'Pida su folio por escrito y dé seguimiento, también en persona.']],
                ['Si la autoridad no actúa', ['Puede ir al juicio de amparo por omisión, con sus acuses sellados, las pruebas de la afectación y mapas oficiales.', 'Junte firmas, mande cartas conjuntas y pida reuniones con jefes de verificación o con la policía.', 'Revise qué autoridades respondieron, complete las pruebas y tenga el expediente listo para ir a juicio.']]
            ]
        }
    };
    function imagen(f) { return 'images/' + f; }

    $$('[data-lista-guias]').forEach(function (ul) {
        ul.innerHTML = Object.keys(GUIAS).map(function (k) {
            return '<li><a href="#/guias/' + k + '"><b>' + esc(GUIAS[k].titulo) + '</b><small>' + esc(GUIAS[k].corto) + '</small></a></li>';
        }).join('');
    });

    // Pasos con Anterior y Siguiente. Sirve para la página de la guía y para abrirlos dentro de la respuesta.
    function pasos(caja, k, opciones) {
        var g = GUIAS[k], i = 0, enLinea = opciones && opciones.enLinea;
        caja.innerHTML =
            '<div class="pasos-cab"><span aria-live="polite"></span><span>' + esc(g.dominio) + '</span></div>' +
            '<div class="paso"></div>' +
            '<div class="paso-nav"><button type="button" class="boton sec">Anterior</button><button type="button" class="boton">Siguiente</button></div>' +
            '<div' + (enLinea ? '' : ' class="fijo-abajo"') + '><a class="boton ancho sec" target="_blank" rel="noopener" href="' + g.sitio + '">' + esc(g.boton) + ' ↗</a></div>';
        var cuenta = $('.pasos-cab span', caja), cuerpo = $('.paso', caja), bs = $$('.paso-nav button', caja);
        function pintar() {
            var x = g.pasos[i], ultimo = i === g.pasos.length - 1;
            cuenta.textContent = 'Paso ' + (i + 1) + ' de ' + g.pasos.length;
            cuerpo.innerHTML = '<p>' + x[1] + '</p><img src="' + imagen(x[0]) + '" alt="' + esc(x[2]) + '" loading="lazy">';
            bs[0].disabled = i === 0;
            bs[1].textContent = ultimo ? 'Anotar mi folio' : 'Siguiente';
        }
        bs[0].addEventListener('click', function () { if (i > 0) { i--; pintar(); } });
        bs[1].addEventListener('click', function () {
            if (i < g.pasos.length - 1) { i++; pintar(); }
            else { folioPendiente = k === 'paot' ? 'PAOT' : '311 (SUAC)'; location.hash = '#/mis-tramites'; }
        });
        pintar();
    }

    function pintarGuia(k) {
        var g = GUIAS[k];
        $('#t-guia').textContent = g.titulo;
        var det = $('#guia-necesita');
        $('summary', det).textContent = 'Antes de empezar necesita (' + g.necesita.length + ')';
        $('ul', det).innerHTML = g.necesita.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
        det.open = false;
        var caja = $('#guia-pasos');
        if (g.plan) {
            caja.innerHTML = '<ol class="plan">' + g.plan.map(function (p) {
                return '<li><b>' + esc(p[0]) + '</b><ul>' + p[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></li>';
            }).join('') + '</ol><p class="nota">Para presentar la denuncia: <a href="#/guias/311">311 (SUAC)</a> o <a href="#/guias/paot">PAOT</a>.</p>';
        } else {
            pasos(caja, k);
        }
    }

    // ── Mis trámites (solo en este navegador) ──
    var tramites = leer('localStorage', 'tdv-tramites') || [];
    var folioPendiente = null;
    function pintarTramites() {
        var cont = $('#lista-tramites');
        if (!tramites.length) {
            cont.innerHTML = '<div class="vacio"><p><b>Todavía no anotó ningún folio.</b></p><p>Cuando presente una denuncia, anote aquí el folio para no perderlo. Se guarda solo en este navegador.</p></div>';
        } else {
            cont.innerHTML = tramites.map(function (t, n) {
                var url = t.aut === 'PAOT' ? 'https://paot.org.mx/' : (t.aut === '311 (SUAC)' ? 'https://311locatel.cdmx.gob.mx/' : '');
                return '<article class="tarjeta tramite"><div><div class="nota" style="margin:0">' + esc(t.aut) + ' · ' + esc(t.fecha) + '</div><div class="folio">' + esc(t.folio) + '</div></div>' +
                    '<div class="acciones">' + (url ? '<a class="boton sec chico" href="' + url + '" target="_blank" rel="noopener">Consultar ↗</a>' : '') +
                    '<button type="button" class="boton-texto" data-borrar="' + n + '" aria-label="Borrar el folio ' + esc(t.folio) + '">Borrar</button></div></article>';
            }).join('');
        }
        var c = $('#contador');
        c.textContent = tramites.length;
        c.hidden = !tramites.length;
    }
    $('#lista-tramites').addEventListener('click', function (e) {
        var b = e.target.closest('[data-borrar]');
        if (!b) return;
        tramites.splice(+b.getAttribute('data-borrar'), 1);
        guardar('localStorage', 'tdv-tramites', tramites);
        pintarTramites();
    });
    $('#form-folio').addEventListener('submit', function (e) {
        e.preventDefault();
        var campo = $('#folio-num'), f = campo.value.trim();
        if (!f) return;
        tramites.unshift({ aut: $('#folio-aut').value, folio: f, fecha: new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) });
        guardar('localStorage', 'tdv-tramites', tramites);
        campo.value = '';
        pintarTramites();
    });
    pintarTramites();

    // ── Procesar la respuesta del modelo ──
    var PERMITIDAS = { P: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, EM: 1, B: 1, I: 1, BR: 1 };
    function sanitizar(nodo) {
        var out = document.createDocumentFragment();
        Array.prototype.forEach.call(nodo.childNodes, function (c) {
            if (c.nodeType === 3) out.appendChild(document.createTextNode(c.textContent));
            else if (c.nodeType === 1) {
                if (PERMITIDAS[c.tagName]) {
                    var e = document.createElement(c.tagName.toLowerCase());
                    e.appendChild(sanitizar(c));
                    out.appendChild(e);
                } else if (!/^(SCRIPT|STYLE|TEMPLATE|IFRAME|OBJECT)$/.test(c.tagName)) {
                    out.appendChild(sanitizar(c));
                }
            }
        });
        return out;
    }
    // Frases que usa el modelo cuando no encuentra leyes para el caso (validadas el 19/11/2026)
    var VACIA = /no se encontr[oó] informaci[oó]n relevante|no contiene[n]? (art[ií]culos|disposiciones)|no (son|es) aplicables?|no podemos determinar/i;
    function procesar(raw) {
        raw = String(raw || '');
        // El backend agrega siempre el mismo párrafo que manda a la guía del 311
        var corte = raw.search(/Dependiendo (el|del) fundamento legal citado arriba/);
        if (corte > -1) raw = raw.slice(0, corte);
        raw = raw.replace(/\\"/g, '"').replace(/\\n/g, ' ').replace(/"\s*(<br\s*\/?>\s*)*$/i, '').trim();
        var cont = document.createElement('div');
        cont.appendChild(sanitizar(new DOMParser().parseFromString(raw, 'text/html').body));
        var aviso = '';
        var p0 = cont.querySelector('p');
        if (p0 && /^(Disclaimer|Descargo)/i.test(p0.textContent.trim())) {
            aviso = p0.textContent.trim().replace(/^(Disclaimer legal|Descargo de responsabilidad legal)\s*:\s*/i, '');
            p0.parentNode.removeChild(p0);
        }
        // Saca los saltos sueltos al principio
        while (cont.firstChild && (cont.firstChild.nodeName === 'BR' || (cont.firstChild.nodeType === 3 && !cont.firstChild.textContent.trim()))) cont.removeChild(cont.firstChild);
        var texto = cont.textContent, citas = [];
        function sumar(t) { t = t.replace(/\s+/g, ' ').trim(); if (t && citas.indexOf(t) < 0) citas.push(t); }
        $$('em', cont).forEach(function (e) { if (/Art[ií]culo/i.test(e.textContent)) sumar(e.textContent); });
        var re = /\((Ley [^()]*?Art[ií]culo[^()]*?)\)/g, m;
        while ((m = re.exec(texto))) sumar(m[1]);
        var guias = [];
        if (/PAOT|Procuradur[ií]a Ambiental/i.test(texto)) guias.push('paot');
        if (/Alcald[ií]a|311|SUAC|queja/i.test(texto)) guias.push('311');
        return { cont: cont, aviso: aviso, citas: citas, guias: guias, vacia: VACIA.test(texto), vacio: !texto.trim() };
    }

    // ── Conversación ──
    var chat = $('#chat'), composer = $('#composer'), compCampo = $('#composer-campo');
    var estado = 'libre', textoConsulta = '', controlador = null, inicio = 0, relojes = [], tituloAviso = false;
    function bajar(el) { (el || chat.lastElementChild || chat).scrollIntoView({ block: 'end', behavior: 'smooth' }); }
    function msgUsuario(t, editar) {
        var d = document.createElement('div');
        d.className = 'msg usuario';
        d.textContent = t;
        if (editar) {
            var a = document.createElement('a');
            a.href = '#/'; a.textContent = 'Editar';
            a.addEventListener('click', function () { $('#q-inicio').value = textoConsulta; });
            d.appendChild(a);
        }
        chat.appendChild(d); bajar(); return d;
    }
    function msgSistema(html) {
        var f = document.createElement('div');
        f.className = 'sis-fila';
        f.innerHTML = '<img src="' + LOGO + '" alt=""><div class="msg sistema">' + html + '</div>';
        chat.appendChild(f); bajar(); return $('.msg', f);
    }
    function bloquear(si, ph) {
        compCampo.disabled = si;
        $('button', composer).disabled = si;
        compCampo.placeholder = ph || 'Escriba aquí…';
    }
    function limpiarRelojes() { relojes.forEach(clearTimeout); relojes = []; }

    function iniciar(t) {
        if (controlador) controlador.abort();
        limpiarRelojes();
        chat.innerHTML = '';
        textoConsulta = t;
        try { sessionStorage.removeItem('tdv-consulta'); } catch (e) {}
        msgUsuario(t, true);
        if (t.split(/\s+/).filter(Boolean).length < 8) {
            estado = 'detalle';
            medir('tdv_texto_corto', { tdv_accion: 'pedido' });
            var m = msgSistema('<p><b>Cuéntenos un poco más:</b> qué pasa, dónde y desde cuándo. Con más detalle la respuesta es mejor.</p><div class="acciones"><button type="button" class="boton sec chico">Enviar así</button></div>');
            $('button', m).addEventListener('click', function () {
                this.disabled = true;
                medir('tdv_texto_corto', { tdv_accion: 'enviado' });
                consultar();
            });
            bloquear(false, 'Agregue más detalle…');
            compCampo.focus();
            return;
        }
        consultar();
    }

    composer.addEventListener('submit', function (e) {
        e.preventDefault();
        var t = compCampo.value.trim();
        if (!t || estado === 'esperando') return;
        compCampo.value = '';
        if (estado === 'detalle') {
            msgUsuario(t);
            textoConsulta += ' ' + t;
            medir('tdv_texto_corto', { tdv_accion: 'completado' });
            consultar();
        } else {
            iniciar(t);
        }
    });
    compCampo.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); composer.requestSubmit ? composer.requestSubmit() : composer.dispatchEvent(new Event('submit', { cancelable: true })); }
    });

    var ETAPAS = [[0, 'Leyendo su problema'], [5, 'Buscando en las leyes de la CDMX'], [18, 'Armando su respuesta'], [45, 'Ya casi'], [80, 'Está tardando más de lo normal. Puede seguir esperando.']];
    function segundos() { return Math.round((Date.now() - inicio) / 1000); }

    function consultar() {
        estado = 'esperando';
        bloquear(true, 'Esperando la respuesta…');
        var m = msgSistema('<p class="estado-espera" role="status" aria-live="polite">Leyendo su problema</p><div class="progreso" aria-hidden="true"><div></div></div><p class="nota" style="margin:0">Suele tardar cerca de un minuto, a veces dos. Puede revisar las guías mientras tanto: le avisamos cuando esté lista.</p><div class="acciones"><button type="button" class="boton-texto">Cancelar</button></div>');
        var barra = $('.progreso div', m), est = $('.estado-espera', m), cancelar = $('button', m);
        var miControl = new AbortController();
        controlador = miControl;
        inicio = Date.now();
        medir('tdv_consulta');

        relojes.push(setTimeout(function () {
            msgSistema('<p><b>Mientras tanto, prepare esto.</b> Le va a servir para cualquier denuncia:</p><ul class="necesitas"><li><b>Fotos o videos con fecha</b> de lo que pasa.</li><li><b>La dirección exacta</b> del lugar, con entre qué calles está.</li><li><b>Una bitácora:</b> anote día, hora y qué pasó cada vez.</li><li>Si hay más personas afectadas, sus nombres y si quieren firmar con usted.</li></ul>');
        }, 2500));
        ETAPAS.forEach(function (x) {
            relojes.push(setTimeout(function () { est.textContent = x[1]; }, x[0] * 1000));
        });
        var intervalo = setInterval(function () {
            var s = (Date.now() - inicio) / 1000;
            barra.style.width = Math.min(95, 90 * (1 - Math.exp(-s / 35)) + 2) + '%';
        }, 1000);
        var limite = setTimeout(function () { miControl.abort('limite'); }, LIMITE_MS);

        cancelar.addEventListener('click', function () {
            miControl.abort('cancelada');
        });

        fetch(CLOUD_RUN_SERVICE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textoConsulta }),
            signal: miControl.signal
        }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (data) {
            if (miControl !== controlador) return;
            var html = data && data.processed_output;
            if (!html) throw new Error('Respuesta vacía');
            terminar(m, barra);
            mostrarRespuesta(textoConsulta, html, true);
        }).catch(function (err) {
            if (miControl !== controlador) return;
            terminar(m, barra);
            if (miControl.signal.aborted && miControl.signal.reason === 'cancelada') {
                est.textContent = 'Cancelada';
                medir('tdv_cancelar', { tdv_segundos: segundos() });
                msgSistema('<p>Cancelamos la consulta. Su texto quedó abajo para enviarlo de nuevo.</p>');
                estado = 'libre';
                bloquear(false);
                compCampo.value = textoConsulta;
                return;
            }
            console.error('Error de Cloud Run:', err);
            medir('tdv_error', { tdv_segundos: segundos() });
            mostrarError();
        }).finally(function () {
            clearInterval(intervalo);
            clearTimeout(limite);
        });
    }

    function terminar(m, barra) {
        limpiarRelojes();
        controlador = null;
        barra.style.width = '100%';
        var acc = $('.acciones', m);
        if (acc) acc.remove();
        m.closest('.sis-fila').remove();
    }

    function avisarLista() {
        if (document.hidden) {
            tituloAviso = true;
            document.title = '(1) Su respuesta está lista · ' + TITULO;
        }
        if (navigator.vibrate) { try { navigator.vibrate(150); } catch (e) {} }
        if (!navigator.userActivation || navigator.userActivation.hasBeenActive) sonar();
    }
    function respuestaVista() {
        if (!document.hidden) { medir('tdv_respuesta_vista'); return; }
        document.addEventListener('visibilitychange', function f() {
            if (document.hidden) return;
            document.removeEventListener('visibilitychange', f);
            medir('tdv_respuesta_vista');
        });
    }
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden && tituloAviso) { tituloAviso = false; actualizarTitulo(); }
    });
    window.addEventListener('pagehide', function () {
        if (estado === 'esperando') medir('tdv_abandono', { tdv_segundos: segundos() });
    });

    function mostrarError() {
        estado = 'libre';
        var m = msgSistema('<div class="aviso error" role="alert" style="margin:0"><p><b>No pudimos armar su respuesta.</b></p><p>Fue una falla nuestra, no de lo que escribió. Su texto sigue guardado.</p><div class="acciones"><button type="button" class="boton chico">Intentar de nuevo</button></div></div>' +
            '<p style="margin-top:.7rem"><b>Mientras tanto, estas guías le pueden servir:</b></p><ul class="lista-enlaces"><li><a href="#/guias/311"><b>Denunciar en el 311 (SUAC)</b><small>Ruido, locales, servicios.</small></a></li><li><a href="#/guias/paot"><b>Denunciar en la PAOT</b><small>Obras, uso de suelo, medio ambiente.</small></a></li></ul>');
        $('button', m).addEventListener('click', function () {
            m.closest('.sis-fila').remove();
            consultar();
        });
        bloquear(false, 'Escriba otra consulta…');
        avisarLista();
    }

    function copiar(texto, estadoEl) {
        function ok() { estadoEl.textContent = 'Copiado. Péguelo en "Descripción del problema".'; }
        function fallo() { estadoEl.textContent = 'No se pudo copiar. Seleccione el texto y cópielo a mano.'; }
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, fallo);
        else fallo();
    }

    function mostrarRespuesta(texto, html, nueva) {
        estado = 'libre';
        var p = procesar(html);
        var fuera = p.vacia || p.vacio;
        if (nueva) {
            guardar('sessionStorage', 'tdv-consulta', { texto: texto, html: html });
            medir('tdv_respuesta', { tdv_segundos: segundos() });
            if (fuera) medir('tdv_fuera_alcance', { tdv_origen: 'respuesta' });
        }
        var b = document.createElement('div');
        b.className = 'respuesta';
        b.innerHTML = '<p class="sis-etq"><img src="' + LOGO + '" alt="">Todo Derecho Vecino</p>';
        var cuerpo = document.createElement('div');
        cuerpo.className = 'tarjeta respuesta-modelo';
        cuerpo.id = 'r-cuerpo';
        cuerpo.tabIndex = -1;
        cuerpo.appendChild(p.cont);
        b.appendChild(cuerpo);
        chat.appendChild(b);

        if (fuera) {
            b.insertAdjacentHTML('beforeend',
                '<div class="aviso alerta"><p><b>No encontramos leyes vecinales para su caso.</b></p><p>Todo Derecho Vecino orienta sobre ruido, obras, locales y uso de la calle. Para otros temas no le podemos orientar bien: consulte a una persona abogada.</p></div>' +
                '<h2 class="h4">Dónde le pueden ayudar</h2><ul class="lista-enlaces"><li><a href="' + BOLETIN + '"><b>Buscar su juicio en el Boletín Judicial</b><small>Si ya tiene un juicio, para saber en qué juzgado está y qué se publicó.</small></a></li></ul>');
        } else {
            var avisoLegal = 'Es orientación general a partir de las leyes de la CDMX, armada por un programa que puede equivocarse. Para su caso concreto, consulte a una persona abogada.' + (p.aviso ? ' Nota del modelo: ' + p.aviso : '');
            var textoDenuncia = texto + (p.citas.length ? '\n\nFundamento: ' + p.citas.join('. ') + '.' : '');
            b.insertAdjacentHTML('beforeend',
                '<button type="button" class="boton-texto" id="r-mas" aria-expanded="false" aria-controls="r-cuerpo" hidden>Leer toda la respuesta</button>' +
                (p.citas.length ? '<details style="margin-top:.6rem"><summary>En qué leyes se basa (' + p.citas.length + ')</summary><ul>' + p.citas.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></details>' : '') +
                '<details><summary>Esto no es asesoría legal</summary><p>' + esc(avisoLegal) + ' <a href="#/como-funciona">Cómo funciona</a></p></details>' +
                '<h2 class="h4"><label for="r-texto">Texto para su denuncia</label></h2>' +
                '<p class="nota" style="margin:0 0 .4rem" id="r-texto-ayuda">Es lo que nos contó más los artículos de la respuesta. Revíselo y corríjalo antes de copiarlo.</p>' +
                '<textarea class="campo texto-denuncia" id="r-texto" rows="7" aria-describedby="r-texto-ayuda"></textarea>' +
                '<button type="button" class="boton ancho sec" id="r-copiar">Copiar</button>' +
                '<p class="nota" role="status" id="r-copiar-estado">Péguelo en "Descripción del problema" del 311 o de la PAOT.</p>' +
                '<h2 class="h4">Cómo presentar su denuncia</h2><div id="r-guias"></div>' +
                '<div class="util" role="group" aria-labelledby="t-util"><span id="t-util">¿Le sirvió?</span><button type="button" class="boton sec chico" aria-pressed="false" data-util="si">Sí</button><button type="button" class="boton sec chico" aria-pressed="false" data-util="no">No</button></div>');
            $('#r-texto', b).value = textoDenuncia;
            $('#r-copiar', b).addEventListener('click', function () {
                medir('tdv_copiar');
                copiar($('#r-texto', b).value, $('#r-copiar-estado', b));
            });
            var g = $('#r-guias', b);
            (p.guias.length ? p.guias : ['311']).forEach(function (k, n) {
                var a = document.createElement('article');
                a.className = 'tarjeta' + (n === 0 ? ' principal' : '');
                a.innerHTML = '<h3>' + esc(GUIAS[k].titulo) + '</h3><p>' + esc(GUIAS[k].enRespuesta) + '</p>' +
                    '<button type="button" class="boton' + (n ? ' sec' : '') + '" aria-expanded="false">Ver los pasos aquí</button>' +
                    '<div class="pasos-inline" hidden></div>';
                var btn = $('button', a), caja = $('.pasos-inline', a);
                btn.addEventListener('click', function () {
                    var abierto = btn.getAttribute('aria-expanded') === 'true';
                    btn.setAttribute('aria-expanded', String(!abierto));
                    btn.textContent = abierto ? 'Ver los pasos aquí' : 'Ocultar los pasos';
                    caja.hidden = abierto;
                    if (!abierto && !caja.dataset.listo) { caja.dataset.listo = '1'; pasos(caja, k, { enLinea: true }); medir('tdv_guia', { tdv_guia: k }); }
                });
                g.appendChild(a);
            });
            $$('[data-util]', b).forEach(function (u) {
                u.addEventListener('click', function () {
                    $$('[data-util]', b).forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
                    u.setAttribute('aria-pressed', 'true');
                    medir('tdv_util', { tdv_util: u.getAttribute('data-util') });
                });
            });
            // Recorta la respuesta larga para que el texto y los pasos queden cerca
            cuerpo.classList.add('recortado');
            var mas = $('#r-mas', b);
            if (cuerpo.scrollHeight > cuerpo.clientHeight + 20) {
                mas.hidden = false;
                mas.addEventListener('click', function () {
                    var abierto = mas.getAttribute('aria-expanded') === 'true';
                    cuerpo.classList.toggle('recortado', abierto);
                    mas.setAttribute('aria-expanded', String(!abierto));
                    mas.textContent = abierto ? 'Leer toda la respuesta' : 'Mostrar menos';
                });
            } else {
                cuerpo.classList.remove('recortado');
            }
        }
        bloquear(false, 'Escriba otra consulta…');
        if (nueva) {
            avisarLista();
            respuestaVista();
            if (ruta().vista === 'consulta') { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); cuerpo.focus({ preventScroll: true }); }
        }
    }

    // ── Inicio ──
    var campo = $('#q-inicio');
    $$('[data-ejemplo]').forEach(function (b) {
        b.addEventListener('click', function () { campo.value = b.getAttribute('data-ejemplo'); campo.dispatchEvent(new Event('input')); campo.focus(); });
    });
    // Despertar el servidor mientras la persona escribe: dormido tarda cerca de un minuto en arrancar
    var despierto = false;
    function despertar() {
        if (despierto) return;
        despierto = true;
        fetch(CLOUD_RUN_SERVICE_URL, { method: 'GET', mode: 'no-cors', cache: 'no-store' }).catch(function () {});
    }
    campo.addEventListener('focus', despertar);
    compCampo.addEventListener('focus', despertar);
    var TEMAS = [
        [/deuda|banco|tarjeta de cr[eé]dito|embargo|cobranza/i, 'deudas'],
        [/divorci|pensi[oó]n aliment|custodia/i, 'familia'],
        [/despid|finiquito|patr[oó]n/i, 'trabajo'],
        [/herencia|testamento|sucesi[oó]n/i, 'herencias']
    ];
    function temaFuera(t) {
        var tema = null;
        TEMAS.forEach(function (x) { if (!tema && x[0].test(t)) tema = x[1]; });
        return tema;
    }
    var avisoAlc = $('#aviso-alcance'), avisoMedido = false;
    campo.addEventListener('input', function () {
        var tema = temaFuera(campo.value);
        avisoAlc.hidden = !tema;
        $('#error-inicio').hidden = true;
        if (tema) {
            $('[data-tema]', avisoAlc).textContent = tema;
            if (!avisoMedido) { avisoMedido = true; medir('tdv_fuera_alcance', { tdv_origen: 'inicio' }); }
        }
    });
    $('#form-consulta').addEventListener('submit', function (e) {
        e.preventDefault();
        var t = campo.value.trim();
        if (!t) { $('#error-inicio').hidden = false; campo.focus(); return; }
        location.hash = '#/consulta';
        iniciar(t);
    });

    // ── Llegada desde el Boletín Judicial ──
    var params = new URLSearchParams(location.search);
    if (params.get('utm_source') === 'boletin-judicial') {
        var tipo = (params.get('tipo') || '').replace(/[-_]+/g, ' ').trim().slice(0, 60);
        var volver = /^https:\/\/boletinjudicial\.bandatos\.org\//.test(document.referrer) ? document.referrer : BOLETIN;
        var caja = $('#desde-boletin');
        var fuera = tipo && temaFuera(tipo);
        caja.innerHTML = '<p style="margin:0 0 .8rem"><a href="' + esc(volver) + '">← Volver al Boletín Judicial</a></p>' +
            (fuera
                ? '<div class="aviso alerta"><p><b>Su juicio es de ' + esc(tipo) + '.</b></p><p>Todo Derecho Vecino orienta sobre problemas con vecinos, obras, locales y uso de la calle. Para un juicio de ' + esc(tipo) + ' no le podemos orientar bien: consulte a una persona abogada. Si además tiene un problema con un vecino, cuéntelo abajo.</p></div>'
                : '<div class="aviso info"><p><b>Viene del Boletín Judicial.</b></p><p>Si su problema es con quien vive al lado, con una obra o con un local, aquí le orientamos sobre a quién acudir.</p></div>');
        caja.hidden = false;
        if (tipo && !fuera) campo.value = 'Tengo un juicio de ' + tipo + '. ';
        medir('tdv_desde_boletin', { tdv_tipo: tipo || 'sin tipo' });
    }

    // ── Rutas (#/…) ──
    var TITULOS = {
        'inicio': TITULO,
        'consulta': 'Su consulta · ' + TITULO,
        'guias': 'Guías · ' + TITULO,
        'mis-tramites': 'Mis trámites · ' + TITULO,
        'privacidad': 'Aviso de privacidad · ' + TITULO,
        'como-funciona': 'Cómo funciona · ' + TITULO
    };
    function ruta() {
        var h = location.hash.replace(/^#\/?/, '').split('/');
        if (h[0] === 'guias' && h[1] && GUIAS[h[1]]) return { vista: 'guia', guia: h[1] };
        if (TITULOS[h[0]]) return { vista: h[0] };
        return { vista: 'inicio' };
    }
    function actualizarTitulo() {
        var r = ruta();
        document.title = r.vista === 'guia' ? GUIAS[r.guia].titulo + ' · ' + TITULO : TITULOS[r.vista];
        if (tituloAviso) document.title = '(1) Su respuesta está lista · ' + TITULO;
    }
    var vistaAnterior = null;
    function navegar() {
        // Las anclas dentro de una página (#politica-completa) no cambian de vista
        if (location.hash && !/^#\/?$|^#\//.test(location.hash)) {
            var el = document.getElementById(location.hash.slice(1));
            var suya = el && el.closest('.vista');
            if (suya && suya.hidden) {
                $$('.vista').forEach(function (v) { v.hidden = v !== suya; });
                vistaAnterior = suya.getAttribute('data-vista');
            }
            if (el) el.scrollIntoView();
            return;
        }
        var r = ruta();
        if (r.vista === 'consulta' && !chat.children.length) {
            var guardada = leer('sessionStorage', 'tdv-consulta');
            if (guardada && guardada.texto && guardada.html) {
                textoConsulta = guardada.texto;
                msgUsuario(guardada.texto, true);
                mostrarRespuesta(guardada.texto, guardada.html, false);
            } else {
                location.replace('#/');
                return;
            }
        }
        $$('.vista').forEach(function (v) { v.hidden = v.getAttribute('data-vista') !== r.vista; });
        if (r.vista === 'guia') pintarGuia(r.guia);
        var seccion = r.vista === 'guia' ? 'guias' : r.vista;
        $$('.nav a').forEach(function (a) {
            if (a.getAttribute('data-ruta') === seccion) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        actualizarTitulo();
        var clave = r.vista + (r.guia || '');
        if (vistaAnterior !== null && vistaAnterior !== clave) {
            if (r.vista === 'consulta') bajar();
            else { window.scrollTo(0, 0); $('#contenido').focus({ preventScroll: true }); }
        }
        vistaAnterior = clave;
        if (r.vista === 'mis-tramites' && folioPendiente) {
            $('#folio-aut').value = folioPendiente;
            folioPendiente = null;
            $('#folio-num').focus();
        }
    }
    window.addEventListener('hashchange', navegar);
    navegar();
})();
