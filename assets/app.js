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
  portal:    'https://app.velia.uy/',
  // Videos reales para las cámaras de la portada (opcional). Sube los archivos a assets/camaras/
  // y pon aquí su nombre. Lo que quede vacío usa la animación. Ej.: entrada: 'assets/camaras/entrada.mp4'
  camaras: { entrada: '', garaje: '', patio: '', living: '' },
  // Logos de clientes (opcional, con su permiso). Ej.: banred: 'assets/clientes/banred.png'
  clientes: { tienda360: '', banred: '' }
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

  // Logos de clientes, si se cargaron
  $$('[data-cliente]').forEach(li => {
    const src = (VELIA.clientes || {})[li.dataset.cliente];
    if (!src) return;
    const img = new Image(); img.alt = li.textContent.trim(); img.loading = 'lazy'; img.src = src;
    img.onload = () => li.replaceChildren(img);
  });

  // Videos reales en las cámaras, si se cargaron
  $$('canvas[data-escena]').forEach(cv => {
    const src = (VELIA.camaras || {})[cv.dataset.escena];
    if (!src) return;
    const esVideo = /\.(mp4|webm|mov)$/i.test(src);
    const m = esVideo ? Object.assign(document.createElement('video'), { muted: true, loop: true, autoplay: true, playsInline: true, preload: 'metadata' }) : Object.assign(new Image(), { className: 'feed', alt: '' });
    if (esVideo) m.setAttribute('playsinline', '');
    m.src = src; cv.replaceWith(m);
    if (esVideo) m.play().catch(() => {});
  });

  // Cámaras "en vivo" de la portada (dibujadas en el navegador, sin videos externos)
  const lienzos = $$('canvas[data-escena]');
  if (lienzos.length) {
    const W = 240, H = 150;
    const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // ruido de imagen precalculado
    const ruidos = Array.from({ length: 4 }, () => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'), d = x.createImageData(W, H);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0); return c;
    });
    const fondo = (c, a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const brillo = (c, x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,245,238,${a})`); g.addColorStop(1, 'rgba(235,245,238,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const persona = (c, x, y, t, esc = 1) => {
      const p = Math.sin(t * 7) * 5 * esc;
      c.fillStyle = '#121513'; c.strokeStyle = '#121513'; c.lineWidth = 5 * esc; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + 26 * esc); c.lineTo(x + p, y + 44 * esc); c.moveTo(x, y + 26 * esc); c.lineTo(x - p, y + 44 * esc); c.stroke();
      rr(c, x - 7 * esc, y + 2 * esc, 14 * esc, 27 * esc, 6 * esc, '#121513');
      c.beginPath(); c.arc(x, y - 4 * esc, 6 * esc, 0, 7); c.fill();
    };
    const ESC = {
      entrada(c, t) {
        fondo(c, '#3b413d', '#2b302d');
        c.fillStyle = '#4a514c'; c.fillRect(0, 118, W, 32);                     // vereda
        c.fillStyle = '#353b37'; for (let i = 0; i < W; i += 30) c.fillRect(i, 118, 2, 32);
        rr(c, 148, 30, 52, 90, 3, '#1d211f'); rr(c, 153, 35, 42, 82, 2, '#262b28');   // puerta
        c.fillStyle = '#9aa59d'; c.beginPath(); c.arc(188, 78, 2.2, 0, 7); c.fill();
        c.fillStyle = '#2f3532'; c.fillRect(140, 118, 68, 6);                  // escalón
        brillo(c, 216, 34, 46, .28 + Math.sin(t * 3) * .02); rr(c, 211, 28, 10, 12, 2, '#cfd8d2');
        rr(c, 22, 92, 20, 26, 3, '#2a2f2c'); c.fillStyle = '#3f4a43';                 // maceta
        for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(32 + Math.sin(t + i) * 1.5 + (i - 2) * 6, 82 - i % 2 * 6, 7, 13, (i - 2) * .35, 0, 7); c.fill(); }
        const k = t % 14; if (k < 8) persona(c, -20 + k * 37, 82, t, 1.05);
      },
      garaje(c, t) {
        fondo(c, '#2e3330', '#3c423e');
        c.fillStyle = '#262a28'; c.fillRect(0, 0, W, 40);                       // portón
        c.fillStyle = '#323834'; for (let y = 6; y < 40; y += 8) c.fillRect(0, y, W, 2);
        c.fillStyle = '#454c47'; c.beginPath(); c.moveTo(0, 150); c.lineTo(40, 60); c.lineTo(200, 60); c.lineTo(240, 150); c.fill();
        brillo(c, 120, 30, 70, .14);
        // auto
        c.fillStyle = '#171a18'; c.beginPath(); c.moveTo(52, 118); c.lineTo(62, 92); c.lineTo(90, 78); c.lineTo(150, 78); c.lineTo(178, 92); c.lineTo(190, 118); c.closePath(); c.fill();
        c.fillStyle = '#3d4541'; c.beginPath(); c.moveTo(76, 92); c.lineTo(94, 83); c.lineTo(146, 83); c.lineTo(164, 92); c.closePath(); c.fill();
        c.fillStyle = '#0d0f0e'; c.beginPath(); c.arc(80, 119, 11, 0, 7); c.arc(162, 119, 11, 0, 7); c.fill();
        c.fillStyle = '#5b655e'; c.fillRect(62, 104, 14, 4); c.fillRect(166, 104, 14, 4);
        const k = t % 18; if (k < 6) {                                            // gato
          const x = 250 - k * 48, y = 136 + Math.abs(Math.sin(t * 9)) * 1.5;
          c.fillStyle = '#111413'; c.beginPath(); c.ellipse(x, y, 9, 4.5, 0, 0, 7); c.fill();
          c.beginPath(); c.arc(x - 9, y - 3, 3.5, 0, 7); c.fill();
          c.beginPath(); c.moveTo(x - 11, y - 6); c.lineTo(x - 10, y - 9); c.lineTo(x - 8, y - 6); c.fill();
          c.strokeStyle = '#111413'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, y - 1); c.quadraticCurveTo(x + 15, y - 8, x + 13, y - 12); c.stroke();
        }
      },
      patio(c, t) {
        fondo(c, '#2c322f', '#424a45');
        c.fillStyle = 'rgba(120,135,126,.18)';
        for (let i = 0; i < 3; i++) { const x = ((t * 6 + i * 95) % 320) - 40; c.beginPath(); c.ellipse(x, 18 + i * 9, 34, 8, 0, 0, 7); c.fill(); }
        c.fillStyle = '#363d39'; c.fillRect(0, 70, W, 6); for (let x = 4; x < W; x += 14) c.fillRect(x, 52, 4, 24);   // cerca
        c.fillStyle = '#4f5a53'; c.fillRect(0, 98, W, 52);                       // pasto
        c.fillStyle = '#5a665e'; for (let x = 0; x < W; x += 5) c.fillRect(x, 96 + (x * 7 % 5), 1, 4);
        const s = Math.sin(t * 1.3) * 3;                                          // árbol
        c.fillStyle = '#1e2320'; c.fillRect(62, 52, 8, 50);
        c.fillStyle = '#28302b';
        [[66, 40, 24], [50, 50, 18], [84, 52, 18], [66, 58, 20]].forEach(([x, y, r], i) => { c.beginPath(); c.arc(x + s * (1 + i * .2), y, r, 0, 7); c.fill(); });
        rr(c, 150, 104, 46, 6, 2, '#262b28'); c.fillRect(154, 110, 3, 16); c.fillRect(189, 110, 3, 16); // reposera
        rr(c, 196, 80, 4, 30, 1, '#262b28');
        const k = t % 20; if (k > 9 && k < 17) {                                   // perro
          const x = 260 - (k - 9) * 38, y = 122, p = Math.sin(t * 10) * 3;
          c.fillStyle = '#141816'; c.beginPath(); c.ellipse(x, y, 13, 6, 0, 0, 7); c.fill();
          c.beginPath(); c.arc(x - 13, y - 5, 5, 0, 7); c.fill();
          c.strokeStyle = '#141816'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 7, y + 4); c.lineTo(x - 7 + p, y + 12); c.moveTo(x + 7, y + 4); c.lineTo(x + 7 - p, y + 12); c.stroke();
        }
      },
      living(c, t) {
        fondo(c, '#353b38', '#2c312e');
        c.fillStyle = '#414844'; c.fillRect(0, 112, W, 38);                       // piso
        rr(c, 20, 22, 70, 62, 2, '#59645d'); c.fillStyle = '#3b423e'; c.fillRect(54, 22, 2, 62); c.fillRect(20, 52, 70, 2); // ventana
        c.fillStyle = '#262b28'; const o = Math.sin(t * 1.7) * 4;                   // cortina
        c.beginPath(); c.moveTo(14, 18); c.lineTo(38, 18); c.quadraticCurveTo(44 + o, 55, 36 + o * 1.4, 90); c.lineTo(14, 90); c.fill();
        const tv = .5 + .5 * Math.sin(t * 5) * Math.sin(t * 2.3);                 // tele
        rr(c, 140, 30, 76, 44, 3, '#0f1211'); c.fillStyle = `rgba(190,215,205,${.35 + tv * .35})`; c.fillRect(144, 34, 68, 36);
        brillo(c, 178, 70, 60, .08 + tv * .1);
        rr(c, 120, 92, 106, 30, 8, '#1f2421'); rr(c, 124, 84, 98, 16, 7, '#262c29');  // sillón
        rr(c, 116, 90, 12, 32, 5, '#1b1f1d'); rr(c, 218, 90, 12, 32, 5, '#1b1f1d');
        c.fillStyle = '#2a302d'; c.fillRect(92, 70, 3, 44); brillo(c, 94, 66, 26, .25); rr(c, 86, 60, 16, 10, 3, '#c9d2cc'); // lámpara
      }
    };
    const cams = lienzos.map(cv => ({ cv, c: cv.getContext('2d'), f: ESC[cv.dataset.escena], vis: true, o: Math.random() * 10 }));
    if (!cams[0].c.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
    const dibujar = (k, t) => {
      const { c, f } = k; f(c, t + k.o);
      c.globalAlpha = .09; c.drawImage(ruidos[(Math.random() * 4) | 0], 0, 0); c.globalAlpha = 1;
      const v = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 150); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
      c.fillStyle = v; c.fillRect(0, 0, W, H);
    };
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(es => es.forEach(e => { const k = cams.find(k => k.cv === e.target); if (k) k.vis = e.isIntersecting; }));
      cams.forEach(k => obs.observe(k.cv));
    }
    const t0 = performance.now(); let ult = 0;
    const bucle = now => {
      if (now - ult > 80 && !document.hidden) { ult = now; const t = (now - t0) / 1000; cams.forEach(k => k.vis && dibujar(k, t)); }
      requestAnimationFrame(bucle);
    };
    cams.forEach(k => dibujar(k, 3));
    if (!quieto) requestAnimationFrame(bucle);
    // fecha y hora de cada cámara
    const dd = n => String(n).padStart(2, '0');
    const reloj = () => {
      const d = new Date();
      const f = `${dd(d.getDate())}/${dd(d.getMonth() + 1)}/${d.getFullYear()} ${dd(d.getHours())}:${dd(d.getMinutes())}:${dd(d.getSeconds())}`;
      const hms = `${dd(d.getHours())}:${dd(d.getMinutes())}:${dd(d.getSeconds())}`;
      $$('.cam .ts').forEach(el => (el.textContent = (el.clientWidth && el.parentNode.clientWidth > 230 ? `CAM ${el.dataset.cam} · ${f}` : `CAM ${el.dataset.cam} · ${hms}`)));
      const th = $('#tel-hora'); if (th) th.textContent = `Hoy · ${dd(d.getHours())}:${dd(d.getMinutes())}`;
    };
    reloj(); setInterval(reloj, 1000);
  }

  // Sello de marca: el ojo de Velia sigue al cursor y las tarjetas se iluminan donde pasa
  const pupila = $('.ojo .pupila'), ojoSvg = $('.ojo svg');
  if (pupila && ojoSvg && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let pend = null;
    addEventListener('pointermove', e => {
      if (pend) return;
      pend = requestAnimationFrame(() => {
        pend = null;
        const r = ojoSvg.getBoundingClientRect();
        if (!r.width) return;
        const cx = r.left + r.width * .5, cy = r.top + r.height * .652;
        const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 500);
        pupila.style.transform = `translate(${(dx / d) * 44 * k}px, ${(dy / d) * 22 * k}px)`;
      });
    }, { passive: true });
  }
  $$('.tarj, .pub, .plan').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true }));

  // Plano interactivo: prender y apagar capas
  $$('.capa[data-capa]').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on);
    $$(`.p-capa[data-capa="${b.dataset.capa}"]`).forEach(g => g.classList.toggle('off', !on));
  }));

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
