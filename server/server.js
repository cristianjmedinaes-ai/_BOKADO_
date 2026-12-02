// Servidor de BOKADO: sirve el sitio y la API (usuarios, comentarios, promociones) con archivos JSON.
// Sin dependencias: solo Node 18+.   Uso:  node server.js   ->  http://localhost:3000
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const L = require('./lib');
const PORT = process.env.PORT || 3000, ROOT = path.join(__dirname, '..');
const ALLOW = process.env.ALLOW_ORIGIN || '';           // solo si el sitio se sirve desde otro dominio
const SECURE = !!process.env.COOKIE_SECURE || !!ALLOW;   // en producción con https
const SECRET = L.secret(), users = L.users();
const comentarios = L.load('comentarios', []), anuncios = L.load('anuncios', []);
const LEGAL_VERSION = '2026-12-01';                     // súbela cuando cambies términos o privacidad
const GKEY = process.env.GOOGLE_MAPS_KEY || '';          // opcional: activa las calificaciones reales de Google (Places API)
const gcache = L.load('google', {});                     // caché de calificaciones (se renueva cada 7 días)
const GTTL = 7 * 864e5;
// Lista blanca: solo se consultan a Google los restaurantes que están en restaurantes.js (evita abusos de la clave)
let NOMBRES = new Set();
try {
  const vm = require('vm'), cats = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', 'datos', 'restaurantes.js'), 'utf8') + ';CATEGORIAS');
  Object.values(cats).forEach(c => c.items.forEach(i => NOMBRES.add(i[0])));
} catch {}
const gHits = new Map();
async function googleRating(nombre) {
  const c = gcache[nombre];
  if (c && Date.now() - c.t < GTTL) return c.d;
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': GKEY, 'X-Goog-FieldMask': 'places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.googleMapsUri' },
    body: JSON.stringify({ textQuery: nombre + ' Yopal Casanare', languageCode: 'es', regionCode: 'CO', maxResultCount: 1 })
  });
  if (!r.ok) throw new Error('google');
  const p = ((await r.json()).places || [])[0];
  const d = p ? { rating: p.rating || null, total: p.userRatingCount || 0, direccion: p.formattedAddress || '', url: p.googleMapsUri || '' } : { rating: null, total: 0, direccion: '', url: '' };
  gcache[nombre] = { t: Date.now(), d }; L.save('google');
  return d;
}

// ---------- sesiones: token firmado con HMAC-SHA256 ----------
const sign = p => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); };
function unsign(t) {
  const [b, s] = String(t || '').split('.'); if (!b || !s) return null;
  const ok = crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
  if (s.length !== ok.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(ok))) return null;
  try { const p = JSON.parse(Buffer.from(b, 'base64url').toString()); return p.exp > Date.now() ? p : null; } catch { return null; }
}
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(x => x[0]));
function me(req) { const p = unsign(cookies(req).bk_sess); return p ? users.find(u => u.id === p.uid) || null : null; }
const pub = u => u && { id: u.id, nombre: u.nombre, usuario: u.usuario, role: u.role, restaurante: u.restaurante || '' };
function setSession(res, u) {
  const t = sign({ uid: u.id, exp: Date.now() + 7 * 864e5 });
  res.setHeader('Set-Cookie', `bk_sess=${t}; HttpOnly; Path=/; Max-Age=${7 * 86400}; SameSite=${ALLOW ? 'None' : 'Lax'}${SECURE ? '; Secure' : ''}`);
}

