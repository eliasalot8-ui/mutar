/* ==========================================================================
   MUTAR · Carta (categorías, etiquetas y productos)
   --------------------------------------------------------------------------
   Todo lo que cambia con el ritmo del día a día vive acá. Para actualizar
   la carta no hace falta tocar el HTML ni el resto del JavaScript: alcanza
   con editar CATEGORIAS, ETIQUETAS y CARTA en este archivo.

   No es un módulo ES a propósito: define variables globales, igual que
   src/config/business.js, así el sitio sigue abriendo con doble clic sobre
   index.html (file://) sin servidor ni paso de build.
   ========================================================================== */

/* El orden de este array es el orden de la carta y de la barra de categorías. */
var CATEGORIAS = [
  { id: "cafe",      nombre: "Café" },
  { id: "frios",     nombre: "Fríos" },
  { id: "desayunos", nombre: "Desayunos y meriendas" },
  { id: "salado",    nombre: "Salado" },
  { id: "dulce",     nombre: "Pastelería" },
  { id: "compartir", nombre: "Para compartir" }
];

/* Etiquetas disponibles. Las de tipo "dieta" se muestran junto al producto;
   el resto sólo sirven para los filtros rápidos. */
var ETIQUETAS = {
  concafe:  { nombre: "Con café",  filtro: true },
  sincafe:  { nombre: "Sin café",  filtro: true },
  caliente: { nombre: "Caliente",  filtro: true },
  frio:     { nombre: "Frío",      filtro: true },
  dulce:    { nombre: "Dulce",     filtro: true },
  salado:   { nombre: "Salado",    filtro: true },
  sintacc:  { nombre: "Sin TACC",  filtro: true, dieta: true },
  veggie:   { nombre: "Veggie",    filtro: false, dieta: true }
};

/* ----------------------------------------------------------------------
   CARTA
   ----------------------------------------------------------------------
   ⚠️ DATOS PROVISORIOS. Estos productos y precios son de ejemplo: sirven para
   ver la carta funcionando, NO son la carta real de MUTAR. Reemplazar por la
   carta verdadera antes de publicar y poner MODO_DEMO = false (en
   src/config/business.js).

   Campos de cada producto:
     id          único, en minúsculas
     nombre      cómo se lee en la carta
     categoria   id de una de las CATEGORIAS de arriba
     descripcion una línea corta (opcional)
     precio      número entero en pesos, sin puntos. 0 = "Consultar"
     etiquetas   claves de ETIQUETAS (opcional)
     destacado   true para que aparezca en "Favoritos" (además de en su categoría)
     imagen      ruta dentro de assets/images. Cualquier producto con imagen
                  se muestra con foto y abre su ficha al tocarla, sea o no destacado
     nota        texto extra que se ve al abrir la ficha (opcional)
   --------------------------------------------------------------------- */
