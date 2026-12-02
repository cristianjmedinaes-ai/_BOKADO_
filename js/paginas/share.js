// Botones de compartir de la página Nosotros (WhatsApp, Facebook, copiar enlace, menú nativo del celular).
(function () {
  const url = location.origin.startsWith('http') ? location.origin + BK.url('index').replace(/^https?:\/\/[^/]+/, '') : 'https://tu-dominio.com/index.html';
  const text = 'Descubre la gastronomía de Yopal en BOKADO: restaurantes, cartas y opiniones.';
  const $ = id => document.getElementById(id);
  $('shWa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
  $('shFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  $('shCopy').onclick = async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(url); b.textContent = '¡Enlace copiado!'; } catch { prompt('Copia este enlace:', url); }
    setTimeout(() => { b.textContent = 'Copiar enlace'; }, 2000);
  };
  if (navigator.share) { const n = $('shNative'); n.style.display = ''; n.onclick = () => navigator.share({ title: 'BOKADO Yopal', text, url }).catch(() => {}); }
})();
