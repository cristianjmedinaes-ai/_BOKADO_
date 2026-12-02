// =====================================================================
//  CARTAS DE BOKADO — edita este archivo para dar carta propia a cada restaurante
//
//  Cada sección es una página del libro:
//    { t: 'Nombre de la sección', k: 'comida' | 'bebida', img: URL,
//      items: [ ['Plato', 'Descripción corta', precio], ... ] }
//  Máximo 5 platos por página (si pones más, se crea otra página sola).
//
//  Carta propia: agrégala en CARTAS con la clave  categoria__nombre-en-minusculas
//  (sin tildes, espacios por guiones). Ejemplo al final del archivo.
//  Si un restaurante no tiene carta propia, se usa la de su categoría (CARTAS_BASE).
// =====================================================================
const u = id => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=900&q=80';
const IMG = {
  llanera: u('1544025162-d76694265947'), mar: u('1534422298391-e4f8c172dddb'), desayuno: u('1533089860892-a7c6f0a88666'),
  rapida: u('1561758033-d89a9ad46330'), burger: u('1568901346375-23c9450c58cd'), mex: u('1565299585323-38d6b0865b47'),
  pastel: u('1578985545062-69928b1d9587'), postre: u('1587314168485-3236d6710814'), autor: u('1517248135467-4c7edcad34c4'),
  bebida: u('1544145945-f90425340c7e'), cafe: u('1495474472287-4d71bcdd2085'), coctel: u('1551024709-8f23befc6f87')
};

