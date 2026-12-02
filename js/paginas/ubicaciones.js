// Página de Ubicaciones: junta TODOS los restaurantes de restaurantes.js por zona, con buscador, mapa (con consentimiento) y calificación de Google.
(function () {
  const $ = id => document.getElementById(id);
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (typeof CATEGORIAS === 'undefined') { $('ubList').innerHTML = '<p class="ub-note">No se pudo cargar restaurantes.js</p>'; return; }

  // Zona según la dirección (cuando no hay dirección: "Por confirmar")
  function zonaDe(a) {
    const t = norm(a);
    if (!t) return 'Dirección por confirmar';
    if (/pedregal/.test(t)) return 'Pedregal';
    if (/helechos/.test(t)) return 'Helechos';
    if (/\bkm\b|via /.test(t)) return 'Vías de salida de Yopal';
    return 'Centro y alrededores';
  }
  const ZONAS = ['Centro y alrededores', 'Pedregal', 'Helechos', 'Vías de salida de Yopal', 'Dirección por confirmar'];

  const all = [];
  Object.entries(CATEGORIAS).forEach(([cat, C]) => C.items.forEach((r, i) => {
    const tema = r[4] || cat, zona = zonaDe(r[2]);
    all.push({ name: r[0], d: r[1], a: r[2] || '', t: r[3] || '', tema, g: typeof r[5] === 'number' ? r[5] : null, cat, catName: C.t, zona, img: r[6] || C.imgs[i % C.imgs.length], bg: r[7] || '',
      hay: norm([r[0], r[1], r[2], C.t, zona].join(' ')) });
  }));
  $('ubCat').innerHTML = '<option value="">Todas las categorías</option>' + Object.entries(CATEGORIAS).map(([k, C]) => '<option value="' + k + '">' + esc(C.t) + '</option>').join('');
  $('ubZona').innerHTML = '<option value="">Todas las zonas</option>' + ZONAS.map(z => '<option>' + z + '</option>').join('');

  const maps = r => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.name + (r.a ? ' ' + r.a : '') + ' Yopal Casanare');
  const dir = r => 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(r.name + (r.a ? ' ' + r.a : '') + ' Yopal Casanare');
  const stars = n => { const f = Math.round(n); return '★'.repeat(f) + '☆'.repeat(5 - f); };
  const fmt = n => String(n).replace('.', ',');

  // ---------- Mapa embebido (solo con consentimiento de cookies de terceros) ----------
  let mapQ = 'restaurantes en Yopal Casanare';
  function paintMap() {
    const box = $('mapBox');
    if (window.bokadoConsent && window.bokadoConsent.maps()) {
      box.innerHTML = '<iframe title="Mapa de restaurantes en Yopal" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent(mapQ) + '&output=embed"></iframe>';
    } else {
      box.innerHTML = '<div class="ub-map-lock"><b>🗺️ Mapa de Google</b><p>Para mostrar el mapa necesitamos tu permiso para cargar contenido de Google.</p><button type="button" class="acc-btn" id="mapOk">Aceptar y ver el mapa</button><a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQ) + '" target="_blank" rel="noopener">o abrir en Google Maps ↗</a></div>';
      $('mapOk').onclick = () => { try { localStorage.setItem('bk_consent', JSON.stringify({ v: 1, maps: true, t: Date.now() })); } catch {} document.cookie = 'bk_consent=1; Max-Age=' + 180 * 86400 + '; Path=/; SameSite=Lax'; location.reload(); };
    }
  }
  if (window.bokadoConsent) window.bokadoConsent.onChange(paintMap);
  paintMap();

  // ---------- Calificación de Google (si el servidor tiene la clave) ----------
  let googleOn = true;
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; seen.unobserve(e.target);
    const r = e.target._r; if (!googleOn || !window.bokadoApi) return;
    window.bokadoApi('/api/calificacion?r=' + encodeURIComponent(r.name)).then(d => {
      if (!d.disponible) { googleOn = false; return; }
      if (d.rating) { r.g = d.rating; r.total = d.total; e.target.querySelector('.ub-rate').innerHTML = rate(r); }
      if (d.direccion && !r.a) { const l = e.target.querySelector('.ub-addr'); l.textContent = '📍 ' + d.direccion + ' (según Google)'; l.classList.remove('miss'); }
    }).catch(() => { googleOn = false; });
  }), { rootMargin: '200px' });

  const rate = r => r.g
    ? '<span class="ub-stars" aria-label="Calificación ' + fmt(r.g) + ' de 5">' + stars(r.g) + '</span> <b>' + fmt(r.g) + '</b><small> en Google' + (r.total ? ' · ' + r.total.toLocaleString('es-CO') + ' reseñas' : '') + '</small>'
    : '<a class="ub-rate-link" href="' + maps(r) + '" target="_blank" rel="noopener">⭐ Ver calificación en Google ↗</a>';

  function card(r) {
    const href = BK.url('restaurante', new URLSearchParams({ c: r.cat, n: r.name, a: r.a, t: r.t, i: r.img, m: r.tema, ...(r.bg ? { b: r.bg } : {}) }).toString());
    const el = document.createElement('article'); el.className = 'ub-card'; el._r = r;
    el.innerHTML = '<div class="ub-top"><h3>' + esc(r.name) + '</h3><span class="ub-chip">' + esc(r.catName) + '</span></div>' +
      '<p class="ub-desc">' + esc(r.d) + '</p>' +
      '<p class="ub-addr' + (r.a ? '' : ' miss') + '">' + (r.a ? '📍 ' + esc(r.a) : '📍 Dirección por confirmar — consúltala en Google Maps') + '</p>' +
      (r.t ? '<p class="ub-tel">📞 ' + esc(r.t) + '</p>' : '') +
      '<div class="ub-rate">' + rate(r) + '</div>' +
      '<div class="ub-btns"><button type="button" class="acc-btn ub-pin">Ubicar en el mapa</button><a class="acc-btn alt" target="_blank" rel="noopener" href="' + dir(r) + '">Cómo llegar</a><a class="acc-btn alt" href="' + esc(href) + '">Carta y opiniones</a></div>';
    el.querySelector('.ub-pin').onclick = () => {
      mapQ = r.name + (r.a ? ' ' + r.a : '') + ' Yopal Casanare'; $('mapLabel').innerHTML = 'Mostrando: <b>' + esc(r.name) + '</b>' + (r.a ? ' — ' + esc(r.a) : '');
      paintMap(); $('mapBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    seen.observe(el); return el;
  }

  function render() {
    const q = norm($('ubQ').value).trim().split(/\s+/).filter(Boolean), cat = $('ubCat').value, zona = $('ubZona').value, ord = $('ubOrd').value;
    let arr = all.filter(r => (!cat || r.cat === cat) && (!zona || r.zona === zona) && q.every(w => r.hay.includes(w)));
    const byName = (a, b) => a.name.localeCompare(b.name, 'es');
    arr.sort(ord === 'rating' ? (a, b) => (b.g || 0) - (a.g || 0) || byName(a, b) : ord === 'dir' ? (a, b) => (!!b.a - !!a.a) || byName(a, b) : byName);
    $('ubCount').textContent = arr.length + (arr.length === 1 ? ' restaurante' : ' restaurantes') + ' de ' + all.length;
    $('ubEmpty').style.display = arr.length ? 'none' : 'block';
    const box = $('ubList'); box.innerHTML = '';
    const grupos = ord === 'az' || ord === 'dir' ? ZONAS : [''];
    grupos.forEach(z => {
      const g = z ? arr.filter(r => r.zona === z) : arr; if (!g.length) return;
      const sec = document.createElement('section'); sec.className = 'ub-zone';
      if (z) sec.innerHTML = '<h2>' + z + ' <small>' + g.length + '</small></h2>';
      const grid = document.createElement('div'); grid.className = 'ub-grid'; g.forEach(r => grid.appendChild(card(r)));
      sec.appendChild(grid); box.appendChild(sec);
    });
  }
  ['input', 'change'].forEach(ev => ['ubQ', 'ubCat', 'ubZona', 'ubOrd'].forEach(id => $(id).addEventListener(ev, render)));
  const p = new URLSearchParams(location.search); if (p.get('q')) $('ubQ').value = p.get('q');
  render();
})();
