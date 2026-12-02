// Acceso de BOKADO: modal con 3 pestañas (Ingresar · Crear cuenta · Premium) conectado a la API propia (server/server.js).
// Los datos los maneja js/core/api.js según js/config.js.
(function () {
  const api = (p, o) => window.bokadoApi(p, o);   // js/core/api.js elige: servidor Node · Supabase · demostración


  const $ = id => document.getElementById(id);
  const old = $('authModalOverlay'); if (old) old.remove();            // quita modales antiguos (Supabase)
  const modal = document.createElement('div'); modal.id = 'authModalOverlay'; modal.className = 'auth-modal-overlay';
  modal.innerHTML = `<div class="login-wrapper"><button type="button" class="btn-close-modal" id="closeAuthModal" aria-label="Cerrar">&times;</button>
  <div class="login-card"><div class="glow-blob blob-1"></div><div class="glow-blob blob-2"></div><div class="dark-overlay"></div>
  <div class="view-container">
    <div class="auth-tabs"><button type="button" data-v="login">Ingresar</button><button type="button" data-v="register">Crear cuenta</button><button type="button" data-v="premium">Premium</button></div>
    <form class="av" data-view="login" autocomplete="on"><div class="title">Bienvenido a BOKADO</div><p class="subtitle">Ingresa para comentar en los restaurantes.</p>
      <div class="input-group"><input class="input-field" name="login" placeholder="Correo electrónico" required autocomplete="username"></div>
      <div class="input-group"><input class="input-field" name="password" type="password" placeholder="Contraseña" required autocomplete="current-password"><button type="button" class="pw-eye" aria-label="Mostrar contraseña">👁️</button></div>
      <button class="btn-submit" type="submit">Iniciar sesión</button><div class="auth-msg"></div><p class="auth-note">¿Olvidaste tu clave? Escríbenos desde la sección Hablemos.</p></form>
    <form class="av" data-view="register" autocomplete="on"><div class="title">Crear cuenta</div><p class="subtitle">Gratis. Solo para dejar tus opiniones.</p>
      <div class="input-group"><input class="input-field" name="nombre" placeholder="Nombre completo" required maxlength="60" autocomplete="name"></div>
      <div class="input-group"><input class="input-field" name="email" type="email" placeholder="Correo electrónico" required autocomplete="email"></div>
      <div class="input-group"><input class="input-field" name="password" type="password" placeholder="Contraseña (mínimo 8 caracteres)" required minlength="8" autocomplete="new-password"><button type="button" class="pw-eye" aria-label="Mostrar contraseña">👁️</button></div>
      <label class="terms-check"><input type="checkbox" name="acepto" required><span>He leído y acepto los <a href="' + BK.url('terminos') + '" target="_blank" rel="noopener">Términos y Condiciones</a> y la <a href="privacidad.html" target="_blank" rel="noopener">Política de Privacidad</a>, y autorizo el tratamiento de mis datos.</span></label>
      <button class="btn-submit" type="submit">Registrarse</button><div class="auth-msg"></div></form>
    <form class="av" data-view="premium" autocomplete="on"><div class="title">Acceso Premium</div><p class="subtitle">Para restaurantes aliados: publica promociones en el inicio y en tu categoría.</p>
      <div class="input-group"><input class="input-field" name="login" placeholder="Usuario Premium" required autocomplete="username"></div>
      <div class="input-group"><input class="input-field" name="password" type="password" placeholder="Contraseña" required autocomplete="current-password"><button type="button" class="pw-eye" aria-label="Mostrar contraseña">👁️</button></div>
      <button class="btn-submit" type="submit">Entrar a mi panel</button><div class="auth-msg"></div><p class="auth-note">Las cuentas Premium las entrega el equipo de BOKADO.</p></form>
  </div></div></div>`;
  document.body.appendChild(modal);

  const forms = [...modal.querySelectorAll('form')], tabs = [...modal.querySelectorAll('.auth-tabs button')];
  function show(v) {
    forms.forEach(f => f.classList.toggle('on', f.dataset.view === v)); tabs.forEach(t => t.classList.toggle('on', t.dataset.v === v));
    modal.querySelectorAll('.auth-msg').forEach(m => { m.textContent = ''; m.className = 'auth-msg'; });
  }
  function open(v) { show(v || 'login'); modal.classList.add('active'); const c = $('closeMenuBtn'); if (c) c.click(); setTimeout(() => { const i = modal.querySelector('.av.on input'); i && i.focus(); }, 120); }
  const close = () => modal.classList.remove('active');
  window.bokadoOpenAuth = open;
  tabs.forEach(t => t.onclick = () => show(t.dataset.v));
  $('closeAuthModal').onclick = close;
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  modal.querySelectorAll('.pw-eye').forEach(b => b.onclick = () => { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; });

  forms.forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault(); const v = f.dataset.view, msg = f.querySelector('.auth-msg'), d = Object.fromEntries(new FormData(f)), btn = f.querySelector('.btn-submit');
    if (v === 'register') d.acepto = !!d.acepto;
    msg.className = 'auth-msg'; msg.textContent = 'Un momento…'; btn.disabled = true;
    try {
      const r = v === 'register' ? await api('/api/registro', { method: 'POST', body: d }) : await api('/api/login', { method: 'POST', body: { ...d, premium: v === 'premium' } });
      msg.className = 'auth-msg ok'; msg.textContent = v === 'register' ? '¡Cuenta creada!' : '¡Bienvenido!';
      setUser(r.user); f.reset();
      setTimeout(() => { close(); if (r.user.role === 'premium' && v === 'premium') location.href = BK.url('premium'); }, 500);
    } catch (err) { msg.textContent = err.message; }
    btn.disabled = false;
  }));

  // ---------- Botones del header / menú ----------
  const authBox = $('authMenuContainer'), userBox = $('userLoggedContainer'), emailEl = $('userEmailDisplay'), outBtn = $('btnLogout');
  function bind(id, v) { const el = $(id); if (el) el.onclick = e => { e.preventDefault(); open(v); }; }
  bind('btnOpenLogin', 'login'); bind('btnOpenRegister', 'register');
  if (authBox && !$('btnOpenPremium')) { const a = document.createElement('a'); a.href = '#'; a.id = 'btnOpenPremium'; a.className = 'btn-auth btn-premium'; a.textContent = 'Premium'; authBox.appendChild(a); bind('btnOpenPremium', 'premium'); }
  if (userBox && !$('btnPanel')) { const a = document.createElement('a'); a.href = BK.url('premium'); a.id = 'btnPanel'; a.className = 'btn-auth btn-premium'; a.textContent = 'Mi panel'; a.style.display = 'none'; userBox.insertBefore(a, outBtn || null); }
  if (outBtn) outBtn.onclick = async () => { try { await api('/api/logout', { method: 'POST', body: {} }); } catch {} setUser(null); if (/premium\.html$/.test(location.pathname)) location.href = BK.url('index'); };

  function setUser(u) {
    window.bokadoUser = u || null;
    if (authBox) authBox.style.display = u ? 'none' : '';
    if (userBox) userBox.style.display = u ? 'flex' : 'none';
    if (emailEl && u) emailEl.textContent = u.nombre + (u.role === 'premium' ? ' · Premium' : '');
    const p = $('btnPanel'); if (p) p.style.display = u && u.role === 'premium' ? '' : 'none';
    window.dispatchEvent(new CustomEvent('bokado:auth', { detail: u || null }));
  }
  api('/api/yo').then(r => setUser(r.user)).catch(() => setUser(null));
})();
