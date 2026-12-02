// Administración de cuentas desde la terminal (aquí creas las cuentas Premium de los restaurantes).
//   node admin.js premium-add "Nombre del restaurante" usuario clave
//   node admin.js premium-list
//   node admin.js reset usuario_o_correo nuevaClave     (cambia la clave de cualquier cuenta)
//   node admin.js borrar usuario_o_correo
//   node admin.js usuarios
const crypto = require('crypto'), L = require('./lib');
const users = L.users(), [, , cmd, a, b, c] = process.argv;
const find = x => users.find(u => u.usuario === L.norm(x) || u.email === L.norm(x));
const fail = m => { console.error('✖ ' + m); process.exit(1); };
const strong = p => p && p.length >= 8 || fail('La clave debe tener al menos 8 caracteres.');

if (cmd === 'premium-add') {
  if (!a || !b || !c) fail('Uso: node admin.js premium-add "Nombre del restaurante" usuario clave');
  const usuario = L.norm(b); strong(c);
  if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) fail('Usuario: 3-30 caracteres (letras, números, punto, guion).');
  if (find(usuario)) fail('Ese usuario ya existe.');
  users.push({ id: crypto.randomUUID(), usuario, nombre: a.slice(0, 60), role: 'premium', ...L.hashPassword(c), creado: new Date().toISOString() });
  L.save('usuarios'); console.log('✔ Cuenta Premium creada → usuario: ' + usuario);
} else if (cmd === 'premium-list') {
  users.filter(u => u.role === 'premium').forEach(u => console.log('•', u.usuario, '—', u.nombre));
} else if (cmd === 'usuarios') {
  users.forEach(u => console.log(u.role.padEnd(8), u.usuario, '—', u.nombre));
} else if (cmd === 'reset') {
  const u = find(a); if (!u) fail('No existe esa cuenta.'); strong(b); Object.assign(u, L.hashPassword(b)); L.save('usuarios'); console.log('✔ Clave actualizada.');
} else if (cmd === 'borrar') {
  const i = users.indexOf(find(a)); if (i < 0) fail('No existe esa cuenta.'); users.splice(i, 1); L.save('usuarios'); console.log('✔ Cuenta eliminada.');
} else console.log('Comandos: premium-add | premium-list | usuarios | reset | borrar');
