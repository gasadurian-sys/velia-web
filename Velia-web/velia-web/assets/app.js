/* Velia · sitio público
   ─────────────────────────────────────────────────────────────
   CONFIGURACIÓN: completa estos datos y guarda. Lo que quede vacío
   no se muestra en la página.                                     */
const VELIA = {
  whatsapp:  '59891252737',   // solo números, con 598. Ej.: '59899123456'
  instagram: '',   // dirección completa. Ej.: 'https://www.instagram.com/velia.uy'
  linkedin:  '',   // dirección completa. Ej.: 'https://www.linkedin.com/company/velia-uy'
  email:     'contacto.datanetuy@gmail.com',
  // Formulario → app (Supabase, función notificar-ticket)
  funcion:   'https://mkxtfkklgqonndczyfgv.supabase.co/functions/v1/notificar-ticket',
  clave:     'sb_publishable_-vFe_Iq7AnceroKIBbLSKQ_1L0eR5e0',
  portal:    'https://app.velia.uy/'
};
/* ───────────────────────────────────────────────────────────── */

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Redes y contacto
  const enlaces = {
    whatsapp: VELIA.whatsapp ? 'https://wa.me/' + VELIA.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Hola Velia, quisiera hacer una consulta.') : '',
    instagram: VELIA.instagram, linkedin: VELIA.linkedin,
    email: VELIA.email ? 'mailto:' + VELIA.email : ''
  };
  $$('[data-red]').forEach(el => {
    const url = enlaces[el.dataset.red];
    if (!url) return;
    const a = el.tagName === 'A' ? el : $('a', el);
    if (a) a.href = url;
    el.classList.remove('oculto');
  });
  $$('[data-texto="email"]').forEach(el => (el.textContent = VELIA.email));
  $$('[data-red-href="email"]').forEach(el => (el.href = enlaces.email));
  const sameAs = [VELIA.instagram, VELIA.linkedin].filter(Boolean);
  if (sameAs.length) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify({ '@context': 'https://schema.org', '@id': 'https://velia.uy/#empresa', sameAs });
    document.head.appendChild(s);
  }
  const anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  // Menú móvil
  const top = $('#top'), menu = $('#menu');
  if (menu) {
    menu.addEventListener('click', () => {
      const ab = top.classList.toggle('abierto');
      menu.setAttribute('aria-expanded', ab);
      menu.innerHTML = `<svg><use href="#i-${ab ? 'cerrar' : 'menu'}"/></svg>`;
    });
    $$('#nav a').forEach(a => a.addEventListener('click', () => { top.classList.remove('abierto'); menu.setAttribute('aria-expanded', 'false'); menu.innerHTML = '<svg><use href="#i-menu"/></svg>'; }));
  }

  // Aparición suave
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rev').forEach(el => io.observe(el));
  } else $$('.rev').forEach(el => el.classList.add('vis'));

  // Demo de pantalla de publicidad
  let elegirPant = () => {};
  const tvp = $('#tvp');
  if (tvp) {
    const orden = ['menu', 'promo', 'info'];
    let actual = 'menu', reloj = null, propioUrl = null;
    const barra = $('#barra');
    const pills = () => $$('[data-dc]');
    const mostrarSl = id => {
      actual = id;
      $$('.sl', tvp).forEach(x => x.classList.toggle('on', x.dataset.s === id));
      pills().forEach(b => { const on = b.dataset.dc === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      clearTimeout(reloj);
      barra.style.transition = 'none'; barra.style.width = '0';
      if (id === 'propio') return;               // lo tuyo queda fijo
      const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (quieto) return;
      requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.transition = 'width 5s linear'; barra.style.width = '100%'; }));
      reloj = setTimeout(() => mostrarSl(orden[(orden.indexOf(id) + 1) % orden.length]), 5000);
    };
    $('.pills').addEventListener('click', e => { const b = e.target.closest('[data-dc]'); if (b) mostrarSl(b.dataset.dc); });

    const girar = $('#girar'), esc = $('.escena'), tv = $('#tv');
    girar.addEventListener('click', () => {
      tv.classList.add('girando');
      setTimeout(() => {
        const v = esc.classList.toggle('vert');
        girar.setAttribute('aria-pressed', v);
        $('span', girar).textContent = v ? 'Horizontal' : 'Vertical';
        tv.classList.remove('girando');
      }, 380);
    });

    $('#archivo').addEventListener('change', e => {
      const a = e.target.files && e.target.files[0];
      if (!a) return;
      if (propioUrl) URL.revokeObjectURL(propioUrl);
      propioUrl = URL.createObjectURL(a);
      const caja = $('#propio');
      caja.textContent = '';
      const m = a.type.startsWith('video') ? Object.assign(document.createElement('video'), { muted: true, loop: true, autoplay: true, playsInline: true }) : document.createElement('img');
      if (m.tagName === 'IMG') m.alt = 'Tu contenido';
      m.src = propioUrl; caja.appendChild(m);
      if (m.play) m.play().catch(() => {});
      if (!$('[data-dc="propio"]')) {
        const b = document.createElement('button');
        b.className = 'pill'; b.dataset.dc = 'propio'; b.textContent = 'Lo tuyo';
        $('.pills').appendChild(b);
      }
      mostrarSl('propio');
    });

    // Pedido de presupuesto de pantalla → completa el formulario de contacto
    const v = id => $('#' + id).value;
    $('#pz-pedir').addEventListener('click', () => {
      elegirPant();
      const txt = `Pantalla de publicidad\n- Cantidad: ${v('pz-cant')}\n- Tamaño: ${v('pz-tam')}\n- Orientación: ${v('pz-ori')}\n- Televisor: ${v('pz-tv')}\n- Para mostrar: ${v('pz-uso')}\n\nComentarios: `;
      const m = $('#mensaje');
      if (!m.value.trim() || m.value.startsWith('Pantalla de publicidad\n')) m.value = txt;
      $('#contacto').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#nombre').focus({ preventScroll: true }), 600);
    });
    girar.addEventListener('click', () => setTimeout(() => { $('#pz-ori').value = esc.classList.contains('vert') ? 'Vertical' : 'Horizontal'; }, 400));

    const hora = $('#hora');
    const tic = () => { const d = new Date(); hora.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    tic(); setInterval(tic, 30000);
    mostrarSl('menu');
  }


  // Formulario
  const f = $('#f');
  if (!f) return;
  const inicio = Date.now();
  const TEXTOS = {
    presupuesto: { msj: 'Cuéntanos qué necesitas', ph: 'Ej.: quiero 4 cámaras para el local, con grabación y acceso desde el celular.', btn: 'Pedir presupuesto' },
    problema: { msj: '¿Qué está pasando?', ph: 'Ej.: desde ayer la cámara del depósito no muestra imagen en la app.', btn: 'Reportar problema' },
    consulta: { msj: 'Tu consulta', ph: 'Escribe tu pregunta y te respondemos por correo.', btn: 'Enviar consulta' }
  };
  const tipoActual = () => (f.querySelector('input[name=tipo]:checked') || {}).value || 'presupuesto';
  function ajustar() {
    const t = tipoActual(), x = TEXTOS[t];
    $('#l-msj').textContent = x.msj;
    $('#mensaje').placeholder = x.ph;
    $('#enviar').innerHTML = x.btn + ' <svg><use href="#i-flecha"/></svg>';
    $('#c-urg').classList.toggle('oculto', t !== 'problema');
    $('#c-zona').classList.toggle('oculto', t === 'consulta');
  }
  function elegir(tipo, cat) {
    const r = f.querySelector(`input[name=tipo][value="${tipo}"]`);
    if (r) r.checked = true;
    if (cat) { const o = [...$('#categoria').options].find(o => o.text === cat); if (o) $('#categoria').value = o.value; }
    ajustar();
  }
  elegirPant = () => elegir('presupuesto', 'Pantalla publicitaria');
  f.addEventListener('change', e => { if (e.target.name === 'tipo') ajustar(); });
  $$('[data-tipo]').forEach(b => b.addEventListener('click', e => {
    elegir(b.dataset.tipo, b.dataset.cat);
    if (b.tagName === 'BUTTON') { e.preventDefault(); $('#contacto').scrollIntoView({ behavior: 'smooth' }); }
    setTimeout(() => $('#nombre').focus({ preventScroll: true }), 500);
  }));
  // Enlaces directos: velia.uy/?tipo=problema&servicio=Alarma#contacto
  const qs = new URLSearchParams(location.search);
  if (qs.get('tipo')) elegir(qs.get('tipo'), qs.get('servicio'));
  ajustar();

  const msj = $('#msj');
  const mostrar = (tipo, html) => { msj.className = 'msj ' + tipo; msj.innerHTML = html; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  f.addEventListener('submit', async e => {
    e.preventDefault();
    msj.className = ''; msj.innerHTML = '';
    const d = Object.fromEntries(new FormData(f));
    const errores = [];
    const marcar = (id, mal) => { $('#' + id).setAttribute('aria-invalid', mal ? 'true' : 'false'); if (mal) errores.push(id); };
    marcar('nombre', (d.nombre || '').trim().length < 2);
    marcar('email', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email || '').trim()));
    marcar('mensaje', (d.mensaje || '').trim().length < 10);
    if (errores.length) { mostrar('err', 'Revisa los campos marcados: nombre, correo válido y un mensaje de al menos 10 letras.'); $('#' + errores[0]).focus(); return; }
    if (!$('#acepto').checked) { mostrar('err', 'Para enviar, marca la casilla de la política de privacidad.'); $('#acepto').focus(); return; }

    const b = $('#enviar'); b.disabled = true; const txt = b.innerHTML; b.textContent = 'Enviando…';
    try {
      const r = await fetch(VELIA.funcion, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: VELIA.clave },
        body: JSON.stringify({ accion: 'web', ms: Date.now() - inicio, origen: location.href.slice(0, 200), datos: { ...d, tipo: tipoActual() } })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar');
      const num = j.numero ? `<p>Tu número de caso es <span class="num">${esc(j.numero)}</span>. Guárdalo para seguirlo.</p>` : '';
      f.innerHTML = `<div class="listo"><div class="ico"><svg><use href="#i-check"/></svg></div>
        <h3>¡Recibimos tu ${tipoActual() === 'problema' ? 'reporte' : tipoActual() === 'consulta' ? 'consulta' : 'pedido'}!</h3>
        ${num}<p>Te escribimos a <b>${esc(d.email)}</b>. Revisa también la carpeta de correo no deseado.</p>
        ${j.numero ? `<p style="font-size:.92rem;color:var(--gris)">Para ver el avance, entra al <a href="${VELIA.portal}">portal de clientes</a> y crea tu cuenta con este mismo correo.</p>` : ''}</div>`;
      f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (x) {
      b.disabled = false; b.innerHTML = txt;
      const alt = [enlaces.whatsapp && `<a href="${enlaces.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`, VELIA.email && `<a href="mailto:${VELIA.email}">${VELIA.email}</a>`].filter(Boolean).join(' o ');
      mostrar('err', `${esc(x.message && !/fetch|network|Failed/i.test(x.message) ? x.message : 'No pudimos enviar el formulario.')} ${alt ? 'También puedes escribirnos por ' + alt + '.' : ''}`);
    }
  });
})();
