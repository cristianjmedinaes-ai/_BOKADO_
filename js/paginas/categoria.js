(function () {
  window.__bokadoCat = true;
  const cat = document.body.dataset.cat, C = CATEGORIAS[cat]; if (!C) return;
  const $ = id => document.getElementById(id);
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  document.title = C.t + ' - BOKADO Yopal';
  $('hSpan').textContent = C.t.toUpperCase();
  const hero = $('hero'); hero.querySelector('h1').textContent = C.h; hero.querySelector('p').textContent = C.p;
  hero.style.backgroundImage = 'linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.65)),url("' + C.hero + '")';

  // Datos de cada restaurante + texto de búsqueda (nombre, descripción y platos de su carta)
  const list = C.items.map((r, i) => {
    const key = cat + '__' + slug(r[0]), tema = r[4] || cat;
    const carta = (typeof CARTAS !== 'undefined' && CARTAS[key]) || (typeof CARTAS_BASE !== 'undefined' && CARTAS_BASE[tema]) || [];
    const platos = carta.map(s => s.items.map(x => x[0]).join(' ')).join(' ');
    return { name: r[0], d: r[1], a: r[2], t: r[3], tema, img: r[6] || C.imgs[i % C.imgs.length], bg: r[7] || '', hay: norm([r[0], r[1], r[2], platos].join(' ')) };
  });

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  const touch = matchMedia('(hover:none)').matches;

  function panel(r) {
    const href = BK.url('restaurante', new URLSearchParams({ c: cat, n: r.name, a: r.a, t: r.t, i: r.img, m: r.tema, ...(r.bg ? { b: r.bg } : {}) }).toString());
    const p = document.createElement('article'); p.className = 'card'; p.tabIndex = 0; p.style.setProperty('--img', 'url("' + BK.res(r.img) + '")'); if (r.bg) { p.classList.add('logo'); p.style.setProperty('--bgc', r.bg); }
    p.innerHTML = '<h3 class="card-title"></h3><div class="acc-info"><p class="card-subtext"></p><p class="acc-line"></p><div><a class="acc-btn" href="' + href.replace(/"/g, '&quot;') + '">Ver carta y opiniones →</a><a class="acc-btn alt" target="_blank" rel="noopener">Ver en Maps</a></div></div>';
    p.querySelector('.card-title').textContent = r.name;
    p.querySelector('.card-subtext').textContent = r.d;
    p.querySelector('.acc-line').textContent = [r.a && '📍 ' + r.a, r.t && '📞 ' + r.t].filter(Boolean).join('  ·  ');
    p.querySelector('.alt').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.name + ' Yopal Casanare');
    p.addEventListener('click', e => {
      if (e.target.closest('a')) return;
      if (touch && !p.classList.contains('open')) { document.querySelectorAll('.card.open').forEach(x => x.classList.remove('open')); p.classList.add('open'); return; }
      location.href = href;
    });
    return p;
  }

  // Reparte los restaurantes en filas equilibradas (máx. 4 por fila)
  function render(arr) {
    const box = $('rows'); box.innerHTML = '';
    $('qCount').textContent = arr.length + (arr.length === 1 ? ' restaurante' : ' restaurantes');
    $('qEmpty').style.display = arr.length ? 'none' : 'block';
    const rows = Math.ceil(arr.length / 4), base = Math.floor(arr.length / rows), extra = arr.length % rows;
    let k = 0;
    for (let i = 0; i < rows; i++) {
      const n = base + (i < extra ? 1 : 0), row = document.createElement('div'); row.className = 'acc-row';
      arr.slice(k, k + n).forEach(r => row.appendChild(panel(r))); k += n;
      row.classList.add('pre'); box.appendChild(row); io.observe(row);
    }
  }

  $('qRest').addEventListener('input', e => {
    const q = norm(e.target.value).trim().split(/\s+/).filter(Boolean);
    render(list.filter(r => q.every(w => r.hay.includes(w))));
  });
  render(list);
})();