const CARTAS_BASE = {
  comidallanera: [
    { t: 'Entrantes', k: 'comida', img: IMG.llanera, items: [['Hayaca llanera', 'Masa de maíz con cerdo y pollo', 12000], ['Tungos', 'Hojas de plátano rellenas de arroz y carne', 14000], ['Chorizo llanero', 'Con yuca frita y guacamole', 15000]] },
    { t: 'Platos fuertes', k: 'comida', img: IMG.llanera, items: [['Mamona al carbón', 'Ternera asada lento, yuca, papa y ensalada', 48000], ['Carne a la perra', 'Cerdo a la brasa con plátano maduro', 42000], ['Chigüiro guisado', 'Receta tradicional con yuca', 38000], ['Pabellón llanero', 'Carne desmechada, arroz, caraotas y tajada', 34000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Limonada de panela', 'Con hielo y hierbabuena', 7000], ['Jugo de maracuyá', 'Natural, en agua o leche', 8000], ['Guarapo', 'Caña fresca', 6000], ['Cerveza', 'Nacional', 6000]] },
  ],
  comidadelmar: [
    { t: 'Entrantes', k: 'comida', img: IMG.mar, items: [['Ceviche de camarón', 'Limón, cebolla morada y cilantro', 32000], ['Empanadas de pescado', 'Con ají de la casa', 14000], ['Aros de calamar', 'Con salsa tártara', 24000]] },
    { t: 'Del mar y el río', k: 'comida', img: IMG.mar, items: [['Mojarra frita', 'Patacón, arroz de coco y ensalada', 36000], ['Cazuela de mariscos', 'Leche de coco y mariscos mixtos', 45000], ['Filete de pescado', 'Al ajillo con papas', 38000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Limonada de coco', 'Cremosa y fría', 9000], ['Jugo de lulo', 'Natural', 8000], ['Cerveza', 'Nacional', 6000]] },
  ],
  almuerzoydesayunos: [
    { t: 'Desayunos', k: 'comida', img: IMG.desayuno, items: [['Calentado llanero', 'Arroz, frijol, huevo y carne', 16000], ['Caldo de costilla', 'Con arepa', 12000], ['Changua', 'Leche, huevo y calado', 10000], ['Huevos pericos', 'Con arepa y chocolate', 11000]] },
    { t: 'Almuerzos', k: 'comida', img: IMG.llanera, items: [['Ejecutivo del día', 'Sopa, seco y jugo', 15000], ['Bandeja llanera', 'Carne, arroz, yuca y ensalada', 22000], ['Sancocho', 'De gallina, con arroz', 20000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.cafe, items: [['Tinto', 'Café colombiano', 2500], ['Chocolate caliente', 'Con queso', 5000], ['Jugo natural', 'En agua o leche', 6000]] }
  ],
  comidasrapidas: [
    { t: 'Entrantes', k: 'comida', img: IMG.rapida, items: [['Nachos', 'Con carne, guacamole y jalapeños', 18000], ['Alitas de pollo x8', 'Con salsa BBQ', 26000], ['Aros de cebolla', 'Con salsa de la casa', 12000]] },
    { t: 'Hamburguesas', k: 'comida', img: IMG.burger, items: [['Clásica', 'Carne 150 g, queso y papas', 22000], ['Doble queso', 'Dos carnes y cheddar', 28000], ['Pollo crispy', 'Con coleslaw', 24000], ['Perro especial', 'Tocineta y papa ripio', 16000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Gaseosa', '400 ml', 4000], ['Limonada natural', 'Fría y granizada', 6000], ['Malteada', 'Vainilla o chocolate', 12000]] },
  ],
  comidamexicana: [
    { t: 'Entrantes', k: 'comida', img: IMG.mex, items: [['Nachos', 'Guacamole y pico de gallo', 22000], ['Guacamole', 'Con totopos', 16000], ['Quesadilla', 'Queso fundido', 20000]] },
    { t: 'Platos', k: 'comida', img: IMG.mex, items: [['Tacos al pastor x3', 'Piña, cebolla y cilantro', 24000], ['Burrito de pollo', 'Frijol, arroz y queso', 26000], ['Enchiladas', 'Salsa roja y queso', 28000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.coctel, items: [['Agua de jamaica', 'Fría', 7000], ['Margarita', 'Limón y sal', 18000], ['Cerveza', 'Con limón', 8000]] },
  ],
  postreriaypasteleria: [
    { t: 'Tortas y postres', k: 'comida', img: IMG.pastel, items: [['Torta de chocolate', 'Porción con ganache', 11000], ['Cheesecake de maracuyá', 'Base de galleta', 12000], ['Tres leches', 'Clásica', 10000], ['Brownie', 'Con nueces', 8000]] },
    { t: 'Para compartir', k: 'comida', img: IMG.postre, items: [['Torta entera', 'Por encargo, 12 porciones', 90000], ['Caja de galletas', 'x12', 28000], ['Ponqué casero', 'Tradicional', 24000]] },
    { t: 'Cafés y bebidas', k: 'bebida', img: IMG.cafe, items: [['Café de especialidad', 'Origen colombiano', 6000], ['Capuchino', 'Espumoso', 7000], ['Helado artesanal', 'Dos bolas', 9000], ['Limonada de cereza', 'Fría', 8000]] }
  ],
  experienciasnuevas: [
    { t: 'Para empezar', k: 'comida', img: IMG.autor, items: [['Crema de plátano', 'Con crocante de cerdo', 22000], ['Carpaccio llanero', 'Res curada y queso', 26000]] },
    { t: 'Menú de autor', k: 'comida', img: IMG.autor, items: [['Degustación 5 tiempos', 'Cocina de autor', 95000], ['Plato de temporada', 'Cambia según el mercado', 48000]] },
    { t: 'Maridajes', k: 'bebida', img: IMG.coctel, items: [['Maridaje', 'Selección de bebidas', 40000], ['Coctel de la casa', 'Con frutas del Llano', 22000]] }
  ]
};

// Cartas propias por restaurante. Ejemplo (bórralo o cámbialo):
const CARTAS = {};

// ---- Temas adicionales (cartas de referencia según la temática del restaurante) ----
IMG.sushi = u('1579871494447-9811cf80d66c'); IMG.pizza = u('1513104890138-7c749659a591');
IMG.pasta = u('1621996346565-e3dbc646d9a9'); IMG.pollo = u('1598103442097-8b74394b95c6');
Object.assign(CARTAS_BASE, {
  polloasado: [
    { t: 'Pollo asado', k: 'comida', img: IMG.pollo, items: [['Pollo entero', 'Con papas, arepa y ají', 52000], ['Medio pollo', 'Asado a la brasa', 28000], ['Cuarto de pollo', 'Con papa y ensalada', 16000]] },
    { t: 'Broaster', k: 'comida', img: IMG.pollo, items: [['Presa broaster', 'Con papas y ensalada', 14000], ['Combo broaster x3', 'Papas, ensalada y gaseosa', 38000], ['Alitas broaster', 'Con salsa de la casa', 18000]] },
    { t: 'Acompañantes y bebidas', k: 'bebida', img: IMG.bebida, items: [['Porción de papas', 'Fritas', 7000], ['Arepa', 'Llanera', 3000], ['Gaseosa 1.5 L', 'Para compartir', 8000], ['Jugo natural', 'En agua o leche', 6000]] }
  ],
  pizza: [
    { t: 'Pizzas', k: 'comida', img: IMG.pizza, items: [['Margarita', 'Tomate, mozzarella y albahaca', 24000], ['Pepperoni', 'Doble queso', 28000], ['Hawaiana', 'Jamón y piña', 27000], ['Pollo y champiñones', 'Con salsa blanca', 29000]] },
    { t: 'Pastas', k: 'comida', img: IMG.pasta, items: [['Lasaña', 'De carne y bechamel', 26000], ['Spaghetti boloñesa', 'Salsa de carne', 24000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Gaseosa 1.5 L', 'Para compartir', 8000], ['Limonada natural', 'Fría', 6000], ['Cerveza', 'Nacional', 6000]] }
  ],
  japonesa: [
    { t: 'Rolls y sushi', k: 'comida', img: IMG.sushi, items: [['California roll x8', 'Cangrejo, aguacate y pepino', 28000], ['Philadelphia roll x8', 'Salmón y queso crema', 32000], ['Roll tempura x8', 'Camarón apanado', 34000], ['Nigiri mixto x6', 'Salmón y atún', 30000]] },
    { t: 'Cocina caliente', k: 'comida', img: IMG.sushi, items: [['Yakimeshi', 'Arroz frito con vegetales y pollo', 24000], ['Pollo teriyaki', 'Con arroz blanco', 28000], ['Gyozas x6', 'Rellenas de cerdo', 18000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Té verde', 'Caliente o frío', 6000], ['Limonada de hierbabuena', 'Natural', 8000], ['Cerveza', 'Importada', 12000]] }
  ],
  china: [
    { t: 'Entradas', k: 'comida', img: IMG.sushi, items: [['Lumpias x4', 'Rollitos de verdura', 14000], ['Sopa wantán', 'Caldo con pasta rellena', 16000]] },
    { t: 'Platos', k: 'comida', img: IMG.sushi, items: [['Arroz chino especial', 'Pollo, cerdo y camarón', 28000], ['Chop suey', 'Verduras salteadas', 26000], ['Pollo agridulce', 'Con arroz', 27000], ['Chow mein', 'Tallarines salteados', 26000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.bebida, items: [['Té chino', 'Caliente', 5000], ['Gaseosa', '400 ml', 4000], ['Jugo natural', 'En agua', 6000]] }
  ],
  italiana: [
    { t: 'Entradas', k: 'comida', img: IMG.pasta, items: [['Bruschetta', 'Tomate, albahaca y queso', 16000], ['Ensalada caprese', 'Tomate y mozzarella', 18000]] },
    { t: 'Pastas y pizzas', k: 'comida', img: IMG.pasta, items: [['Fettuccine alfredo', 'Crema y parmesano', 28000], ['Lasaña', 'De carne', 29000], ['Spaghetti boloñesa', 'Salsa de carne', 26000], ['Pizza margarita', 'Mozzarella y albahaca', 26000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.coctel, items: [['Limonada natural', 'Fría', 7000], ['Vino de la casa', 'Copa', 16000], ['Agua con gas', 'Botella', 6000]] }
  ],
  peruana: [
    { t: 'Ceviches', k: 'comida', img: IMG.mar, items: [['Ceviche clásico', 'Pescado, limón y ají', 32000], ['Ceviche mixto', 'Pescado y mariscos', 38000], ['Tiradito', 'Cortes finos con ají amarillo', 34000]] },
    { t: 'Platos', k: 'comida', img: IMG.mar, items: [['Lomo saltado', 'Res salteada con papas fritas', 36000], ['Arroz chaufa', 'Estilo peruano', 30000], ['Jalea de mariscos', 'Fritura mixta', 42000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.coctel, items: [['Chicha morada', 'Maíz morado', 8000], ['Maracuyá sour', 'Coctel', 20000], ['Limonada', 'Natural', 7000]] }
  ],
  gastrobar: [
    { t: 'Para picar', k: 'comida', img: IMG.rapida, items: [['Nachos', 'Con carne y guacamole', 22000], ['Alitas BBQ x8', 'Con salsa de la casa', 26000], ['Tabla de quesos', 'Para compartir', 38000]] },
    { t: 'Platos', k: 'comida', img: IMG.burger, items: [['Hamburguesa de la casa', 'Con papas', 28000], ['Pollo a la plancha', 'Con ensalada', 30000]] },
    { t: 'Cócteles y bebidas', k: 'bebida', img: IMG.coctel, items: [['Mojito', 'Ron, limón y hierbabuena', 22000], ['Margarita', 'Tequila y limón', 24000], ['Cerveza artesanal', 'Botella', 14000]] }
  ],
  creativa: [
    { t: 'Entradas', k: 'comida', img: IMG.autor, items: [['Crema de ahuyama', 'Con crocante', 18000], ['Carpaccio de res', 'Con parmesano', 26000]] },
    { t: 'Platos de autor', k: 'comida', img: IMG.autor, items: [['Cerdo glaseado', 'Con puré de plátano', 42000], ['Salmón a la plancha', 'Con vegetales', 48000], ['Risotto de hongos', 'Cremoso', 36000]] },
    { t: 'Bebidas', k: 'bebida', img: IMG.coctel, items: [['Limonada de coco', 'Cremosa', 10000], ['Café filtrado', 'Origen colombiano', 7000], ['Coctel de la casa', 'Con frutas del Llano', 24000]] }
  ]
});

// Carta real (tomada de su menú publicado en Rappi; precios que aparecían al consultarlo)
CARTAS['postreriaypasteleria__aurelia-bakery'] = [
  { t: 'Tortas para compartir', k: 'comida', img: IMG.pastel, items: [['Torta de vainilla y arándanos', '7 porciones', 42000], ['Torta red velvet', 'Capas de bizcocho rojo y crema, 7 porciones', 45000], ['Torta de zanahoria', '7 porciones', 42000], ['Torta de chocolate', '7 porciones', 45000]] },
  { t: 'Bebidas de la casa', k: 'bebida', img: IMG.cafe, items: [['Mocaccino 9 oz', 'Espresso, jarabe de chocolate y leche', 10500], ['Capuccino 9 oz', 'Espresso con leche entera', 7500], ['Café americano 9 oz', 'Preparado en máquina de espresso', null]] }
];
