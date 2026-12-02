// Carga animaciones (fx.js). El acceso/registro vive en auth.js
document.head.appendChild(Object.assign(document.createElement('script'), { src: BK.res('js/core/fx.js') }));

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Dinamismo del Header y Scroll ---
    const header = document.getElementById('mainHeader');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // --- 2. Buscador y Filtrado de Categorías (INDEX.HTML) ---
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const cards = document.querySelectorAll('.card');
    const noResults = document.getElementById('noResults');

    if (searchInput && cards.length > 0) {
        const categoryRoutes = [
            { url: BK.url('polloasado'), keywords: ['pollo', 'pollos', 'broaster', 'broster', 'crispy', 'brasa'] },
            { url: BK.url('comidallanera'), keywords: ['mamona', 'carne', 'perra', 'tungo', 'hayaca', 'llanera', 'tradicion', 'asado', 'chiguiro'] },
            { url: BK.url('comidadelmar'), keywords: ['pescado', 'mar', 'rio', 'ceviche', 'mojarra', 'cazuela', 'mariscos', 'camarones'] },
            { url: BK.url('almuerzoydesayunos'), keywords: ['desayuno', 'almuerzo', 'caldo', 'ejecutivo', 'corriente', 'dia', 'sopa'] },
            { url: BK.url('comidasrapidas'), keywords: ['hamburguesa', 'perro', 'pizza', 'rapida', 'papas', 'salchipapa', 'perros', 'burguer'] },
            { url: BK.url('comidamexicana'), keywords: ['taco', 'tacos', 'burrito', 'quesadilla', 'nacho', 'mexicana', 'pico de gallo', 'guacamole'] },
            { url: BK.url('postreriaypasteleria'), keywords: ['postre', 'cafe', 'torta', 'helado', 'dulce', 'pasteleria', 'muffin', 'donas'] },
            { url: BK.url('experienciasnuevas'), keywords: ['experiencia', 'nuevo', 'destacado', 'gourmet', 'autor'] }
        ];

        function filterCategories() {
            const query = searchInput.value.toLowerCase().trim();
            let matchesCount = 0;

            cards.forEach(card => {
                const title = card.querySelector('.card-title') ? card.querySelector('.card-title').textContent.toLowerCase() : '';
                const subtext = card.querySelector('.card-subtext') ? card.querySelector('.card-subtext').textContent.toLowerCase() : '';
                const badge = card.querySelector('.card-badge') ? card.querySelector('.card-badge').textContent.toLowerCase() : '';

                if (title.includes(query) || subtext.includes(query) || badge.includes(query)) {
                    card.style.display = 'block';
                    matchesCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            if (noResults) noResults.style.display = matchesCount === 0 ? 'block' : 'none';
        }

        function performSearch() {
            const query = searchInput.value.toLowerCase().trim();
            if (!query) return;

            const targetCategory = categoryRoutes.find(route =>
                route.keywords.some(keyword => query.includes(keyword) || keyword.includes(query))
            );

            if (targetCategory) {
                window.location.href = `${targetCategory.url}?search=${encodeURIComponent(query)}`;
            } else {
                const visibleCard = Array.from(cards).find(card => card.style.display !== 'none');
                if (visibleCard) {
                    window.location.href = visibleCard.getAttribute('href');
                }
            }
        }

        searchInput.addEventListener('input', filterCategories);
        if (searchBtn) searchBtn.addEventListener('click', performSearch);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performSearch();
            }
        });
    }

    // --- 3. Menú Lateral Desplegable ---
    const openBtn = document.getElementById('openMenuBtn');
    const closeBtn = document.getElementById('closeMenuBtn');
    const drawer = document.getElementById('navDrawer');
    const overlay = document.getElementById('menuOverlay');

    function abrirMenu() {
        if (drawer && overlay) {
            drawer.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function cerrarMenu() {
        if (drawer && overlay) {
            drawer.classList.remove('active');
            overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (openBtn) openBtn.addEventListener('click', abrirMenu);
    if (closeBtn) closeBtn.addEventListener('click', cerrarMenu);
    if (overlay) overlay.addEventListener('click', cerrarMenu);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarMenu();
    });
});
