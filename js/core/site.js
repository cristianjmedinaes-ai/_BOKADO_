// Piezas comunes de BOKADO en todas las páginas: aviso de cookies (con preferencias), pie de página, botón "subir" y enlace para saltar al contenido.
(function () {
  const IG = 'https://www.instagram.com/_bokadoyopal_', FB = 'https://www.facebook.com/1BokadoYopal1';
  const KEY = 'bk_consent', VER = 1;
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} document.cookie = 'bk_consent=' + (v.maps ? '1' : '0') + '; Max-Age=' + 180 * 86400 + '; Path=/; SameSite=Lax'; }
  };
  const listeners = [];
  window.bokadoConsent = {
    decided: () => { const c = store.get(); return !!(c && c.v === VER); },
    maps: () => { const c = store.get(); return !!(c && c.v === VER && c.maps); },
    open: () => openPrefs(),
    onChange: f => listeners.push(f)
  };
  function save(maps) { store.set({ v: VER, maps: !!maps, t: Date.now() }); listeners.forEach(f => f()); window.dispatchEvent(new CustomEvent('bokado:consent')); }

  const ready = f => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f();
  const el = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; };
  const iconIG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5zM17.2 5.8a1.1 1.1 0 1 1-1.1 1.1 1.1 1.1 0 0 1 1.1-1.1z"/></svg>';
  const iconFB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8A19 19 0 0 0 14.4 3.7c-2.6 0-4.2 1.6-4.2 4.4v2.4H7.4v3.3h2.8V22h3.3z"/></svg>';
  window.BOKADO_SOCIAL = { IG, FB, iconIG, iconFB };

  // ---------- Cookies ----------
  let modal;
  function openPrefs() {
    if (modal) modal.remove();
    const c = store.get() || {};
    modal = el('<div class="cc-modal" role="dialog" aria-modal="true" aria-labelledby="ccT"><div class="cc-box"><button type="button" class="cc-x" aria-label="Cerrar">&times;</button><h2 id="ccT">Preferencias de cookies</h2><p>Elige qué podemos usar en tu navegador. Puedes cambiarlo cuando quieras desde el pie de página. Más detalle en la <a href="' + BK.url('cookies') + '">Política de Cookies</a>.</p>' +
      '<div class="cc-row"><div><b>Necesarias</b><small>Mantienen tu sesión iniciada, recuerdan esta elección y hacen funcionar el sitio. Siempre activas.</small></div><label class="cc-sw"><input type="checkbox" checked disabled><span></span></label></div>' +
      '<div class="cc-row"><div><b>Contenido de terceros (mapas)</b><small>Muestra el mapa de Google Maps en Ubicaciones. Google puede colocar sus propias cookies.</small></div><label class="cc-sw"><input type="checkbox" id="ccMaps"' + (c.maps ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="cc-act"><button type="button" class="cc-btn alt" id="ccSave">Guardar preferencias</button><button type="button" class="cc-btn" id="ccAll">Aceptar todas</button></div></div></div>');
    document.body.appendChild(modal);
    const close = () => { modal.remove(); modal = null; };
    modal.querySelector('.cc-x').onclick = close;
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.querySelector('#ccSave').onclick = () => { save(modal.querySelector('#ccMaps').checked); close(); hideBanner(); };
    modal.querySelector('#ccAll').onclick = () => { save(true); close(); hideBanner(); };
    modal.querySelector('#ccAll').focus();
  }
  let banner;
  function hideBanner() { const b = banner; banner = null; if (b) { b.classList.remove('on'); setTimeout(() => b.remove(), 400); } }
  function showBanner() {
    banner = el('<div class="cc-banner" role="region" aria-label="Aviso de cookies"><p><b>Usamos cookies.</b> Las necesarias mantienen tu sesión y el sitio funcionando; las de terceros (mapas de Google) solo se activan si las aceptas. <a href="' + BK.url('cookies') + '">Saber más</a></p><div class="cc-act"><button type="button" class="cc-btn alt" id="ccCfg">Configurar</button><button type="button" class="cc-btn alt" id="ccNec">Solo necesarias</button><button type="button" class="cc-btn" id="ccOk">Aceptar todas</button></div></div>');
    document.body.appendChild(banner); requestAnimationFrame(() => banner.classList.add('on'));
    banner.querySelector('#ccOk').onclick = () => { save(true); hideBanner(); };
    banner.querySelector('#ccNec').onclick = () => { save(false); hideBanner(); };
    banner.querySelector('#ccCfg').onclick = openPrefs;
  }

  // ---------- Pie de página común ----------
  const CATS = [['comidallanera', 'Comida Llanera'], ['comidadelmar', 'Mar y Río'], ['almuerzoydesayunos', 'Desayunos y Almuerzos'], ['comidasrapidas', 'Comidas Rápidas'], ['polloasado', 'Pollo Asado & Broaster'], ['comidamexicana', 'Comida Mexicana'], ['postreriaypasteleria', 'Postrería y Pastelería'], ['experienciasnuevas', 'Nuevas Experiencias']];
  function footer() {
    document.querySelectorAll('.main-footer').forEach(f => f.remove());
    const f = el('<footer class="main-footer site-footer"><div class="sf-grid">' +
      '<div class="sf-col sf-brand"><a href="' + BK.url('index') + '" class="sf-logo">BOKADO</a><p>La guía gastronómica de Yopal, Casanare. Restaurantes, cartas y opiniones reales en un solo lugar.</p>' +
      '<div class="sf-social"><a href="' + IG + '" target="_blank" rel="noopener" aria-label="Instagram de BOKADO">' + iconIG + '</a><a href="' + FB + '" target="_blank" rel="noopener" aria-label="Facebook de BOKADO">' + iconFB + '</a></div></div>' +
      '<nav class="sf-col" aria-label="Categorías"><h4>Explora</h4>' + CATS.map(c => '<a href="' + BK.url(c[0]) + '">' + c[1] + '</a>').join('') + '</nav>' +
      '<nav class="sf-col" aria-label="BOKADO"><h4>BOKADO</h4><a href="' + BK.url('nosotros') + '">Nosotros</a><a href="' + BK.url('ubicaciones') + '">Ubicaciones</a><a href="' + BK.url('hablemos') + '">Hablemos</a><a href="' + BK.url('premium') + '">Restaurantes Premium</a></nav>' +
      '<nav class="sf-col" aria-label="Legal"><h4>Legal</h4><a href="' + BK.url('terminos') + '">Términos y Condiciones</a><a href="' + BK.url('privacidad') + '">Política de Privacidad</a><a href="' + BK.url('cookies') + '">Política de Cookies</a><button type="button" class="sf-link" id="sfCookies">Configurar cookies</button></nav>' +
      '</div><div class="sf-bottom"><span>BOKADO Yopal &copy; 2026 — Todos los derechos reservados</span><span>Desarrollado por <strong>Cristian Medina</strong> &amp; <strong>Andres Vargas</strong></span></div></footer>');
    document.body.appendChild(f);
    f.querySelector('#sfCookies').onclick = openPrefs;
  }

  ready(() => {
    // Saltar al contenido (accesibilidad)
    const main = document.querySelector('main') || document.querySelector('.hero');
    if (main) { if (!main.id) main.id = 'contenido'; const s = el('<a class="skip-link" href="#' + main.id + '">Saltar al contenido</a>'); document.body.prepend(s); }
    footer();
    // Botón volver arriba
    const up = el('<button type="button" class="to-top" aria-label="Volver arriba">↑</button>'); document.body.appendChild(up);
    up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
    addEventListener('scroll', () => up.classList.toggle('on', scrollY > 700), { passive: true });
    if (!window.bokadoConsent.decided()) setTimeout(showBanner, 900);
  });
})();
