(function () {
  const go = () => {
    // ---- Resumen en el header ----
    const header = document.querySelector('header'), logo = header && header.querySelector('.logo');
    if (logo && !header.querySelector('.header-tagline')) {
      const t = document.createElement('p'); t.className = 'header-tagline';
      t.textContent = 'Guía gastronómica de Yopal: explora restaurantes por categoría, mira su carta y lee opiniones reales de otros comensales.';
      logo.after(t);
    }

    // ---- Animación de inicio (solo en el inicio, una vez por sesión) ----
    if (document.getElementById('categoriesGrid') && logo && !sessionStorage.getItem('bk_splash')) {
      sessionStorage.setItem('bk_splash', '1');
      const sp = document.createElement('div'); sp.id = 'splash';
      const sl = document.createElement('div'); sl.className = 'splash-logo';
      sl.innerHTML = 'BOKADO<small>YOPAL, CASANARE</small>'; sl.style.letterSpacing = '.1em';
      document.body.append(sp, sl); logo.classList.add('hidden');
      setTimeout(() => {
        const r = logo.getBoundingClientRect();
        const s = parseFloat(getComputedStyle(logo).fontSize) / parseFloat(getComputedStyle(sl).fontSize);
        sl.classList.add('go');
        sl.style.left = r.left + 'px'; sl.style.top = r.top + 'px';
        sl.style.transform = 'translate(0,0) scale(' + s + ')';
        sp.classList.add('out');
        setTimeout(() => { logo.classList.remove('hidden'); sl.remove(); sp.remove(); }, 1100);
      }, 2200);
    }

    // ---- Tarjetas acordeón: en celular el primer toque abre, el segundo entra ----
    if (matchMedia('(hover:none)').matches) document.querySelectorAll('a.card').forEach(c => c.addEventListener('click', e => {
      if (!c.classList.contains('open')) { e.preventDefault(); document.querySelectorAll('.card.open').forEach(x => x.classList.remove('open')); c.classList.add('open'); }
    }));
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .15 });
    document.querySelectorAll('.acc-row:not(.in)').forEach(r => { r.classList.add('pre'); rio.observe(r); });

    // ---- Aparición al hacer scroll ----
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); setTimeout(() => { e.target.style.transitionDelay = ''; }, 1000); }
    }), { threshold: .12 });
    document.querySelectorAll('.about-card,.review-box,.rest-section .menu-item').forEach((el, i) => {
      el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el);
    });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go();
})();
