// =====================================================================
//  RESTAURANTES DE BOKADO (Yopal, Casanare)
//  Cada restaurante:  [ 'Nombre', 'Descripción corta', 'Dirección', 'Teléfono', 'tema de carta (opcional)' ]
//  - Dirección y teléfono solo están donde pudimos verificarlos; déjalos '' si no los tienes.
//  - El 6.º dato (opcional) es la calificación de Google Maps, ej. 4.3. Ponla SOLO si la viste en Google Maps;
//    si el servidor tiene GOOGLE_MAPS_KEY, la calificación se trae sola y este dato queda de respaldo.
//  - El 7.º dato (opcional) es la foto propia del restaurante, ej. 'img/restaurantes/comidallanera/asadero-la-mamona.jpg'.
//    Si no lo pones, usa la foto de su categoría (FOTO, arriba).
//  - El 8.º dato (opcional) es el color de fondo: si lo pones, la imagen se muestra COMPLETA (ideal para logos) sobre ese color.
//  - El 5.º dato elige qué carta de ejemplo usar (ver CARTAS_BASE en cartas.js).
//  - Para agregar uno nuevo, copia una línea y cámbiala. Para quitarlo, bórrala.
// =====================================================================
const _f = id => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=900&q=80';
const FOTO = {
  llanera: _f('1544025162-d76694265947'), mar: _f('1534422298391-e4f8c172dddb'), desayuno: _f('1533089860892-a7c6f0a88666'),
  rapida: _f('1561758033-d89a9ad46330'), burger: _f('1568901346375-23c9450c58cd'), pollo: _f('1598103442097-8b74394b95c6'),
  mex: _f('1565299585323-38d6b0865b47'), pastel: _f('1578985545062-69928b1d9587'), postre: _f('1587314168485-3236d6710814'),
  cafe: _f('1495474472287-4d71bcdd2085'), sushi: _f('1579871494447-9811cf80d66c'), autor: _f('1517248135467-4c7edcad34c4'),
  pasta: _f('1621996346565-e3dbc646d9a9')
};
const CATEGORIAS = {
  comidallanera: {
    t: 'Comida Llanera', h: 'Sabor y Tradición Llanera',
    p: 'Asaderos y parrillas de Yopal: mamona, carne a la llanera y cortes a la brasa.',
    hero: FOTO.llanera, imgs: [FOTO.llanera],
    items: [
      ['Asadero La Mamona', 'Más de 30 años asando carne a la llanera', 'Cl. 11 #18-44 (sede principal)', '', '', null, 'img/restaurantes/comidallanera/asadero-la-mamona.jpg'],
      ['Restaurante El Brasero', 'Carnes, ternera a la llanera, pastas y pescados', 'Cra. 19 #18-66 (esquina)', '', '', null, 'img/restaurantes/comidallanera/restaurante-el-brasero.jpg', '#fefefe'],
      ['Morrillo & Angus & Parrilla Bar', 'Parrilla y cortes de carne', 'Cra. 23 #9-39', '', '', null, 'img/restaurantes/comidallanera/morrillo-angus-parrilla-bar.jpg', '#010101'],
      ['Carnes y Arepas Santandereanas', 'Parrilla y arepas', 'Cl. 15 #25-08', '', '', null, 'img/restaurantes/comidallanera/carnes-y-arepas-santandereanas.jpg', '#000000'],
      ['La Res', 'Parrilla y carnes asadas', 'Cra. 25 #11-11', '', '', null, 'img/restaurantes/comidallanera/la-res.jpg', '#d00912'],
      ['El Caporal Asadero', 'Asadero de carnes', 'Cl. 17 #24-55, Los Helechos', '', '', null, 'img/restaurantes/comidallanera/el-caporal-asadero.jpg', '#d6a865'],
      ['Asadero y Estadero La Llanerita', 'Carne a la llanera, ubre y cerdo', 'Km 3 vía Sirivana', '', '', null, 'img/restaurantes/comidallanera/asadero-y-estadero-la-llanerita.jpg', '#231e1d'],
      ['Humero Parrilla Bar', 'Parrilla, asados y coctelería', 'Cl. 17 #28-49', '', '', null, 'img/restaurantes/comidallanera/humero-parrilla-bar.jpg', '#fefefe'],
      ['Restaurante y Asadero El Paisa ML', 'Asadero y parrilla', 'Cra. 6 #30-96', '', '', null, 'img/restaurantes/comidallanera/restaurante-y-asadero-el-paisa-ml.jpg']
    ]
  },
  comidadelmar: {
    t: 'Comida del Mar y Río', h: 'Sabores de Mar y Río',
    p: 'Ceviches, mariscos y pescados en Yopal.',
    hero: FOTO.mar, imgs: [FOTO.mar],
    items: [
      ['El Camarón Rojo', 'Mariscos y comida de mar', 'Calle 7 # 21-28', '', '', null, 'img/restaurantes/comidadelmar/el-camaron-rojo.jpg'],
      ['El Coste Restaurante', 'Ceviches, mariscos y salmón', 'Cl. 30 #26-29', '', '', 4.3, 'img/restaurantes/comidadelmar/el-coste-restaurante.jpg'],
      ['Rio Mar Pescadería - Restaurante', 'Pescados y mariscos', 'Cra. 17', '', '', null, 'img/restaurantes/comidadelmar/rio-mar-pescaderia-restaurante.jpg', '#003499'],
      ['Riomar Restaurante Comida de Mar', 'Comida de mar', 'Cra. 29 #9A-38', '', '', null, 'img/restaurantes/comidadelmar/riomar-restaurante-comida-de-mar.jpg'],
      ['Pesque & Coma', 'Pescado y cocina colombiana', 'Km 1 vía Matepantano', '', '', null, 'img/restaurantes/comidadelmar/pesque-coma.jpg'],
      ['Restaurante San Martín Yopal', 'Pescados, mariscos y cocina peruana y española', 'Cl. 30 #31-08', '+57 311 257 8013', '', null, 'img/restaurantes/comidadelmar/restaurante-san-martin-yopal.jpg', '#ffffff'],
      ['La Jarra Restaurante Gourmet', 'Cocina colombiana, pescados y mariscos', 'Cl. 8 #18-70', '', '', null, 'img/restaurantes/comidadelmar/la-jarra-restaurante-gourmet.jpg']
    ]
  },
  almuerzoydesayunos: {
    t: 'Desayunos y Almuerzos', h: 'Desayunos y Almuerzos',
    p: 'Caldos, sopas, almuerzos del día y platos a la carta en Yopal.',
    hero: FOTO.desayuno, imgs: [FOTO.desayuno, FOTO.llanera],
    items: [
      ['Las Sopitas de Angelita', 'Sopas y caldos caseros', 'Cl. 25 #5-67', '', '', null, 'img/restaurantes/almuerzoydesayunos/las-sopitas-de-angelita.jpg'],
      ['Mi Sueño Yopal', 'Almuerzos y platos del día', 'Cra. 29 #26-38', '', '', null, 'img/restaurantes/almuerzoydesayunos/mi-sueno-yopal.jpg'],
      ['Pisillos Restaurant', 'Platos típicos y pisillo de carne', 'Cl. 24 #10-23', '', '', null, 'img/restaurantes/almuerzoydesayunos/pisillos-restaurant.jpg'],
      ['Pueblito Paisa Yopal', 'Cocina colombiana, restaurante y bar', 'Cra. 22 entre Cl. 9 y 10', '', '', null, 'img/restaurantes/almuerzoydesayunos/pueblito-paisa-yopal.jpg'],
      ['Natural Food R&R', 'Comida natural y almuerzos', 'Cl. 7 #22-102', '', '', null, 'img/restaurantes/almuerzoydesayunos/natural-food-r-r.jpg', '#f4f6eb'],
      ['Restaurante Calypsos', 'Almuerzos y platos a la carta', 'Cl. 7 #20-25', '', '', null, 'img/restaurantes/almuerzoydesayunos/restaurante-calypsos.jpg', '#1c1c1c'],
      ['Los Arroces del Mesón', 'Arroces y platos a la carta', 'Cra. 25 #11-53', '', '', null, 'img/restaurantes/almuerzoydesayunos/los-arroces-del-meson.jpg', '#ffffff']
    ]
  },
  comidasrapidas: {
    t: 'Comidas Rápidas', h: 'Antojos y Comidas Rápidas',
    p: 'Hamburguesas, pizzas y antojos para cualquier hora en Yopal.',
    hero: FOTO.rapida, imgs: [FOTO.burger, FOTO.rapida],
    items: [
      ['Hamburguesas Can West', 'Hamburguesas y comida rápida', 'Calle 9 con Cra. 23 (sede Centro)', '', '', null, 'img/restaurantes/comidasrapidas/hamburguesas-can-west.jpg', '#ffffff'],
      ['Food Box Burger Yopal', 'Hamburguesas de autor', 'Cl. 33 #40-17, Pedregal', '+57 314 620 1884', '', null, 'img/restaurantes/comidasrapidas/food-box-burger-yopal.jpg'],
      ['Smash Grill Yopal', 'Smash burgers y parrilla', 'Cra. 23 #22-86', '', '', null, 'img/restaurantes/comidasrapidas/smash-grill-yopal.jpg'],
      ['El Palacio de la Pizza', 'Pizzas', 'Cra. 20 con Cl. 11 (esquina)', '', 'pizza', null, 'img/restaurantes/comidasrapidas/el-palacio-de-la-pizza.jpg'],
      ['Donatellos Pizza y Pasta', 'Pizzas y pastas', 'Cl. 25 #11-73', '', 'pizza', null, 'img/restaurantes/comidasrapidas/donatellos-pizza-y-pasta.jpg'],
      ['Pizza New York El Hobo', 'Pizzas', 'Cra. 29 #20-25, C.C. El Hobo (plazoleta, 2.º piso)', '', 'pizza', null, 'img/restaurantes/comidasrapidas/pizza-new-york-el-hobo.jpg', '#e13031'],
      ['Nanos Gourmet', 'Pizzería y comidas rápidas', 'Cl. 33 #28-48', '', 'pizza', null, 'img/restaurantes/comidasrapidas/nanos-gourmet.jpg'],
      ['Comidas Rápidas El Genio', 'Comidas rápidas y asados', 'Cra. 19 #11-2', '', '', null, 'img/restaurantes/comidasrapidas/comidas-rapidas-el-genio.jpg']
    ]
  },
  polloasado: {
    t: 'Pollo Asado & Broaster', h: 'Pollo Asado & Broaster',
    p: 'Asaderos de pollo a la brasa y pollo broaster en Yopal.',
    hero: FOTO.pollo, imgs: [FOTO.pollo, FOTO.llanera],
    items: [
      ['Surtibroaster Yopal', 'Pollo asado y broaster', 'Cra. 19 #23-40', '', '', null, 'img/restaurantes/polloasado/surtibroaster-yopal.jpg'],
      ['Asadero de Pollo La 40', 'Pollo asado', 'Cl. 40', '', '', null, 'img/restaurantes/polloasado/asadero-de-pollo-la-40.jpg'],
      ['Pollo Mix', 'Pollo asado y pollo broaster', 'Cl. 40A #14-03', '', '', null, 'img/restaurantes/polloasado/pollo-mix.jpg'],
      ['Crispy Chicken Yopal', 'Pollo crujiente', 'Cl. 30 con 36', '', '', null, 'img/restaurantes/polloasado/crispy-chicken-yopal.jpg', '#4a0e18'],
      ['Asadero y Restaurante La Casa del Pollo', 'Pollo asado', 'Cra. 19 #14-26', '', '', null, 'img/restaurantes/polloasado/asadero-y-restaurante-la-casa-del-pollo.jpg'],
      ['Asadero Los Pollitos', 'Pollo asado', 'Cra. 25 #19-85', '', '', null, 'img/restaurantes/polloasado/asadero-los-pollitos.jpg'],
      ['Asadero y Restaurante Las Brasitas Llaneras', 'Pollo y asados a la brasa', 'Cra. 4A Oeste #59-58', '', '', null, 'img/restaurantes/polloasado/asadero-y-restaurante-las-brasitas-llaneras.jpg', '#ffffff'],
      ['El Yopo Calle 30', 'Pollo asado y tungos', 'Cl. 30 #20-79', '', '', null, 'img/restaurantes/polloasado/el-yopo-calle-30.jpg', '#fd0201'],
      ['El Yopo Brasa y Parrilla IV', 'Pollo asado y tungos', 'Cl. 30 #20-26', '', '', null, 'img/restaurantes/polloasado/el-yopo-brasa-y-parrilla-iv.jpg', '#fefefe']
    ]
  },
  comidamexicana: {
    t: 'Comida Mexicana', h: 'Sabor Mexicano',
    p: 'Tacos y antojitos mexicanos en Yopal.',
    hero: FOTO.mex, imgs: [FOTO.mex],
    items: [
      ['Tacos y Tequila', 'Cocina mexicana y bar', 'Cl. 12 #27-09', '', '', null, 'img/restaurantes/comidamexicana/tacos-y-tequila.jpg', '#297352']
    ]
  },
  postreriaypasteleria: {
    t: 'Postrería y Pastelería', h: 'Postrería y Pastelería',
    p: 'Panaderías, pastelerías y reposterías de Yopal: tortas, postres y buen café.',
    hero: FOTO.pastel, imgs: [FOTO.pastel, FOTO.postre, FOTO.cafe],
    items: [
      ['Aurelia Bakery', 'Tortas, panes, hojaldres y café', 'Calle 15 #27A-11', '', '', null, 'img/restaurantes/postreriaypasteleria/aurelia-bakery.jpg'],
      ['Pastelpan Panadería Pastelería', 'Panadería, pastelería y cafetería', 'Cra. 22 #11-06', '', '', null, 'img/restaurantes/postreriaypasteleria/pastelpan-panaderia-pasteleria.jpg', '#fefefe'],
      ['Laura Rincón Chef Pastelera', 'Pastelería, ponqués y cafetería', 'Calle 11 #20-53', '', '', null, 'img/restaurantes/postreriaypasteleria/laura-rincon-chef-pastelera.jpg', '#fee7ed'],
      ['Jelly Tortas', 'Tortas, cupcakes y cafetería', 'Calle 22 #28-116', '', '', null, 'img/restaurantes/postreriaypasteleria/jelly-tortas.jpg', '#fefefe'],
      ['My Cupcake Yopal', 'Cupcakes y pastelería', 'Cll. 21 #31-74', '', '', null, 'img/restaurantes/postreriaypasteleria/my-cupcake-yopal.jpg'],
      ['Chocolac Boutique de Pastelería', 'Pastelería y panadería', 'Cra. 29 #16-25', '', '', null, 'img/restaurantes/postreriaypasteleria/chocolac-boutique-de-pasteleria.jpg', '#fefefe'],
      ['La Trigalia', 'Panadería, pastelería y cafetería', 'Cra. 29 #22A-120', '', '', null, 'img/restaurantes/postreriaypasteleria/la-trigalia.jpg', '#6b1629'],
      ['Panadería y Pastelería 24 Horas', 'Panadería y pastelería', 'Cra. 19 #23-52', '', '', null, 'img/restaurantes/postreriaypasteleria/panaderia-y-pasteleria-24-horas.jpg'],
      ['Pastelería Di Serggio', 'Ponqués, tortas personalizadas y cupcakes', 'Cra. 25 #14-29, Barrio Helechos', '+57 311 205 5083', '', null, 'img/restaurantes/postreriaypasteleria/pasteleria-di-serggio.jpg', '#8a1945'],
      ['La Cascada Repostería', 'Repostería y postres', 'Cl. 9 #21-99 (sede Centro)', '', '', null, 'img/restaurantes/postreriaypasteleria/la-cascada-reposteria.jpg', '#ffffff'],
      ['Bruné Repostería Artesanal', 'Tortas rústicas y postres', 'Cl. 22 #28-94', '', '', null, 'img/restaurantes/postreriaypasteleria/brune-reposteria-artesanal.jpg'],
      ['Brioche Pan y Café', 'Pan, tortas, galletas y desayunos sorpresa', 'Cl. 9 #23-82', '', '', null, 'img/restaurantes/postreriaypasteleria/brioche-pan-y-cafe.jpg', '#fef8ec']
    ]
  },
  experienciasnuevas: {
    t: 'Nuevas Experiencias', h: 'Nuevas Experiencias',
    p: 'Cocina japonesa, sushi, china, italiana, peruana y propuestas de autor en Yopal.',
    hero: FOTO.sushi, imgs: [FOTO.sushi, FOTO.autor, FOTO.pasta],
    items: [
      ['Osaka Cocina Japonesa', 'Cocina japonesa', 'Cl. 11 #24-36', '', 'japonesa', null, 'img/restaurantes/experienciasnuevas/osaka-cocina-japonesa.jpg'],
      ['More Yopal', 'Sushi y mariscos', 'Cra. 29 #14-47, C.C. Unicentro L2-62', '', 'japonesa', null, 'img/restaurantes/experienciasnuevas/more-yopal.jpg'],
      ['Restaurante Chino Shop Suey', 'Cocina china', 'Cl. 10 #21-24', '', 'china', null, 'img/restaurantes/experienciasnuevas/restaurante-chino-shop-suey.jpg'],
      ['Di Carlo', 'Pasta y cocina italiana', 'Cl. 24 #36', '', 'italiana', null, 'img/restaurantes/experienciasnuevas/di-carlo.jpg', '#2e502c'],
      ['Sebiche', 'Cocina peruana y ceviches', 'Cl. 11 #25-76', '', 'peruana', null, 'img/restaurantes/experienciasnuevas/sebiche.jpg'],
      ['Crocante Yopal', 'Cocina italiana, peruana y colombiana', 'Cl. 11 #24-37', '', 'italiana', null, 'img/restaurantes/experienciasnuevas/crocante-yopal.jpg'],
      ['Santorini Gastrobar', 'Gastrobar', 'Cl. 11 #33-51', '', 'gastrobar', null, 'img/restaurantes/experienciasnuevas/santorini-gastrobar.jpg'],
      ['Tel Aviv Gastro-Bar', 'Gastrobar y coctelería', 'Cra. 24 #28 (esquina)', '', 'gastrobar', null, 'img/restaurantes/experienciasnuevas/tel-aviv-gastro-bar.jpg'],
      ['Valiente Cocina Creativa', 'Cocina creativa contemporánea', 'Cra. 27 Nº 14-24', '', 'creativa', null, 'img/restaurantes/experienciasnuevas/valiente-cocina-creativa.jpg']
    ]
  }
};
