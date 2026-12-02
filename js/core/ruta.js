// Rutas de BOKADO: calcula la carpeta raíz del sitio desde donde se cargó este archivo, así los enlaces funcionan
// igual en la raíz, en /paginas/, en /paginas/categorias/ y en GitHub Pages (https://usuario.github.io/repositorio/).
(function () {
  var src = (document.currentScript && document.currentScript.src) || '';
  var root = src.replace(/js\/core\/ruta\.js.*$/, '');
  var P = { index: 'index.html', nosotros: 'paginas/nosotros.html', ubicaciones: 'paginas/ubicaciones.html', hablemos: 'paginas/hablemos.html', premium: 'paginas/premium.html', restaurante: 'paginas/restaurante.html', terminos: 'paginas/terminos.html', privacidad: 'paginas/privacidad.html', cookies: 'paginas/cookies.html' };
  ['comidallanera', 'comidadelmar', 'almuerzoydesayunos', 'comidasrapidas', 'polloasado', 'comidamexicana', 'postreriaypasteleria', 'experienciasnuevas'].forEach(function (c) { P[c] = 'paginas/categorias/' + c + '.html'; });
  window.BK = {
    root: root,
    // BK.url('nosotros')  ·  BK.url('restaurante', 'c=x&n=y')
    url: function (name, query) { return root + (P[name] || P.index) + (query ? '?' + query : ''); },
    // Convierte 'img/...' (relativa a la raíz) en una dirección que funciona desde cualquier carpeta
    res: function (u) { u = String(u || ''); return /^(https?:|data:|\/\/|\/)/.test(u) ? u : root + u; }
  };
})();
