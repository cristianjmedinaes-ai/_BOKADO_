(function () {
  window.__bokadoDetalle = true;
  const P = new URLSearchParams(location.search);
  const cat = P.get('c') || '', name = P.get('n') || 'Restaurante';
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const id = cat + '__' + slug(name);
  const $ = x => document.getElementById(x);

  // ---------- Carta (ver cartas.js y carta.js) ----------
  $('rName').textContent = name; document.title = name + ' - BOKADO Yopal';
  $('rAddr').textContent = P.get('a') || 'Por confirmar'; $('rTel').textContent = P.get('t') || 'Por confirmar';
  $('rRating').textContent = P.get('r') || '';
  if (P.get('i')) { $('rImg').src = BK.res(P.get('i')); if (P.get('b') && /^#[0-9a-f]{6}$/i.test(P.get('b'))) { $('rImg').style.objectFit = 'contain'; $('rImg').style.background = P.get('b'); } } else $('rImg').style.display = 'none';
  $('btnBack').onclick = e => { e.preventDefault(); history.length > 1 ? history.back() : location.href = BK.url(cat || 'index'); };
  const msg = t => '<p style="color:#ffb347;padding:16px 0;line-height:1.6">' + t + '</p>';
  if (!P.get('n')) $('cartaBook').innerHTML = msg('Abre esta página desde la tarjeta de un restaurante para ver su carta.');
  else try { mountCarta($('cartaBook'), id, P.get('m') || cat, name); }
  catch (e) { console.error(e); $('cartaBook').innerHTML = msg('No se pudo armar la carta. Verifica que <b>cartas.js</b> y <b>carta.js</b> estén en la carpeta, en minúsculas.'); }

  // ---------- Comentarios (API propia: server/server.js) ----------
  let user = window.bokadoUser || null, rating = 0;
  const box = $('reviewBox');
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  function drawForm() {
    box.innerHTML = '';
    if (!user) {
      box.innerHTML = '<div class="login-lock"><p>Inicia sesión para dejar tu opinión sobre este restaurante.</p><button type="button" id="lockBtn">Iniciar sesión</button></div>';
      $('lockBtn').onclick = () => window.bokadoOpenAuth && window.bokadoOpenAuth('login');
      return;
    }
    if (user.role !== 'user') { box.innerHTML = '<div class="login-lock"><p>Las cuentas Premium no pueden comentar.</p></div>'; return; }
    box.innerHTML = '<div class="stars-input" id="starsIn"></div><div class="form-group"><label for="rvAspect">¿Sobre qué quieres opinar?</label><select id="rvAspect" class="form-control"><option>Comida</option><option>Atención</option><option>Ambiente</option><option>Precio</option><option>General</option></select></div><div class="form-group"><label for="rvText">Tu comentario</label><textarea id="rvText" class="form-control" maxlength="600" placeholder="Cuéntanos tu experiencia..."></textarea></div><button type="button" class="btn-submit" id="rvSend">Publicar opinión</button>';
    for (let i = 1; i <= 5; i++) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = '★'; b.setAttribute('aria-label', i + ' estrellas');
      b.onclick = () => { rating = i; [...$('starsIn').children].forEach((x, k) => x.classList.toggle('on', k < i)); };
      $('starsIn').appendChild(b);
    }
    $('rvSend').onclick = async () => {
      try {
        await window.bokadoApi('/api/comentarios', { method: 'POST', body: { restaurante: id, aspecto: $('rvAspect').value, calificacion: rating, texto: $('rvText').value } });
        rating = 0; drawForm(); loadReviews();
      } catch (e) { alert(e.message); }
    };
  }

  async function loadReviews() {
    const list = $('reviewList'); let data;
    try { data = await window.bokadoApi('/api/comentarios?restaurante=' + encodeURIComponent(id)); }
    catch (e) { list.innerHTML = '<p class="no-comments-msg">No se pudieron cargar las opiniones. Abre el sitio desde http://localhost:3000 (node server.js).</p>'; return; }
    list.innerHTML = '';
    if (!data.length) { list.innerHTML = '<p class="no-comments-msg">Aún no hay opiniones. Sé la primera persona en comentar.</p>'; $('rAvg').textContent = ''; return; }
    $('rAvg').textContent = '· ' + (data.reduce((s, c) => s + c.calificacion, 0) / data.length).toFixed(1) + ' de ' + data.length + ' opiniones';
    data.forEach(c => {
      const el = document.createElement('div'); el.className = 'comment-item';
      el.innerHTML = '<div class="comment-header"><span class="comment-author"></span><div class="review-meta"><span class="rating-stars"></span><span class="tag"></span></div></div><div class="comment-date"></div><div class="comment-text"></div>';
      el.querySelector('.comment-author').textContent = c.nombre;
      el.querySelector('.rating-stars').textContent = stars(c.calificacion);
      el.querySelector('.tag').textContent = c.aspecto;
      el.querySelector('.comment-date').textContent = new Date(c.creado).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
      el.querySelector('.comment-text').textContent = c.texto;
      if (c.mio) {
        const b = document.createElement('button'); b.className = 'btn-delete-comment'; b.textContent = 'Eliminar';
        b.onclick = async () => { if (confirm('¿Eliminar tu comentario?')) { await window.bokadoApi('/api/comentarios/' + c.id, { method: 'DELETE' }); loadReviews(); } };
        el.appendChild(b);
      }
      list.appendChild(el);
    });
  }

  window.addEventListener('bokado:auth', e => { user = e.detail; drawForm(); loadReviews(); });
  drawForm(); loadReviews();
})();