// ---------- utilidades ----------
const fails = new Map();   // límite de intentos de login
function tooMany(k) { const f = fails.get(k); return f && f.n >= 8 && Date.now() - f.t < 15 * 60e3; }
function addFail(k) { const f = fails.get(k); fails.set(k, f && Date.now() - f.t < 15 * 60e3 ? { n: f.n + 1, t: f.t } : { n: 1, t: Date.now() }); }
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
const bad = (res, msg, code = 400) => send(res, code, { error: msg });
function body(req) {
  return new Promise((ok, no) => {
    let d = ''; req.on('data', c => { d += c; if (d.length > 20000) { no(new Error('grande')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch { no(new Error('json')); } });
  });
}
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const okUrl = u => /^https?:\/\/[^\s]+$/i.test(u) || /^img\/[\w\-./]+$/i.test(u);

// ---------- API ----------
async function api(req, res, url) {
  ['usuarios', 'comentarios', 'anuncios'].forEach(L.refresh);
  const m = req.method, p = url.pathname, u = me(req);
  if (m === 'POST' && !String(req.headers['content-type'] || '').includes('application/json')) return bad(res, 'Solicitud no válida');
  const b = m === 'POST' ? await body(req) : {};

  if (p === '/api/yo' && m === 'GET') return send(res, 200, { user: pub(u) });

  if (p === '/api/registro' && m === 'POST') {
    const email = L.norm(b.email), nombre = str(b.nombre, 60), pw = String(b.password || '');
    if (nombre.length < 2) return bad(res, 'Escribe tu nombre.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 80) return bad(res, 'Correo no válido.');
    if (pw.length < 8 || pw.length > 100) return bad(res, 'La contraseña debe tener al menos 8 caracteres.');
    if (b.acepto !== true) return bad(res, 'Debes aceptar los Términos y Condiciones y la Política de Privacidad para crear tu cuenta.');
    if (users.some(x => x.usuario === email || x.email === email)) return bad(res, 'Ese correo ya está registrado.', 409);
    const ahora = new Date().toISOString();
    const nu = { id: crypto.randomUUID(), usuario: email, email, nombre, role: 'user', ...L.hashPassword(pw), creado: ahora, terminos: { version: LEGAL_VERSION, fecha: ahora } };
    users.push(nu); L.save('usuarios'); setSession(res, nu); return send(res, 201, { user: pub(nu) });
  }

  if (p === '/api/login' && m === 'POST') {
    const login = L.norm(b.login), key = (req.socket.remoteAddress || '') + '|' + login;
    if (tooMany(key)) return bad(res, 'Demasiados intentos. Espera 15 minutos.', 429);
    const x = users.find(z => z.usuario === login || z.email === login);
    const good = x && L.verifyPassword(String(b.password || ''), x);
    if (!good) { addFail(key); return bad(res, 'Usuario o contraseña incorrectos.', 401); }
    if (b.premium && x.role !== 'premium') return bad(res, 'Esta cuenta no es Premium. Usa "Ingresar".', 403);
    fails.delete(key); setSession(res, x); return send(res, 200, { user: pub(x) });
  }

  if (p === '/api/logout' && m === 'POST') {
    res.setHeader('Set-Cookie', `bk_sess=; HttpOnly; Path=/; Max-Age=0; SameSite=${ALLOW ? 'None' : 'Lax'}${SECURE ? '; Secure' : ''}`); return send(res, 200, { ok: true });
  }

  // --- comentarios ---
  if (p === '/api/comentarios' && m === 'GET') {
    const r = str(url.searchParams.get('restaurante'), 120);
    return send(res, 200, comentarios.filter(c => c.restaurante === r).sort((a, z) => z.creado.localeCompare(a.creado)).map(c => ({ ...c, mio: !!u && c.uid === u.id, uid: undefined })));
  }
  if (p === '/api/comentarios' && m === 'POST') {
    if (!u) return bad(res, 'Inicia sesión para comentar.', 401);
    if (u.role !== 'user') return bad(res, 'Las cuentas Premium no pueden comentar.', 403);
    const texto = str(b.texto, 600), cal = parseInt(b.calificacion, 10), asp = ['Comida', 'Atención', 'Ambiente', 'Precio', 'General'].includes(b.aspecto) ? b.aspecto : 'General';
    if (!/^[\w\-]+__[\w\-]+$/.test(str(b.restaurante, 120))) return bad(res, 'Restaurante no válido.');
    if (!(cal >= 1 && cal <= 5)) return bad(res, 'Elige de 1 a 5 estrellas.');
    if (texto.length < 5) return bad(res, 'Escribe un comentario un poco más largo.');
    const last = comentarios.filter(c => c.uid === u.id).pop();
    if (last && Date.now() - Date.parse(last.creado) < 20000) return bad(res, 'Espera unos segundos antes de comentar de nuevo.', 429);
    const c = { id: crypto.randomUUID(), restaurante: str(b.restaurante, 120), uid: u.id, nombre: u.nombre, aspecto: asp, calificacion: cal, texto, creado: new Date().toISOString() };
    comentarios.push(c); L.save('comentarios'); return send(res, 201, { ok: true });
  }
  let mm = p.match(/^\/api\/comentarios\/([\w-]+)$/);
  if (mm && m === 'DELETE') {
    const i = comentarios.findIndex(c => c.id === mm[1]);
    if (!u || i < 0 || comentarios[i].uid !== u.id) return bad(res, 'No permitido.', 403);
    comentarios.splice(i, 1); L.save('comentarios'); return send(res, 200, { ok: true });
  }

  // --- promociones (solo cuentas Premium publican) ---
  if (p === '/api/anuncios' && m === 'GET') {
    const cat = str(url.searchParams.get('categoria'), 40), hoy = new Date().toISOString().slice(0, 10);
    return send(res, 200, anuncios.filter(a => a.hasta >= hoy && (!cat || a.categoria === 'todas' || a.categoria === cat)).map(a => ({ ...a, uid: undefined })));
  }
  if (p === '/api/mis-anuncios' && m === 'GET') {
    if (!u || u.role !== 'premium') return bad(res, 'Solo cuentas Premium.', 403);
    return send(res, 200, anuncios.filter(a => a.uid === u.id));
  }
  if (p === '/api/anuncios' && m === 'POST') {
    if (!u || u.role !== 'premium') return bad(res, 'Solo cuentas Premium.', 403);
    const a = { titulo: str(b.titulo, 60), texto: str(b.texto, 200), imagen: str(b.imagen, 300), enlace: str(b.enlace, 300), categoria: str(b.categoria, 40) || 'todas', hasta: str(b.hasta, 10) };
    if (a.titulo.length < 3) return bad(res, 'Escribe un título (mínimo 3 letras).');
    if (!okUrl(a.imagen)) return bad(res, 'La imagen debe ser un enlace https:// o una ruta img/...');
    if (a.enlace && !okUrl(a.enlace)) return bad(res, 'El enlace no es válido.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.hasta) || a.hasta < new Date().toISOString().slice(0, 10)) return bad(res, 'Elige una fecha de vigencia futura.');
    if (anuncios.filter(x => x.uid === u.id && x.hasta >= new Date().toISOString().slice(0, 10)).length >= 5) return bad(res, 'Máximo 5 promociones activas.');
    anuncios.push({ id: crypto.randomUUID(), uid: u.id, restaurante: u.nombre, ...a, creado: new Date().toISOString() }); L.save('anuncios'); return send(res, 201, { ok: true });
  }
  mm = p.match(/^\/api\/anuncios\/([\w-]+)$/);
  if (mm && m === 'DELETE') {
    const i = anuncios.findIndex(a => a.id === mm[1]);
    if (!u || i < 0 || anuncios[i].uid !== u.id) return bad(res, 'No permitido.', 403);
    anuncios.splice(i, 1); L.save('anuncios'); return send(res, 200, { ok: true });
  }
  // --- calificación de Google Maps (solo si hay GOOGLE_MAPS_KEY) ---
  if (p === '/api/calificacion' && m === 'GET') {
    if (!GKEY) return send(res, 200, { disponible: false });
    const n = str(url.searchParams.get('r'), 120);
    if (!NOMBRES.has(n)) return bad(res, 'Restaurante no válido.', 404);
    const ip = req.socket.remoteAddress || '', h = gHits.get(ip) || { n: 0, t: Date.now() };
    if (Date.now() - h.t > 60e3) { h.n = 0; h.t = Date.now(); }
    if (++h.n > 60) return bad(res, 'Demasiadas consultas.', 429);
    gHits.set(ip, h);
    try { return send(res, 200, { disponible: true, ...(await googleRating(n)) }); } catch { return send(res, 200, { disponible: false }); }
  }
  return bad(res, 'No encontrado', 404);
}

// ---------- archivos estáticos (el sitio) ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
function serve(req, res, url) {
  let rel = decodeURIComponent(url.pathname); if (rel === '/') rel = '/index.html';
  const f = path.normalize(path.join(ROOT, rel));
  const inRoot = f.startsWith(ROOT + path.sep), blocked = /(^|[\\/])(server|node_modules|\.git|data)([\\/]|$)|[\\/]\./i.test(path.relative(ROOT, f));
  const nf = () => fs.readFile(path.join(ROOT, '404.html'), (e, d) => { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(e ? 'No encontrado' : d); });
  if (!inRoot || blocked || !MIME[path.extname(f).toLowerCase()]) return nf();
  fs.readFile(f, (e, d) => {
    if (e) return nf();
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()], 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' }); res.end(d);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (ALLOW) {
    res.setHeader('Access-Control-Allow-Origin', ALLOW); res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  }
  try { url.pathname.startsWith('/api/') ? await api(req, res, url) : serve(req, res, url); }
  catch (e) { if (!res.headersSent) bad(res, e.message === 'json' ? 'JSON no válido' : 'Error del servidor', 400); }
}).listen(PORT, () => console.log('BOKADO listo en http://localhost:' + PORT));
