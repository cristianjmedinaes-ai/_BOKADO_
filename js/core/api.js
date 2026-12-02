// Capa de datos de BOKADO. Expone window.bokadoApi(ruta, opciones) con las mismas rutas en los tres modos:
//   'servidor'  -> tu servidor Node (server/server.js)
//   'supabase'  -> Supabase (Auth + base de datos) llamado directo desde el navegador, ideal para GitHub Pages
//   'local'     -> modo demostración: todo se guarda en localStorage de ESTE navegador (no se comparte)
// Elige el modo en js/config.js.
(function () {
  const CFG = window.BOKADO_CONFIG || {};
  const LEGAL_VERSION = '2026-12-01';                       // súbela si cambias términos o privacidad
  let modo = CFG.modo || 'auto';
  if (modo === 'auto') modo = (CFG.supabaseUrl && CFG.supabaseKey) ? 'supabase' : ((CFG.servidor || window.BOKADO_API) ? 'servidor' : 'local');
  window.bokadoModo = modo;

  // ---------- utilidades ----------
  const hoy = () => new Date().toISOString().slice(0, 10);
  const fail = (m, code) => Object.assign(new Error(m), { code: code || 400 });
  const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const norm = s => String(s || '').trim().toLowerCase();
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(16).slice(2));
  const okUrl = u => /^https?:\/\/[^\s]+$/i.test(u) || /^img\/[\w\-./]+$/i.test(u);
  const parse = (path, o) => { const u = new URL(path, 'http://x'); return { m: (o && o.method) || 'GET', p: u.pathname, q: u.searchParams, b: (o && o.body) || {} }; };
  const ASPECTOS = ['Comida', 'Atención', 'Ambiente', 'Precio', 'General'];

  // Validaciones compartidas (las mismas del servidor)
  const V = {
    registro(b) {
      const email = norm(b.email), nombre = str(b.nombre, 60), pw = String(b.password || '');
      if (nombre.length < 2) throw fail('Escribe tu nombre.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 80) throw fail('Correo no válido.');
      if (pw.length < 8 || pw.length > 100) throw fail('La contraseña debe tener al menos 8 caracteres.');
      if (b.acepto !== true) throw fail('Debes aceptar los Términos y Condiciones y la Política de Privacidad para crear tu cuenta.');
      return { email, nombre, pw };
    },
    comentario(b) {
      const texto = str(b.texto, 600), cal = parseInt(b.calificacion, 10), asp = ASPECTOS.includes(b.aspecto) ? b.aspecto : 'General', rest = str(b.restaurante, 120);
      if (!/^[\w\-]+__[\w\-]+$/.test(rest)) throw fail('Restaurante no válido.');
      if (!(cal >= 1 && cal <= 5)) throw fail('Elige de 1 a 5 estrellas.');
      if (texto.length < 5) throw fail('Escribe un comentario un poco más largo.');
      return { restaurante: rest, aspecto: asp, calificacion: cal, texto };
    },
    anuncio(b) {
      const a = { titulo: str(b.titulo, 60), texto: str(b.texto, 200), imagen: str(b.imagen, 300), enlace: str(b.enlace, 300), categoria: str(b.categoria, 40) || 'todas', hasta: str(b.hasta, 10) };
      if (a.titulo.length < 3) throw fail('Escribe un título (mínimo 3 letras).');
      if (!okUrl(a.imagen)) throw fail('La imagen debe ser un enlace https:// o una ruta img/...');
      if (a.enlace && !okUrl(a.enlace)) throw fail('El enlace no es válido.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(a.hasta) || a.hasta < hoy()) throw fail('Elige una fecha de vigencia futura.');
      return a;
    }
  };
  const store = {
    get: (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del: k => { try { localStorage.removeItem(k); } catch {} }
  };

  // =====================================================================
  //  MODO SERVIDOR (Node)
  // =====================================================================
  async function servidor(path, o = {}) {
    const API = String(CFG.servidor || window.BOKADO_API || '').replace(/\/$/, '');
    let r;
    try { r = await fetch(API + path, { method: o.method || 'GET', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: o.body ? JSON.stringify(o.body) : undefined }); }
    catch { throw new Error('No hay conexión con el servidor. ¿Está corriendo "node server.js"?'); }
    let d = {}; try { d = await r.json(); } catch { if (!r.ok) throw new Error('El servidor no respondió. Abre el sitio desde http://localhost:3000'); }
    if (!r.ok) throw new Error(d.error || 'Error inesperado');
    return d;
  }

  // =====================================================================
  //  MODO DEMOSTRACIÓN (localStorage)
  // =====================================================================
  async function pbkdf2(pw, salt) {
    if (!(window.crypto && crypto.subtle)) throw fail('Este navegador no permite cifrar contraseñas aquí. Abre el sitio con https.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const premiumDemo = () => (CFG.premiumDemo || []).map(p => ({ id: 'premium:' + norm(p.usuario), nombre: p.nombre, usuario: norm(p.usuario), role: 'premium', restaurante: p.nombre, clave: p.clave }));
  const pubL = u => u && { id: u.id, nombre: u.nombre, usuario: u.usuario, role: u.role, restaurante: u.restaurante || '' };
  const meL = () => { const id = store.get('bk_l_sess', null); return id ? (premiumDemo().find(p => p.id === id) || store.get('bk_l_users', []).find(u => u.id === id) || null) : null; };
  const intentos = { n: 0, t: 0 };
  async function local(path, o) {
    const { m, p, q, b } = parse(path, o), u = meL();
    if (p === '/api/yo') return { user: pubL(u) };
    if (p === '/api/registro' && m === 'POST') {
      const { email, nombre, pw } = V.registro(b), users = store.get('bk_l_users', []);
      if (users.some(x => x.email === email)) throw fail('Ese correo ya está registrado.', 409);
      const salt = uuid(), ahora = new Date().toISOString();
      const nu = { id: uuid(), usuario: email, email, nombre, role: 'user', salt, hash: await pbkdf2(pw, salt), creado: ahora, terminos: { version: LEGAL_VERSION, fecha: ahora } };
      users.push(nu); store.set('bk_l_users', users); store.set('bk_l_sess', nu.id); return { user: pubL(nu) };
    }
    if (p === '/api/login' && m === 'POST') {
      const login = norm(b.login);
      if (intentos.n >= 8 && Date.now() - intentos.t < 15 * 60e3) throw fail('Demasiados intentos. Espera 15 minutos.', 429);
      let x = premiumDemo().find(z => z.usuario === login && z.clave === String(b.password || ''));
      if (!x) { const c = store.get('bk_l_users', []).find(z => z.email === login); if (c && (await pbkdf2(String(b.password || ''), c.salt)) === c.hash) x = c; }
      if (!x) { intentos.n = Date.now() - intentos.t < 15 * 60e3 ? intentos.n + 1 : 1; intentos.t = Date.now(); throw fail('Usuario o contraseña incorrectos.', 401); }
      if (b.premium && x.role !== 'premium') throw fail('Esta cuenta no es Premium. Usa "Ingresar".', 403);
      intentos.n = 0; store.set('bk_l_sess', x.id); return { user: pubL(x) };
    }
    if (p === '/api/logout' && m === 'POST') { store.del('bk_l_sess'); return { ok: true }; }
    const com = store.get('bk_l_com', []), adv = store.get('bk_l_adv', []);
    if (p === '/api/comentarios' && m === 'GET') {
      const r = str(q.get('restaurante'), 120);
      return com.filter(c => c.restaurante === r).sort((a, z) => z.creado.localeCompare(a.creado)).map(c => ({ ...c, mio: !!u && c.uid === u.id, uid: undefined }));
    }
    if (p === '/api/comentarios' && m === 'POST') {
      if (!u) throw fail('Inicia sesión para comentar.', 401);
      if (u.role !== 'user') throw fail('Las cuentas Premium no pueden comentar.', 403);
      const c = V.comentario(b), last = com.filter(x => x.uid === u.id).pop();
      if (last && Date.now() - Date.parse(last.creado) < 20000) throw fail('Espera unos segundos antes de comentar de nuevo.', 429);
      com.push({ id: uuid(), uid: u.id, nombre: u.nombre, ...c, creado: new Date().toISOString() }); store.set('bk_l_com', com); return { ok: true };
    }
    let mm = p.match(/^\/api\/comentarios\/([\w-]+)$/);
    if (mm && m === 'DELETE') {
      const i = com.findIndex(c => c.id === mm[1]); if (!u || i < 0 || com[i].uid !== u.id) throw fail('No permitido.', 403);
      com.splice(i, 1); store.set('bk_l_com', com); return { ok: true };
    }
    if (p === '/api/anuncios' && m === 'GET') {
      const cat = str(q.get('categoria'), 40);
      return adv.filter(a => a.hasta >= hoy() && (!cat || a.categoria === 'todas' || a.categoria === cat)).map(a => ({ ...a, uid: undefined }));
    }
    if (p === '/api/mis-anuncios' && m === 'GET') { if (!u || u.role !== 'premium') throw fail('Solo cuentas Premium.', 403); return adv.filter(a => a.uid === u.id); }
    if (p === '/api/anuncios' && m === 'POST') {
      if (!u || u.role !== 'premium') throw fail('Solo cuentas Premium.', 403);
      const a = V.anuncio(b); if (adv.filter(x => x.uid === u.id && x.hasta >= hoy()).length >= 5) throw fail('Máximo 5 promociones activas.');
      adv.push({ id: uuid(), uid: u.id, restaurante: u.nombre, ...a, creado: new Date().toISOString() }); store.set('bk_l_adv', adv); return { ok: true };
    }
    mm = p.match(/^\/api\/anuncios\/([\w-]+)$/);
    if (mm && m === 'DELETE') {
      const i = adv.findIndex(a => a.id === mm[1]); if (!u || i < 0 || adv[i].uid !== u.id) throw fail('No permitido.', 403);
      adv.splice(i, 1); store.set('bk_l_adv', adv); return { ok: true };
    }
    if (p === '/api/calificacion') return { disponible: false };
    throw fail('No encontrado', 404);
  }

  // =====================================================================
  //  MODO SUPABASE (Auth + PostgREST por HTTP, sin librerías)
  // =====================================================================
  const SB = String(CFG.supabaseUrl || '').replace(/\/$/, ''), KEY = CFG.supabaseKey || '';
  const traducir = (d, status) => {
    const t = String((d && (d.msg || d.error_description || d.message || d.error)) || '');
    if (/invalid login/i.test(t)) return 'Usuario o contraseña incorrectos.';
    if (/already registered|already been registered/i.test(t)) return 'Ese correo ya está registrado.';
    if (/email not confirmed/i.test(t)) return 'Confirma tu correo (te enviamos un enlace) y vuelve a ingresar.';
    if (/password/i.test(t) && /(least|short|weak)/i.test(t)) return 'La contraseña es muy débil o muy corta.';
    if (/rate limit|too many/i.test(t)) return 'Demasiados intentos. Espera un momento.';
    if (status === 401 || status === 403 || /row-level security|permission denied|42501/i.test(t + ((d && d.code) || ''))) return 'No permitido.';
    return t || 'Error inesperado';
  };
  async function sb(path, { method = 'GET', body, token, prefer } = {}) {
    let r;
    try { r = await fetch(SB + path, { method, headers: { apikey: KEY, Authorization: 'Bearer ' + (token || KEY), 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body ? JSON.stringify(body) : undefined }); }
    catch { throw fail('No hay conexión con la base de datos.'); }
    let d = null; try { d = await r.json(); } catch {}
    if (!r.ok) throw fail(traducir(d, r.status), r.status);
    return d;
  }
  const pack = d => ({ access: d.access_token, refresh: d.refresh_token, exp: Date.now() + (d.expires_in || 3600) * 1000, uid: d.user.id, email: d.user.email });
  async function token() {
    let s = store.get('bk_sb', null); if (!s) return null;
    if (s.exp - 60e3 < Date.now()) {
      try { s = pack(await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh } })); store.set('bk_sb', s); }
      catch { store.del('bk_sb'); return null; }
    }
    return s.access;
  }
  async function perfil() {
    const tk = await token(); if (!tk) return null;
    const s = store.get('bk_sb', null), r = await sb('/rest/v1/perfiles?id=eq.' + encodeURIComponent(s.uid) + '&select=id,nombre,rol,restaurante', { token: tk });
    const p = r && r[0]; return p ? { tk, user: { id: p.id, nombre: p.nombre, usuario: s.email, role: p.rol, restaurante: p.restaurante || '' } } : null;
  }
  async function supabase(path, o) {
    const { m, p, q, b } = parse(path, o);
    if (p === '/api/yo') { const x = await perfil().catch(() => null); return { user: x && x.user }; }
    if (p === '/api/registro' && m === 'POST') {
      const { email, nombre, pw } = V.registro(b);
      const d = await sb('/auth/v1/signup', { method: 'POST', body: { email, password: pw, data: { nombre, terminos_version: LEGAL_VERSION, terminos_fecha: new Date().toISOString() } } });
      if (!d || !d.access_token) return { pendiente: true };
      store.set('bk_sb', pack(d)); const x = await perfil(); return { user: x && x.user };
    }
    if (p === '/api/login' && m === 'POST') {
      const d = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: norm(b.login), password: String(b.password || '') } });
      store.set('bk_sb', pack(d)); const x = await perfil();
      if (!x) { store.del('bk_sb'); throw fail('Tu cuenta aún no tiene perfil. Escríbenos desde Hablemos.', 403); }
      if (b.premium && x.user.role !== 'premium') { store.del('bk_sb'); throw fail('Esta cuenta no es Premium. Usa "Ingresar".', 403); }
      return { user: x.user };
    }
    if (p === '/api/logout' && m === 'POST') { const tk = await token(); store.del('bk_sb'); if (tk) sb('/auth/v1/logout', { method: 'POST', token: tk }).catch(() => {}); return { ok: true }; }
    if (p === '/api/comentarios' && m === 'GET') {
      const r = str(q.get('restaurante'), 120), x = await perfil().catch(() => null);
      const rows = await sb('/rest/v1/comentarios?restaurante=eq.' + encodeURIComponent(r) + '&order=creado.desc&select=id,restaurante,uid,nombre,aspecto,calificacion,texto,creado');
      return rows.map(c => ({ ...c, mio: !!x && c.uid === x.user.id, uid: undefined }));
    }
    if (p === '/api/comentarios' && m === 'POST') {
      const x = await perfil(); if (!x) throw fail('Inicia sesión para comentar.', 401);
      if (x.user.role !== 'user') throw fail('Las cuentas Premium no pueden comentar.', 403);
      await sb('/rest/v1/comentarios', { method: 'POST', token: x.tk, prefer: 'return=minimal', body: { ...V.comentario(b), nombre: x.user.nombre } }); return { ok: true };
    }
    let mm = p.match(/^\/api\/comentarios\/([\w-]+)$/);
    if (mm && m === 'DELETE') { const tk = await token(); if (!tk) throw fail('No permitido.', 403); await sb('/rest/v1/comentarios?id=eq.' + mm[1], { method: 'DELETE', token: tk }); return { ok: true }; }
    if (p === '/api/anuncios' && m === 'GET') {
      const cat = str(q.get('categoria'), 40).replace(/[^\w-]/g, '');
      return sb('/rest/v1/anuncios?hasta=gte.' + hoy() + (cat ? '&or=' + encodeURIComponent('(categoria.eq.todas,categoria.eq.' + cat + ')') : '') + '&order=creado.desc&select=id,restaurante,titulo,texto,imagen,enlace,categoria,hasta');
    }
    if (p === '/api/mis-anuncios' && m === 'GET') {
      const x = await perfil(); if (!x || x.user.role !== 'premium') throw fail('Solo cuentas Premium.', 403);
      return sb('/rest/v1/anuncios?uid=eq.' + encodeURIComponent(x.user.id) + '&order=creado.desc&select=id,restaurante,titulo,texto,imagen,enlace,categoria,hasta', { token: x.tk });
    }
    if (p === '/api/anuncios' && m === 'POST') {
      const x = await perfil(); if (!x || x.user.role !== 'premium') throw fail('Solo cuentas Premium.', 403);
      await sb('/rest/v1/anuncios', { method: 'POST', token: x.tk, prefer: 'return=minimal', body: V.anuncio(b) }); return { ok: true };
    }
    mm = p.match(/^\/api\/anuncios\/([\w-]+)$/);
    if (mm && m === 'DELETE') { const tk = await token(); if (!tk) throw fail('No permitido.', 403); await sb('/rest/v1/anuncios?id=eq.' + mm[1], { method: 'DELETE', token: tk }); return { ok: true }; }
    if (p === '/api/calificacion') return { disponible: false };
    throw fail('No encontrado', 404);
  }

  const drivers = { servidor, local, supabase };
  window.bokadoApi = (path, o) => (drivers[modo] || local)(path, o);
})();