var CARTA = [
  /* — Café — */
  { id: "espresso", nombre: "Espresso", categoria: "cafe",
    descripcion: "Corto, de cuerpo intenso.", precio: 2200,
    etiquetas: ["concafe", "caliente"] },

  { id: "cortado", nombre: "Cortado", categoria: "cafe",
    descripcion: "Espresso con un toque de leche.", precio: 2600,
    etiquetas: ["concafe", "caliente"] },

  { id: "flat-white", nombre: "Flat white", categoria: "cafe",
    descripcion: "Doble espresso y leche texturada.", precio: 3600,
    etiquetas: ["concafe", "caliente"], destacado: true,
    imagen: "assets/images/placeholder-cafe.svg",
    nota: "Se puede pedir con leche de almendras o de avena." },

  { id: "latte", nombre: "Latte", categoria: "cafe",
    descripcion: "Suave, con más leche que espuma.", precio: 3600,
    etiquetas: ["concafe", "caliente"],
    imagen: "assets/images/placeholder-latte.svg" },

  { id: "capuccino", nombre: "Capuccino", categoria: "cafe",
    descripcion: "Con cacao espolvoreado.", precio: 3700,
    etiquetas: ["concafe", "caliente"] },

  { id: "filtrado", nombre: "Filtrado del día", categoria: "cafe",
    descripcion: "Método V60 con el grano de la semana.", precio: 3900,
    etiquetas: ["concafe", "caliente"] },

  { id: "submarino", nombre: "Submarino", categoria: "cafe",
    descripcion: "Leche caliente y barra de chocolate.", precio: 3800,
    etiquetas: ["sincafe", "caliente", "dulce"] },

  { id: "te-hebras", nombre: "Té de hebras", categoria: "cafe",
    descripcion: "Negro, verde o rojo.", precio: 2600,
    etiquetas: ["sincafe", "caliente"] },

  /* — Fríos — */
  { id: "iced-latte", nombre: "Iced latte", categoria: "frios",
    descripcion: "Espresso, leche fría y hielo.", precio: 3900,
    etiquetas: ["concafe", "frio"] },

  { id: "cold-brew", nombre: "Cold brew", categoria: "frios",
    descripcion: "Extracción en frío de 18 horas.", precio: 4100,
    etiquetas: ["concafe", "frio"], destacado: true,
    imagen: "assets/images/placeholder-frio.svg",
    nota: "Más dulce y menos ácido que un café caliente. Se sirve sin azúcar." },

  { id: "espresso-tonic", nombre: "Espresso tónic", categoria: "frios",
    descripcion: "Agua tónica, cítrico y espresso.", precio: 4400,
    etiquetas: ["concafe", "frio"] },

  { id: "frappe", nombre: "Frappé de café", categoria: "frios",
    descripcion: "Batido, bien frío, con crema.", precio: 4600,
    etiquetas: ["concafe", "frio", "dulce"] },

  { id: "limonada", nombre: "Limonada de jengibre y menta", categoria: "frios",
    descripcion: "Casera, con fruta natural.", precio: 3400,
    etiquetas: ["sincafe", "frio"] },

  { id: "licuado", nombre: "Licuado de frutilla y banana", categoria: "frios",
    descripcion: "Con leche o con agua.", precio: 4200,
    etiquetas: ["sincafe", "frio", "veggie"] },

  { id: "gaseosa", nombre: "Gaseosa o agua saborizada", categoria: "frios",
    descripcion: "Línea completa, 500 ml.", precio: 2400,
    etiquetas: ["sincafe", "frio"] },

  /* — Desayunos y meriendas — */
  { id: "desayuno-mutar", nombre: "Desayuno MUTAR", categoria: "desayunos",
    descripcion: "Café a elección, jugo exprimido, tostado de campo y medialuna.",
    precio: 8900, etiquetas: ["concafe", "caliente"], destacado: true,
    imagen: "assets/images/placeholder-brunch.svg",
    nota: "Disponible hasta las 12. La infusión se puede cambiar por té o submarino." },

  { id: "merienda-dulce", nombre: "Merienda dulce", categoria: "desayunos",
    descripcion: "Infusión, dos medialunas y porción de budín.", precio: 7200,
    etiquetas: ["caliente", "dulce"] },

  { id: "desayuno-bowl", nombre: "Bowl de yogur y granola", categoria: "desayunos",
    descripcion: "Yogur natural, granola casera, fruta de estación e infusión.",
    precio: 8400, etiquetas: ["veggie", "dulce"] },

  { id: "tostadas-campo", nombre: "Tostadas de campo", categoria: "desayunos",
    descripcion: "Pan de masa madre, manteca y mermelada.", precio: 4600,
    etiquetas: ["caliente", "veggie", "dulce"],
    imagen: "assets/images/placeholder-tostadas.svg" },

  /* — Salado — */
  { id: "tostado", nombre: "Tostado de jamón y queso", categoria: "salado",
    descripcion: "Pan de masa madre, jamón natural y queso.", precio: 5900,
    etiquetas: ["caliente", "salado"] },

  { id: "avocado-toast", nombre: "Avocado toast", categoria: "salado",
    descripcion: "Palta, huevo pochado, semillas y lima.", precio: 8600,
    etiquetas: ["salado", "veggie"], destacado: true,
    imagen: "assets/images/placeholder-salado.svg",
    nota: "Se puede pedir sin huevo. Consultá por la versión sin TACC." },

  { id: "sandwich-pollo", nombre: "Sándwich de pollo", categoria: "salado",
    descripcion: "Pollo grillado, rúcula, tomate y alioli.", precio: 8200,
    etiquetas: ["salado"] },

  { id: "croque", nombre: "Croque madame", categoria: "salado",
    descripcion: "Jamón, queso gratinado y huevo a la plancha.", precio: 8900,
    etiquetas: ["caliente", "salado"] },

  { id: "tarta-dia", nombre: "Tarta del día", categoria: "salado",
    descripcion: "Consultá la variedad de hoy.", precio: 6800,
    etiquetas: ["salado", "veggie"] },

  { id: "ensalada", nombre: "Ensalada de estación", categoria: "salado",
    descripcion: "Verdes, semillas y vinagreta de la casa.", precio: 7900,
    etiquetas: ["salado", "veggie", "sintacc"] },

  /* — Pastelería — */
  { id: "medialuna", nombre: "Medialuna", categoria: "dulce",
    descripcion: "De manteca, hecha en casa.", precio: 1300,
    etiquetas: ["dulce"],
    imagen: "assets/images/placeholder-medialuna.svg" },

  { id: "budin", nombre: "Budín de limón y amapolas", categoria: "dulce",
    descripcion: "Porción generosa.", precio: 3200,
    etiquetas: ["dulce", "veggie"] },

  { id: "cheesecake", nombre: "Cheesecake de frutos rojos", categoria: "dulce",
    descripcion: "Base de galleta y coulis casero.", precio: 5400,
    etiquetas: ["dulce", "frio"], destacado: true,
    imagen: "assets/images/placeholder-dulce.svg",
    nota: "Sale de heladera: pedila con unos minutos de anticipación." },

  { id: "alfajor", nombre: "Alfajor de maicena", categoria: "dulce",
    descripcion: "Dulce de leche y coco.", precio: 2200,
    etiquetas: ["dulce"] },

  { id: "brownie", nombre: "Brownie con nuez", categoria: "dulce",
    descripcion: "Húmedo, con chocolate semiamargo.", precio: 3600,
    etiquetas: ["dulce", "sintacc"] },

  { id: "cookie", nombre: "Cookie de chocolate", categoria: "dulce",
    descripcion: "Crocante afuera, tierna adentro.", precio: 2600,
    etiquetas: ["dulce"] },

  { id: "torta-dia", nombre: "Torta del día", categoria: "dulce",
    descripcion: "Preguntá por la de hoy.", precio: 4900,
    etiquetas: ["dulce"] },

  /* — Para compartir — */
  { id: "tabla-mutar", nombre: "Tabla MUTAR", categoria: "compartir",
    descripcion: "Quesos, fiambres, tostadas y encurtidos.", precio: 18500,
    etiquetas: ["salado"], destacado: true,
    imagen: "assets/images/placeholder-compartir.svg",
    nota: "Pensada para dos personas. Se puede adaptar a versión vegetariana." },

  { id: "papas", nombre: "Papas rústicas con cheddar", categoria: "compartir",
    descripcion: "Con verdeo y crema ácida.", precio: 7600,
    etiquetas: ["caliente", "salado"] },

  { id: "mesa-dulce", nombre: "Mesa dulce para dos", categoria: "compartir",
    descripcion: "Selección de pastelería del día y dos infusiones.", precio: 15900,
    etiquetas: ["dulce", "caliente"] }
];
