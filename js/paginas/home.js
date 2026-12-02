// Relleno del inicio: cifras reales (salen de restaurantes.js), sugerencias del día y botón Premium.
(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const cp = $('ctaPremium'); if (cp) cp.onclick = e => { e.preventDefault(); window.bokadoOpenAuth && window.bokadoOpenAuth('premium'); };

  // ---- Laterales: "PROMO DE HOY $$$" (rectángulo que baja con el scroll) ----
  (function () {
    const sides = [...document.querySelectorAll('.promo-side')], body = document.querySelector('.page-body');
    if (!sides.length || !body) return;
    let list = [];
    const paint = (el, n) => {
      const a = list.length ? list[(n + +el.dataset.side) % list.length] : null;
      const head = '<div class="ps-head"><span>PROMO DE HOY</span><b>$$$</b></div>';
      if (!a) { el.innerHTML = head + '<div class="ps-body"><p class="ps-big">¡Tu restaurante aquí!</p><p>Anuncia tus promociones frente a todos los comensales de Yopal.</p><a class="ps-btn" href="' + BK.url('hablemos') + '">Quiero anunciar</a></div>'; return; }
      el.innerHTML = head + '<div class="ps-img" style="background-image:url(\'' + BK.res(String(a.imagen)).replace(/["'\\()]/g, '') + '\')"></div><div class="ps-body"><p class="ps-rest"></p><p class="ps-big"></p><p class="ps-txt"></p>' + (a.enlace ? '<a class="ps-btn" target="_blank" rel="noopener sponsored">Ver promo</a>' : '') + '</div>';
      el.querySelector('.ps-rest').textContent = a.restaurante; el.querySelector('.ps-big').textContent = a.titulo; el.querySelector('.ps-txt').textContent = a.texto;
      const l = el.querySelector('.ps-btn'); if (l) l.href = a.enlace;
    };
    let n = 0; const all = () => sides.forEach(el => paint(el, n));
    all();
    window.bokadoApi('/api/anuncios').then(l => { if (Array.isArray(l)) { list = l; all(); } }).catch(() => {});
    setInterval(() => { if (list.length > 1) { n++; all(); } }, 7000);
  })();

  if (typeof CATEGORIAS === 'undefined') return;

  const all = [];
  Object.entries(CATEGORIAS).forEach(([cat, C]) => C.items.forEach((r, i) => all.push({ cat, catName: C.t, name: r[0], d: r[1], a: r[2] || '', t: r[3] || '', tema: r[4] || cat, img: r[6] || C.imgs[i % C.imgs.length], bg: r[7] || '' })));
  const href = r => BK.url('restaurante', new URLSearchParams({ c: r.cat, n: r.name, a: r.a, t: r.t, i: r.img, m: r.tema, ...(r.bg ? { b: r.bg } : {}) }).toString());

  // ---- cifras con conteo animado ----
  const nums = { restaurantes: all.length, categorias: Object.keys(CATEGORIAS).length, direcciones: all.filter(r => r.a).length };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const end = nums[e.target.dataset.count], t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 1100); e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .4 });
  document.querySelectorAll('[data-count]').forEach(b => { b.textContent = nums[b.dataset.count]; io.observe(b); b.textContent = 0; });

  // ---- sugerencias del día: una por categoría distinta, cambian cada día ----
  const day = Math.floor(Date.now() / 864e5), cats = Object.keys(CATEGORIAS);
  const pick = (cat, salt) => { const l = all.filter(r => r.cat === cat); return l[(day * 7 + salt * 3) % l.length]; };
  const start = day % cats.length, picks = [0, 1, 2, 3].map(k => pick(cats[(start + k * 2) % cats.length], k));
  $('pickGrid').innerHTML = picks.map(r => '<a class="pick' + (r.bg ? ' logo' : '') + '" href="' + esc(href(r)) + '" style="--img:url(\'' + esc(BK.res(r.img)) + '\');--bgc:' + esc(r.bg || 'transparent') + '"><span class="pick-chip">' + esc(r.catName) + '</span><h3>' + esc(r.name) + '</h3><p>' + esc(r.d) + '</p><span class="pick-go">Ver carta →</span></a>').join('');
  $('surprise').onclick = () => { location.href = href(all[Math.floor(Math.random() * all.length)]); };
})();
