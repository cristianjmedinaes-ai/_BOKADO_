// Utilidades compartidas: guardado en JSON y contraseñas con SHA-256 (PBKDF2-HMAC-SHA256 + sal)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DIR = path.join(__dirname, 'data');
fs.mkdirSync(DIR, { recursive: true });

const cache = {}, mt = {};
const mtime = n => { try { return fs.statSync(path.join(DIR, n + '.json')).mtimeMs; } catch { return 0; } };
function load(name, def) {
  if (cache[name]) return cache[name];
  const f = path.join(DIR, name + '.json');
  try { cache[name] = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { cache[name] = def; }
  mt[name] = mtime(name);
  return cache[name];
}
function save(name) {                       // escritura atómica: archivo temporal + rename
  const f = path.join(DIR, name + '.json'), tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(cache[name], null, 2)); fs.renameSync(tmp, f); mt[name] = mtime(name);
}
// Recarga el archivo si otro proceso lo cambió (p. ej. admin.js creando una cuenta Premium con el servidor encendido)
function refresh(name) {
  const m = mtime(name); if (!cache[name] || m === mt[name]) return;
  try { const d = JSON.parse(fs.readFileSync(path.join(DIR, name + '.json'), 'utf8')); cache[name].splice(0, cache[name].length, ...d); mt[name] = m; } catch {}
}

const ITER = 150000;
function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex'), iter = ITER) {
  const hash = crypto.pbkdf2Sync(pw, salt, iter, 32, 'sha256').toString('hex');
  return { salt, hash, iter };
}
function verifyPassword(pw, u) {
  const h = crypto.pbkdf2Sync(pw, u.salt, u.iter, 32, 'sha256');
  const b = Buffer.from(u.hash, 'hex');
  return b.length === h.length && crypto.timingSafeEqual(h, b);
}
function secret() {                          // clave para firmar sesiones (se crea sola, no la subas a GitHub)
  const f = path.join(DIR, 'secret.key');
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(f, 'utf8');
}
const users = () => load('usuarios', []);
const norm = s => String(s || '').trim().toLowerCase();
module.exports = { load, save, refresh, hashPassword, verifyPassword, secret, users, norm };
