/* Velia Gestión · demo interactiva (datos de ejemplo, no se guarda nada) */
(() => {
  const vista = document.getElementById('app-vista');
  if (!vista) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const anio = new Date().getFullYear();
  const hace = d => { const f = new Date(Date.now() - d * 864e5); return f.toLocaleDateString('es-UY', { day: '2-digit', month: '2-digit' }); };
  const EST = { nuevo: 'Nuevo', curso: 'En curso', espera: 'En espera', resuelto: 'Resuelto', cerrado: 'Cerrado' };

  const S = {
    tickets: [
      { n: `I-${anio}-0042`, t: 'I', tit: 'Cámara del depósito sin imagen', cli: 'Ferretería El Muelle', cat: 'Cámaras / CCTV', pri: 'Alta', est: 'curso', resp: 'Martín', dias: 1, sem: 'v',
        conv: [['cli', 'Cliente · Laura', 'Desde anoche la cámara 3 del depósito no muestra imagen.'], ['tec', 'Martín', 'Hola Laura, revisamos el grabador a distancia. Vamos mañana a las 9.'], ['int', 'Nota interna', 'Posible fuente quemada. Llevar repuesto 12 V.']] },
      { n: `R-${anio}-0118`, t: 'R', tit: 'Ampliar Wi-Fi al segundo piso', cli: 'Estudio Contable Sur', cat: 'Red / Wi-Fi', pri: 'Media', est: 'nuevo', resp: '—', dias: 0, sem: 'v',
        conv: [['cli', 'Cliente · Pablo', 'Necesitamos señal en las dos oficinas del segundo piso.']] },
      { n: `I-${anio}-0039`, t: 'I', tit: 'Alarma se activa sola de noche', cli: 'Casa Rodríguez', cat: 'Alarma', pri: 'Alta', est: 'espera', resp: 'Sofía', dias: 4, sem: 'a',
        conv: [['cli', 'Cliente · Ana', 'Sonó dos veces esta semana sin motivo.'], ['tec', 'Sofía', 'Vamos a cambiar el sensor del living. Esperamos el repuesto.']] },
      { n: `R-${anio}-0101`, t: 'R', tit: 'Instalar 4 cámaras en el local nuevo', cli: 'Panadería La Espiga', cat: 'Cámaras / CCTV', pri: 'Media', est: 'curso', resp: 'Martín', dias: 9, sem: 'a',
        conv: [['cli', 'Cliente · Diego', '¿Pueden ir la semana próxima?'], ['tec', 'Martín', 'Sí, el martes. Ya está aprobado el presupuesto.']] },
      { n: `I-${anio}-0035`, t: 'I', tit: 'Impresora no imprime en red', cli: 'Estudio Contable Sur', cat: 'Soporte IT', pri: 'Media', est: 'curso', resp: 'Sofía', dias: 6, sem: 'r',
        conv: [['cli', 'Cliente · Pablo', 'La impresora aparece desconectada en todas las PC.']] },
      { n: `R-${anio}-0097`, t: 'R', tit: 'Pantalla de menú para el mostrador', cli: 'Panadería La Espiga', cat: 'Pantalla publicitaria', pri: 'Baja', est: 'resuelto', resp: 'Martín', dias: 12, sem: 'v',
        conv: [['tec', 'Martín', 'Pantalla instalada y contenido cargado.'], ['cli', 'Cliente · Diego', '¡Quedó excelente, gracias!']] }
    ],
    filtro: 'todos', abierto: null,
    cat: [['Cámara IP domo 4 MP', 62], ['Cámara IP bala 4 MP', 68], ['Grabador NVR 8 canales', 145], ['Disco 2 TB vigilancia', 78], ['Fuente 12 V 5 A', 14], ['Cable UTP Cat6 (m)', 0.6], ['Access point Wi-Fi 6', 95]],
    items: [[0, 2], [1, 2], [2, 1], [3, 1]], horas: 6, tarifa: 25, margen: 30, moneda: 'USD', cliente: 'Panadería La Espiga', ap: 'borrador',
    contratos: [
      { cli: 'Estudio Contable Sur', tipo: 'Soporte IT mensual', hrs: 10, usadas: 7.5, sla: [4, 8, 24], vence: 120 },
      { cli: 'Ferretería El Muelle', tipo: 'Mantenimiento de cámaras', hrs: 4, usadas: 1, sla: [8, 24, 48], vence: 25 },
      { cli: 'Panadería La Espiga', tipo: 'Soporte y pantallas', hrs: 3, usadas: 2.5, sla: [8, 24, 72], vence: -3 }
    ]
  };

  const toast = (() => { const t = document.createElement('div'); t.className = 'toast-d'; t.setAttribute('role', 'status'); document.body.appendChild(t); let k; return m => { t.textContent = m; t.classList.add('on'); clearTimeout(k); k = setTimeout(() => t.classList.remove('on'), 2400); }; })();
  const fila = x => `<li class="tk" data-n="${x.n}" tabindex="0"><span class="num ${x.t}">${x.n}</span><div><span class="semaf ${x.sem}" title="${{ v: 'En plazo', a: 'Atención', r: 'Demorado' }[x.sem]}"></span>${esc(x.tit)}<small>${esc(x.cli)} · ${esc(x.cat)} · ${x.pri}</small></div><span class="est ${x.est}">${EST[x.est]}</span></li>`;

  const V = {
    tablero() {
      const ab = S.tickets.filter(x => !['resuelto', 'cerrado'].includes(x.est));
      const cats = {}; S.tickets.forEach(x => cats[x.cat] = (cats[x.cat] || 0) + 1);
      const max = Math.max(...Object.values(cats));
      return `<div class="av-tit"><h3>Buenos días, Martín</h3><span class="est curso">${ab.length} casos abiertos</span></div>
        <div class="kpis">
          <div class="kpi"><b>${ab.length}</b><span>Casos abiertos</span></div>
          <div class="kpi a"><b>${S.tickets.filter(x => x.est === 'curso').length}</b><span>En curso</span></div>
          <div class="kpi r"><b>${ab.filter(x => x.sem === 'r').length}</b><span>Demorados</span></div>
          <div class="kpi v"><b>${S.ap === 'aprobado' ? 0 : 1}</b><span>Presupuestos por aprobar</span></div>
        </div>
        <div class="dos">
          <div class="caja"><h4>Requieren atención</h4><ul class="lst">${ab.sort((a, b) => 'rav'.indexOf(a.sem) - 'rav'.indexOf(b.sem)).slice(0, 4).map(fila).join('')}</ul></div>
          <div class="caja"><h4>Casos por categoría</h4>${Object.entries(cats).map(([k, v]) => `<div class="barra"><span>${esc(k)}</span><i style="width:${(v / max) * 100}%"></i><b>${v}</b></div>`).join('')}</div>
        </div>`;
    },
    tickets() {
      const L = S.tickets.filter(x => S.filtro === 'todos' || x.t === S.filtro);
      const d = S.tickets.find(x => x.n === S.abierto);
      return `<div class="av-tit"><h3>Tickets</h3><div class="filtros">${[['todos', 'Todos'], ['I', 'Incidentes'], ['R', 'Requerimientos']].map(([k, v]) => `<button class="fz${S.filtro === k ? ' on' : ''}" data-f="${k}">${v}</button>`).join('')}</div></div>
        <ul class="lst">${L.map(fila).join('')}</ul>
        ${d ? `<div class="det"><div class="det-cab"><span class="num ${d.t}">${d.n}</span><h4>${esc(d.tit)}</h4>
          <label>Estado <select id="d-est">${Object.entries(EST).map(([k, v]) => `<option value="${k}"${k === d.est ? ' selected' : ''}>${v}</option>`).join('')}</select></label></div>
          <small style="color:var(--gris)">${esc(d.cli)} · Responsable: ${esc(d.resp)} · Abierto el ${hace(d.dias)}</small>
          ${d.conv.map(([c, q, m]) => `<div class="msg ${c}"><small>${c === 'int' ? '🔒 ' : ''}${esc(q)}</small>${esc(m)}</div>`).join('')}
          <p style="font-size:.78rem;color:var(--gris);margin:8px 0 0">Las notas internas (en amarillo) nunca se envían al cliente.</p></div>`
          : '<p style="color:var(--gris);font-size:.85rem;margin-top:12px">Toca un ticket para ver la conversación y cambiar su estado.</p>'}`;
    },
    presup() {
      const tc = 40, m = S.moneda === 'USD' ? 1 : tc, sim = S.moneda === 'USD' ? 'U$S' : '$';
      const f = v => sim + ' ' + (v * m).toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const filas = S.items.map(([i, q], k) => { const [n, p] = S.cat[i], pv = p * (1 + S.margen / 100); return { k, n, q, pv, t: pv * q }; });
      const mat = filas.reduce((a, x) => a + x.t, 0), mo = S.horas * S.tarifa, sub = mat + mo, iva = sub * 0.22;
      const ap = { borrador: '', enviado: '<div class="estado-ap">✉️ Enviado con enlace de aprobación · esperando respuesta del cliente…</div>', aprobado: '<div class="estado-ap ok">✓ Aprobado por el cliente desde el enlace del correo</div>' }[S.ap];
      return `<div class="av-tit"><h3>Nuevo presupuesto</h3><div class="moneda" role="group" aria-label="Moneda"><button data-m="USD" class="${S.moneda === 'USD' ? 'on' : ''}">U$S</button><button data-m="UYU" class="${S.moneda === 'UYU' ? 'on' : ''}">$ UYU</button></div></div>
        <div class="pres"><div>
          <table class="items"><thead><tr><th>Artículo</th><th>Cant.</th><th>Precio</th><th>Total</th><th></th></tr></thead>
          <tbody>${filas.map(x => `<tr><td>${esc(x.n)}</td><td><input type="number" min="0" step="1" value="${x.q}" data-q="${x.k}" aria-label="Cantidad de ${esc(x.n)}"></td><td>${f(x.pv)}</td><td>${f(x.t)}</td><td><button class="x" data-del="${x.k}" aria-label="Quitar">×</button></td></tr>`).join('')}</tbody></table>
          <div class="fila-ctl">
            <select id="p-add" aria-label="Agregar artículo del catálogo"><option value="">+ Agregar del catálogo…</option>${S.cat.map(([n, p], i) => `<option value="${i}">${esc(n)} · U$S ${p}</option>`).join('')}</select>
            <label>Horas de mano de obra<input type="number" min="0" step="0.5" id="p-hs" value="${S.horas}" style="width:90px"></label>
            <label>Margen %<input type="number" min="0" step="5" id="p-mg" value="${S.margen}" style="width:80px"></label>
          </div>
        </div>
        <div class="hoja">
          <div class="hoja-cab"><div><b>Tu Empresa</b><small>Presupuesto N.º ${anio}-0057</small></div><small style="text-align:right">${esc(S.cliente)}<br>${new Date().toLocaleDateString('es-UY')}</small></div>
          <div class="tot"><span>Materiales</span><span>${f(mat)}</span></div>
          <div class="tot"><span>Mano de obra (${S.horas} h)</span><span>${f(mo)}</span></div>
          <div class="tot"><span>Subtotal</span><span>${f(sub)}</span></div>
          <div class="tot"><span>IVA 22 %</span><span>${f(iva)}</span></div>
          <div class="tot g"><span>Total</span><span>${f(sub + iva)}</span></div>
          <div class="fila-ctl" style="margin-bottom:0"><button class="btn btn-p" id="p-env"${S.ap !== 'borrador' ? ' disabled' : ''}>Enviar para aprobar</button><button class="btn btn-s" id="p-pdf">Ver PDF</button></div>
          ${ap}
        </div></div>
        <p style="font-size:.76rem;color:var(--gris);margin:10px 0 0">Precios y cotización de ejemplo (1 U$S = $ 40). En el sistema usas tu propio catálogo, tu tarifa por hora y tu IVA.</p>`;
    },
    contratos() {
      return `<div class="av-tit"><h3>Contratos de servicio</h3><span class="est nuevo">${S.contratos.length} vigentes</span></div>
        <div class="ctrs">${S.contratos.map(c => {
          const p = Math.min(100, c.usadas / c.hrs * 100), sem = c.vence < 0 ? 'r' : c.vence <= 30 ? 'a' : 'v';
          const txt = c.vence < 0 ? `Venció hace ${-c.vence} días` : `Vence en ${c.vence} días`;
          return `<div class="ctr"><h4>${esc(c.cli)}</h4><small>${esc(c.tipo)}</small>
            <div class="uso${p > 75 ? ' alto' : ''}"><i style="width:${p}%"></i></div>
            <small>${c.usadas} de ${c.hrs} horas incluidas usadas este mes</small>
            <div class="sla"><span>Alta: ${c.sla[0]} h</span><span>Media: ${c.sla[1]} h</span><span>Baja: ${c.sla[2]} h</span></div>
            <p style="margin:10px 0 0;font-size:.82rem"><span class="semaf ${sem}"></span>${txt}</p></div>`;
        }).join('')}</div>
        <p style="font-size:.8rem;color:var(--gris);margin-top:12px">Cada ticket se asocia a un contrato y muestra el tiempo de respuesta comprometido según su prioridad. El sistema avisa antes del vencimiento.</p>`;
    },
    portal() {
      const mios = S.tickets.filter(x => x.cli === 'Estudio Contable Sur');
      return `<div class="av-tit"><h3>Portal de Estudio Contable Sur</h3><span class="est resuelto">Vista del cliente</span></div>
        <div class="portal-g">
          <div class="caja"><h4>Mis casos</h4><ul class="lst">${mios.map(fila).join('')}</ul></div>
          <div class="caja"><h4>Abrir un caso nuevo</h4><form class="nuevo-caso" id="p-nuevo">
            <select id="pn-t" aria-label="Tipo"><option value="I">Algo no funciona (incidente)</option><option value="R">Necesito algo nuevo (requerimiento)</option></select>
            <input id="pn-tit" placeholder="Título, ej.: No anda el correo" aria-label="Título" maxlength="80" required>
            <textarea id="pn-msj" placeholder="Cuéntanos qué pasa" aria-label="Descripción" maxlength="500"></textarea>
            <button class="btn btn-p" type="submit">Enviar caso</button></form></div>
        </div>`;
    }
  };

  let actual = 'tablero';
  const pintar = () => { vista.innerHTML = V[actual](); };
  const ir = v => { actual = v; $$('.app-nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); pintar(); };
  $('.app-nav').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) ir(b.dataset.v); });

  vista.addEventListener('click', e => {
    const tk = e.target.closest('.tk');
    if (tk) { S.abierto = tk.dataset.n; if (actual !== 'tickets') ir('tickets'); else pintar(); $('.det', vista)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); return; }
    const fz = e.target.closest('[data-f]'); if (fz) { S.filtro = fz.dataset.f; pintar(); return; }
    const mo = e.target.closest('[data-m]'); if (mo) { S.moneda = mo.dataset.m; pintar(); return; }
    const del = e.target.closest('[data-del]'); if (del) { S.items.splice(+del.dataset.del, 1); pintar(); return; }
    if (e.target.closest('#p-env')) {
      S.ap = 'enviado'; pintar(); toast('Presupuesto enviado por correo con enlace de aprobación');
      setTimeout(() => { S.ap = 'aprobado'; if (actual === 'presup') pintar(); toast('El cliente aprobó el presupuesto'); }, 2600);
      return;
    }
    if (e.target.closest('#p-pdf')) toast('En el sistema se descarga el PDF con tu logo y tus datos');
  });
  vista.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('tk')) e.target.click(); });
  vista.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'd-est') { const d = S.tickets.find(x => x.n === S.abierto); d.est = t.value; if (['resuelto', 'cerrado'].includes(t.value)) d.sem = 'v'; pintar(); toast(`${d.n} → ${EST[t.value]} · se avisó al cliente por correo`); }
    else if (t.dataset.q != null) { S.items[+t.dataset.q][1] = Math.max(0, +t.value || 0); pintar(); }
    else if (t.id === 'p-add' && t.value !== '') { const i = +t.value, ex = S.items.find(x => x[0] === i); ex ? ex[1]++ : S.items.push([i, 1]); pintar(); }
    else if (t.id === 'p-hs') { S.horas = Math.max(0, +t.value || 0); pintar(); }
    else if (t.id === 'p-mg') { S.margen = Math.max(0, +t.value || 0); pintar(); }
  });
  vista.addEventListener('submit', e => {
    if (e.target.id !== 'p-nuevo') return;
    e.preventDefault();
    const tipo = $('#pn-t').value, tit = $('#pn-tit').value.trim();
    if (!tit) { $('#pn-tit').focus(); return; }
    const ult = S.tickets.filter(x => x.t === tipo).map(x => +x.n.slice(-4)).reduce((a, b) => Math.max(a, b), 0);
    const n = `${tipo}-${anio}-${String(ult + 1).padStart(4, '0')}`;
    S.tickets.unshift({ n, t: tipo, tit, cli: 'Estudio Contable Sur', cat: 'Soporte IT', pri: 'Media', est: 'nuevo', resp: '—', dias: 0, sem: 'v', conv: [['cli', 'Cliente · Pablo', $('#pn-msj').value.trim() || tit]] });
    pintar(); toast(`Caso ${n} creado · el equipo recibió el aviso`);
  });
  pintar();
})();
