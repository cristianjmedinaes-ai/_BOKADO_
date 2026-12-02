// Muestra las promociones de cuentas Premium bajo el hero (inicio) y bajo el hero de cada categoría
(function () {
  const box = document.getElementById('promos'); if (!box) return;
  const cat = document.body.dataset.cat || '';
  window.bokadoApi('/api/anuncios' + (cat ? '?categoria=' + encodeURIComponent(cat) : ''))
    .then(list => {
      if (!Array.isArray(list) || !list.length) return;
      box.innerHTML = '<h2>Promociones destacadas</h2><p class="sub">Publicidad de restaurantes aliados</p><div class="promo-grid"></div>';
      list.slice(0, 6).forEach(a => {
        const el = document.createElement(a.enlace ? 'a' : 'div'); el.className = 'promo';
        if (a.enlace) { el.href = a.enlace; el.target = '_blank'; el.rel = 'noopener sponsored'; }
        el.innerHTML = '<div class="promo-img"><span class="promo-tag">PROMOCIÓN</span></div><div class="promo-body"><h3></h3><p class="rest"></p><p></p><small></small></div>';
        el.querySelector('.promo-img').style.setProperty('--img', 'url("' + BK.res(String(a.imagen)).replace(/["\\]/g, '') + '")');
        el.querySelector('h3').textContent = a.titulo; el.querySelector('.rest').textContent = a.restaurante;
        el.querySelectorAll('p')[1].textContent = a.texto; el.querySelector('small').textContent = 'Vigente hasta ' + a.hasta.split('-').reverse().join('/');
        box.querySelector('.promo-grid').appendChild(el);
      });
      box.hidden = false;
    }).catch(() => {});
})();
