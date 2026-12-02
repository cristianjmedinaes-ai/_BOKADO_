// Transición del hero: prisma 3D de 5 imágenes que gira cada 5 segundos (en bucle)
(function () {
  const ring = document.getElementById('hdRing'), dots = document.getElementById('hdDots'); if (!ring) return;
  const n = ring.children.length; let step = 0, timer;
  for (let i = 0; i < n; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Imagen ' + (i + 1));
    b.onclick = () => { step += (i - (step % n) + n) % n; paint(); restart(); }; dots.appendChild(b);
  }
  function paint() { ring.style.setProperty('--a', step); [...dots.children].forEach((b, i) => b.classList.toggle('on', i === step % n)); }
  function restart() { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) { step++; paint(); } }, 5000); }
  ring.querySelectorAll('.hd-face').forEach(f => { const m = /url\(['"]?([^'")]+)/.exec(f.getAttribute('style') || ''); if (m) new Image().src = m[1]; });
  paint(); restart();
})();
