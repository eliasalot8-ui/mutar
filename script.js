/* ==========================================================================
   MUTAR · Carta digital
   Vanilla JS, sin dependencias. Patrón IIFE: funciona incluso abriendo el
   index.html con doble clic (file://), sin servidor.
   ========================================================================== */
(function () {
  "use strict";

  /* ========================================================================
     ██  BLOQUE EDITABLE  ██  Todo lo que cambia con el tiempo vive acá.
     ------------------------------------------------------------------------
     Para actualizar la carta no hace falta tocar el HTML ni el resto del JS:
     alcanza con editar LOCAL, CATEGORIAS y CARTA.
     ======================================================================== */

  /* Poner en false cuando la carta tenga los productos y precios reales.
     Con true se muestra el aviso de "carta de ejemplo" arriba de todo. */
  var MODO_DEMO = true;

  var LOCAL = {
    nombre: "MUTAR",

    direccion: "Bv. Oreste Botturi esq. Independencia",
    ciudad: "San Guillermo, Santa Fe",

    /* Texto libre que se muestra en el pie. */
    horarios: "Miércoles a domingo · 8 a 11 y 16 a 20 h",

    /* Usuario de Instagram sin @. Dejar "" para ocultar el acceso. */
    instagram: "mutarcoffeeandgastro",

    /* Búsqueda por dirección. Si tienen ficha de Google Business, conviene
       reemplazarlo por el enlace corto del local. */
    maps: "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent("Bv. Oreste Botturi esq. Independencia, San Guillermo, Santa Fe"),

    /* Sólo si es un número público del negocio. Formato internacional sin +,
       espacios ni guiones (ej: "5493562123456"). Dejar "" para ocultarlo.
       ⚠️ Además de mostrar el botón del pie, este campo prende o apaga TODO
       el sistema de pedido: con "" no se ve ningún botón "+" en la carta.
       Apenas se carga un número, aparecen solos en cada producto. */
    whatsapp: "",

    /* Horario estructurado: la portada muestra un punto de color con
       "Abierto ahora" o "Cerrado ahora". 0 = domingo … 6 = sábado.
       ⚠️ Corresponde al horario de agosto publicado por el local. Si cambia
       por temporada, actualizar acá y también el texto de `horarios`. */
    horarioSemanal: {
      0: [["08:00", "11:00"], ["16:00", "20:00"]],   // domingo
      1: [],                                          // lunes — cerrado
      2: [],                                          // martes — cerrado
      3: [["08:00", "11:00"], ["16:00", "20:00"]],   // miércoles
      4: [["08:00", "11:00"], ["16:00", "20:00"]],   // jueves
      5: [["08:00", "11:00"], ["16:00", "20:00"]],   // viernes
      6: [["08:00", "11:00"], ["16:00", "20:00"]]    // sábado
    }
  };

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

  /* ------------------------------------------------------------------------
     CARTA
     ------------------------------------------------------------------------
     ⚠️ DATOS PROVISORIOS. Estos productos y precios son de ejemplo: sirven para
     ver la carta funcionando, NO son la carta real de MUTAR. Reemplazar por la
     carta verdadera antes de publicar y poner MODO_DEMO = false.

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

  /* ██  FIN DEL BLOQUE EDITABLE  ██
     De acá para abajo está la lógica; normalmente no hace falta tocarla.
     ==================================================================== */


  /* ========================================================================
     Utilidades
     ======================================================================== */
  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* "café" y "cafe" tienen que dar lo mismo al buscar. */
  function norm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");   // saca las tildes
  }

  function precioTexto(n) {
    if (!n || n <= 0) return "Consultar";
    return "$" + Number(n).toLocaleString("es-AR");
  }

  function safe(fn, nombre) {
    try { fn(); } catch (e) { console.warn("[" + nombre + "]", e); }
  }

  var catPorId = {};
  CATEGORIAS.forEach(function (c) { catPorId[c.id] = c; });

  function nombreCategoria(id) {
    return catPorId[id] ? catPorId[id].nombre : "";
  }

  /* Etiquetas de dieta: son las únicas que se muestran junto al producto. */
  function etiquetasDieta(p) {
    return (p.etiquetas || []).filter(function (t) {
      return ETIQUETAS[t] && ETIQUETAS[t].dieta;
    });
  }

  var IMG_FALLBACK = "assets/images/placeholder-cafe.svg";

  /* Índice de búsqueda: se calcula una sola vez por producto. */
  CARTA.forEach(function (p) {
    p._buscar = norm([
      p.nombre,
      p.descripcion,
      nombreCategoria(p.categoria),
      (p.etiquetas || []).map(function (t) {
        return ETIQUETAS[t] ? ETIQUETAS[t].nombre : t;
      }).join(" ")
    ].join(" "));
  });

  var productoPorId = {};
  CARTA.forEach(function (p) { productoPorId[p.id] = p; });


  /* ========================================================================
     Datos del local: enlaces, pie y estado de apertura
     ======================================================================== */
  function montarEnlaces() {
    var urls = {
      instagram: LOCAL.instagram ? "https://instagram.com/" + LOCAL.instagram : "",
      maps: LOCAL.maps || "",
      whatsapp: LOCAL.whatsapp ? "https://wa.me/" + LOCAL.whatsapp : ""
    };

    $$("[data-link]").forEach(function (a) {
      var url = urls[a.getAttribute("data-link")];
      if (url) {
        a.href = url;
        a.hidden = false;
      } else {
        a.hidden = true;
      }
    });
  }

  function montarPie() {
    var direccion = [LOCAL.direccion, LOCAL.ciudad].filter(Boolean).join(" · ");
    var mapa = { direccion: direccion, horarios: LOCAL.horarios };

    $$("[data-foot]").forEach(function (el) {
      var valor = mapa[el.getAttribute("data-foot")];
      if (valor) { el.textContent = valor; el.hidden = false; }
      else { el.hidden = true; }
    });
  }

  function aMinutos(hhmm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  /* "20:00" → "20"  ·  "20:30" → "20:30" */
  function horaCorta(hhmm) {
    return String(hhmm).replace(/:00$/, "");
  }

  /* Devuelve { abierto, cierra, abre } o null si no hay horario cargado.
     · cierra: hora a la que termina el tramo en curso.
     · abre:   próximo tramo de hoy, cuando está cerrado pero abre más tarde. */
  function estadoLocal() {
    var semana = LOCAL.horarioSemanal;
    if (!semana) return null;

    var ahora = new Date();
    var tramos = semana[ahora.getDay()] || [];
    var minutos = ahora.getHours() * 60 + ahora.getMinutes();
    var proximo = null;

    for (var i = 0; i < tramos.length; i++) {
      var desde = aMinutos(tramos[i][0]);
      var hasta = aMinutos(tramos[i][1]);
      if (desde == null || hasta == null) continue;

      var dentro = hasta > desde
        ? minutos >= desde && minutos < hasta
        : minutos >= desde || minutos < hasta;      // tramo que cruza medianoche

      if (dentro) return { abierto: true, cierra: tramos[i][1], abre: null };
      if (desde > minutos && (proximo === null || desde < aMinutos(proximo))) {
        proximo = tramos[i][0];
      }
    }
    return { abierto: false, cierra: null, abre: proximo };
  }

  function montarPortada() {
    var el = $("[data-open-state]");
    if (!el) return;

    var estado = estadoLocal();

    if (!estado) {
      el.textContent = ["Coffee & Gastro", LOCAL.ciudad].filter(Boolean).join(" · ");
      return;
    }

    var texto = estado.abierto
      ? "Abierto ahora · hasta las " + horaCorta(estado.cierra)
      : estado.abre
        ? "Cerrado · abrimos a las " + horaCorta(estado.abre)
        : "Cerrado ahora";

    el.innerHTML =
      '<span class="dot' + (estado.abierto ? "" : " is-closed") + '"></span>' + esc(texto);
  }

  function montarAvisoDemo() {
    var nota = $("[data-demo-note]");
    if (nota) nota.hidden = !MODO_DEMO;
  }


  /* ========================================================================
     Pedido — arma el mensaje de WhatsApp con lo que el cliente eligió
     ------------------------------------------------------------------------
     Sólo se activa si LOCAL.whatsapp tiene un número cargado: mientras esté
     vacío, ningún control de "agregar" se dibuja y el botón flotante del
     pedido queda oculto. Apenas se carga el número, aparece solo.
     ======================================================================== */
  var PEDIDOS_ACTIVOS = !!LOCAL.whatsapp;
  var CLAVE_PEDIDO = "mutarPedido";

  function cargarPedido() {
    try {
      var guardado = JSON.parse(localStorage.getItem(CLAVE_PEDIDO) || "{}");
      return guardado && typeof guardado === "object" ? guardado : {};
    } catch (e) { return {}; }
  }

  var pedido = PEDIDOS_ACTIVOS ? cargarPedido() : {};

  function guardarPedido() {
    try { localStorage.setItem(CLAVE_PEDIDO, JSON.stringify(pedido)); } catch (e) {}
  }

  function totalPedido() {
    return Object.keys(pedido).reduce(function (n, id) { return n + pedido[id]; }, 0);
  }

  function totalPedidoPrecio() {
    return Object.keys(pedido).reduce(function (suma, id) {
      var p = productoPorId[id];
      if (!p || !p.precio) return suma;
      return suma + p.precio * pedido[id];
    }, 0);
  }

  /* Botón "+" solo, o "− cantidad +" una vez que hay al menos uno agregado. */
  function plantillaStepper(id) {
    var qty = pedido[id] || 0;
    if (!qty) {
      return '<button class="stepper-add" type="button" data-add="' + esc(id) + '" ' +
             'aria-label="Agregar al pedido">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>' +
      "</button>";
    }
    return '<div class="stepper">' +
      '<button class="stepper-btn" type="button" data-sub="' + esc(id) + '" aria-label="Quitar uno">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg>' +
      "</button>" +
      '<span class="stepper-qty" aria-live="polite">' + qty + "</span>" +
      '<button class="stepper-btn" type="button" data-add="' + esc(id) + '" aria-label="Agregar uno">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>' +
      "</button>" +
    "</div>";
  }

  /* Después de cambiar una cantidad, todos los steppers a la vista (la carta
     y, si está abierta, la ficha) tienen que reflejar el número nuevo. */
  function refrescarSteppers() {
    $$("[data-stepper]").forEach(function (el) {
      el.innerHTML = plantillaStepper(el.getAttribute("data-stepper"));
    });

    var enFicha = $("[data-sheet-stepper]");
    if (enFicha && enFicha.dataset.id) enFicha.innerHTML = plantillaStepper(enFicha.dataset.id);
  }

  function plantillaOrderRow(id) {
    var p = productoPorId[id];
    var qty = pedido[id] || 0;
    if (!p || !qty) return "";
    return '<li class="order-row">' +
      '<div class="order-row-main">' +
        '<p class="order-row-name">' + esc(p.nombre) + "</p>" +
        '<p class="order-row-price">' + esc(precioTexto(p.precio)) + " c/u</p>" +
      "</div>" +
      '<div class="item-stepper" data-stepper="' + esc(id) + '">' + plantillaStepper(id) + "</div>" +
    "</li>";
  }

  /* El formato pedido: "Hola MUTAR, quisiera pedir:" y una línea por producto. */
  function mensajePedido() {
    var lineas = Object.keys(pedido)
      .filter(function (id) { return pedido[id] > 0 && productoPorId[id]; })
      .map(function (id) { return pedido[id] + " " + productoPorId[id].nombre; });
    return "Hola MUTAR, quisiera pedir:\n" + lineas.join("\n");
  }

  function refrescarOrderSheet() {
    var lista = $("[data-order-list]");
    if (!lista) return;

    var vacio = $("[data-order-empty]");
    var total = $("[data-order-total]");
    var boton = $("[data-order-whatsapp]");
    var ids = Object.keys(pedido).filter(function (id) { return pedido[id] > 0; });

    lista.innerHTML = ids.map(plantillaOrderRow).join("");
    lista.hidden = ids.length === 0;
    if (vacio) vacio.hidden = ids.length > 0;

    var precio = totalPedidoPrecio();
    if (total) {
      total.hidden = ids.length === 0 || precio <= 0;
      total.textContent = "Total: " + precioTexto(precio);
    }
    if (boton) {
      boton.hidden = ids.length === 0;
      boton.href = "https://wa.me/" + LOCAL.whatsapp + "?text=" + encodeURIComponent(mensajePedido());
    }
  }

  function montarCartFab() {
    var boton = $("[data-cart-open]");
    if (!boton) return;
    var total = totalPedido();
    boton.hidden = !PEDIDOS_ACTIVOS || total === 0;
    var contador = $("[data-cart-count]", boton);
    if (contador) contador.textContent = total;
  }

  function cambiarCantidad(id, delta) {
    var nueva = Math.max(0, (pedido[id] || 0) + delta);
    if (nueva) pedido[id] = nueva; else delete pedido[id];

    guardarPedido();
    refrescarSteppers();
    refrescarOrderSheet();
    montarCartFab();
  }

  function iniciarPedido() {
    montarCartFab();

    /* Delegado siempre: sin steppers en pantalla (PEDIDOS_ACTIVOS en falso)
       estos selectores simplemente no encuentran nada que hacer. */
    document.addEventListener("click", function (e) {
      var mas = e.target.closest("[data-add]");
      if (mas) { cambiarCantidad(mas.getAttribute("data-add"), 1); return; }
      var menos = e.target.closest("[data-sub]");
      if (menos) { cambiarCantidad(menos.getAttribute("data-sub"), -1); return; }
    });

    if (!PEDIDOS_ACTIVOS) return;

    var hoja = crearHoja($("[data-order-sheet]"));
    if (!hoja) return;

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-cart-open]")) { refrescarOrderSheet(); hoja.abrir(); return; }
      if (e.target.closest("[data-order-close]")) hoja.cerrar();
    });
  }


  /* ========================================================================
     Construcción de la carta
     ======================================================================== */
  function plantillaEtiquetas(p) {
    var dieta = etiquetasDieta(p);
    if (!dieta.length) return "";
    return '<ul class="tags">' + dieta.map(function (t) {
      return '<li class="tag tag-diet">' + esc(ETIQUETAS[t].nombre) + "</li>";
    }).join("") + "</ul>";
  }

  /* Una fila de producto.
     · Producto sin foto: fila plana, nombre a la izquierda y precio a la
       derecha. Es lo que hace que la carta se pueda barrer de un vistazo.
     · Producto con foto (tenga o no `destacado`): suma miniatura y ficha. El
       precio pasa debajo de la descripción para que el nombre no quede
       estrangulado entre el precio y la foto.
     El botón "Ver más" se estira por CSS sobre toda la fila, así se puede
     tocar en cualquier parte sin meter títulos ni párrafos dentro de un
     <button> (sería HTML inválido y confunde a los lectores de pantalla). */
  function plantillaItem(p) {
    var texto =
      '<h3 class="item-name">' + esc(p.nombre) + "</h3>" +
      (p.descripcion ? '<p class="item-desc">' + esc(p.descripcion) + "</p>" : "") +
      plantillaEtiquetas(p);

    var precio = '<p class="item-price">' + esc(precioTexto(p.precio)) + "</p>";

    if (!p.imagen) {
      var stepper = PEDIDOS_ACTIVOS
        ? '<div class="item-stepper" data-stepper="' + esc(p.id) + '">' + plantillaStepper(p.id) + "</div>"
        : "";
      return '<li class="item"><div class="item-row">' +
        '<div class="item-main">' + texto + "</div>" +
        '<div class="item-end">' + precio + stepper + "</div>" +
      "</div></li>";
    }

    var img = p.imagen || IMG_FALLBACK;
    return '<li class="item item-with-thumb"><div class="item-row">' +
      '<div class="item-main">' +
        texto +
        precio +
        '<button class="item-open" type="button" data-abrir="' + esc(p.id) + '" ' +
                'aria-label="Ver más sobre ' + esc(p.nombre) + '">' +
          '<span class="item-more">Ver más' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>' +
          "</span>" +
        "</button>" +
      "</div>" +
      '<span class="item-thumb">' +
        '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" ' +
             'width="68" height="68" data-fallback>' +
      "</span>" +
    "</div></li>";
  }

  function montarCarta() {
    var destino = $("[data-menu]");
    if (!destino || destino.children.length) return;   // idempotente

    var html = CATEGORIAS.map(function (cat) {
      var productos = CARTA.filter(function (p) { return p.categoria === cat.id; });
      if (!productos.length) return "";

      return '<section class="course" id="cat-' + esc(cat.id) + '" ' +
                     'aria-labelledby="t-' + esc(cat.id) + '">' +
        '<div class="section-head">' +
          '<h2 class="section-title" id="t-' + esc(cat.id) + '">' + esc(cat.nombre) + "</h2>" +
        "</div>" +
        '<ul class="items">' + productos.map(plantillaItem).join("") + "</ul>" +
      "</section>";
    }).join("");

    destino.innerHTML = html;
  }

  function montarFavoritos() {
    var seccion = $("[data-picks]");
    var riel = $("[data-picks-rail]");
    if (!seccion || !riel || riel.children.length) return;

    var destacados = CARTA.filter(function (p) { return p.destacado; });
    if (!destacados.length) { seccion.hidden = true; return; }

    riel.innerHTML = destacados.map(function (p) {
      var img = p.imagen || IMG_FALLBACK;
      return '<li class="pick">' +
        '<button class="pick-btn" type="button" data-abrir="' + esc(p.id) + '">' +
          '<span class="pick-figure">' +
            '<img class="pick-img" src="' + esc(img) + '" alt="' + esc(p.nombre) + '" ' +
                 'loading="lazy" decoding="async" width="232" height="174" data-fallback>' +
          "</span>" +
          '<span class="pick-text">' +
            '<span class="pick-name">' + esc(p.nombre) + "</span>" +
            (p.descripcion ? '<span class="pick-desc">' + esc(p.descripcion) + "</span>" : "") +
            '<span class="pick-price">' + esc(precioTexto(p.precio)) + "</span>" +
          "</span>" +
        "</button></li>";
    }).join("");

    seccion.hidden = false;
  }

  function montarCategorias() {
    var barra = $("[data-catbar]");
    if (!barra || barra.children.length) return;

    barra.innerHTML = CATEGORIAS.filter(function (cat) {
      return CARTA.some(function (p) { return p.categoria === cat.id; });
    }).map(function (cat, i) {
      return '<a class="cat" href="#cat-' + esc(cat.id) + '" data-cat="' + esc(cat.id) + '"' +
             (i === 0 ? ' aria-current="true"' : "") + ">" + esc(cat.nombre) + "</a>";
    }).join("");
  }

  function montarFiltros() {
    var caja = $("[data-filters]");
    if (!caja || caja.children.length) return;

    /* Sólo mostramos filtros que realmente tengan productos detrás. */
    var usadas = Object.keys(ETIQUETAS).filter(function (t) {
      return ETIQUETAS[t].filtro && CARTA.some(function (p) {
        return (p.etiquetas || []).indexOf(t) !== -1;
      });
    });

    caja.innerHTML = usadas.map(function (t) {
      return '<button class="filter" type="button" data-filtro="' + esc(t) + '" ' +
             'aria-pressed="false">' + esc(ETIQUETAS[t].nombre) + "</button>";
    }).join("");
  }


  /* ========================================================================
     Buscador y filtros
     ======================================================================== */
  var estado = { q: "", filtro: "" };

  function hayBusqueda() {
    return estado.q.length > 0 || estado.filtro !== "";
  }

  function coincide(p) {
    if (estado.filtro && (p.etiquetas || []).indexOf(estado.filtro) === -1) return false;
    if (!estado.q) return true;

    /* Todas las palabras tienen que aparecer: "cafe frio" no trae cualquier café. */
    return estado.q.split(/\s+/).every(function (palabra) {
      return p._buscar.indexOf(palabra) !== -1;
    });
  }

  function aplicarBusqueda() {
    var resultados = $("[data-results]");
    var lista = $("[data-results-list]");
    var vacio = $("[data-empty]");
    var cuenta = $("[data-results-count]");
    var carta = $("[data-menu]");
    var favoritos = $("[data-picks]");
    var barra = $(".catbar");
    var limpiar = $("[data-search-clear]");

    if (limpiar) limpiar.hidden = estado.q.length === 0;

    /* Modo carta completa */
    if (!hayBusqueda()) {
      if (resultados) resultados.hidden = true;
      if (carta) carta.hidden = false;
      if (favoritos) favoritos.hidden = false;
      if (barra) barra.hidden = false;
      return;
    }

    /* Modo resultados */
    var encontrados = CARTA.filter(coincide);

    if (carta) carta.hidden = true;
    if (favoritos) favoritos.hidden = true;
    if (barra) barra.hidden = true;
    if (resultados) resultados.hidden = false;

    if (lista) {
      lista.innerHTML = encontrados.map(plantillaItem).join("");
      lista.hidden = encontrados.length === 0;
    }
    if (vacio) vacio.hidden = encontrados.length > 0;

    if (cuenta) {
      cuenta.textContent = encontrados.length === 0
        ? "Sin resultados"
        : encontrados.length === 1
          ? "1 producto"
          : encontrados.length + " productos";
    }
  }

  function limpiarBusqueda() {
    var input = $("[data-search]");
    estado.q = "";
    estado.filtro = "";
    if (input) input.value = "";
    $$("[data-filtro]").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    aplicarBusqueda();
  }

  function iniciarBuscador() {
    var input = $("[data-search]");
    var limpiar = $("[data-search-clear]");

    if (input) {
      input.addEventListener("input", function () {
        estado.q = norm(input.value).trim();
        aplicarBusqueda();
      });
      /* Enter cierra el teclado en el móvil en vez de recargar nada. */
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); input.blur(); }
      });
    }

    if (limpiar) {
      limpiar.addEventListener("click", function () {
        limpiarBusqueda();
        if (input) input.focus();
      });
    }

    var caja = $("[data-filters]");
    if (caja) {
      caja.addEventListener("click", function (e) {
        var boton = e.target.closest("[data-filtro]");
        if (!boton) return;

        var tag = boton.getAttribute("data-filtro");
        var yaActivo = estado.filtro === tag;
        estado.filtro = yaActivo ? "" : tag;

        $$("[data-filtro]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === boton && !yaActivo ? "true" : "false");
        });
        aplicarBusqueda();
      });
    }

    var reset = $("[data-reset]");
    if (reset) reset.addEventListener("click", limpiarBusqueda);
  }


  /* ========================================================================
     Barra de categorías: navegación y categoría activa según el scroll
     ======================================================================== */
  var bloqueoSpy = 0;

  function altoPegajoso() {
    var topbar = $(".topbar");
    var barra = $(".catbar");
    return (topbar ? topbar.offsetHeight : 0) + (barra ? barra.offsetHeight : 0);
  }

  function centrarChip(chip) {
    var riel = $("[data-catbar]");
    if (!riel || !chip) return;
    var destino = chip.offsetLeft - (riel.clientWidth - chip.offsetWidth) / 2;
    var max = riel.scrollWidth - riel.clientWidth;
    riel.scrollTo({ left: Math.max(0, Math.min(destino, max)), behavior: "smooth" });
  }

  function marcarActiva(id) {
    $$("[data-cat]").forEach(function (chip) {
      var activo = chip.getAttribute("data-cat") === id;
      /* Sólo re-centramos cuando la categoría cambia de verdad, para no pelear
         con el dedo del usuario mientras desliza la barra. */
      if (activo && chip.getAttribute("aria-current") !== "true") centrarChip(chip);
      if (activo) chip.setAttribute("aria-current", "true");
      else chip.removeAttribute("aria-current");
    });
  }

  function iniciarCategorias() {
    var riel = $("[data-catbar]");
    if (!riel) return;

    riel.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-cat]");
      if (!chip) return;
      e.preventDefault();

      var seccion = document.getElementById("cat-" + chip.getAttribute("data-cat"));
      if (!seccion) return;

      /* Mientras dura el desplazamiento no dejamos que el "spy" pise la
         categoría elegida al pasar por las intermedias. */
      bloqueoSpy = Date.now() + 900;
      marcarActiva(chip.getAttribute("data-cat"));

      var y = seccion.getBoundingClientRect().top + window.scrollY - altoPegajoso() - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    });
  }

  function iniciarSpy() {
    var pendiente = false;

    function revisar() {
      pendiente = false;
      if (Date.now() < bloqueoSpy || hayBusqueda()) return;

      var secciones = $$(".course");
      if (!secciones.length) return;

      var linea = altoPegajoso() + 24;
      var activa = secciones[0];

      secciones.forEach(function (s) {
        if (s.getBoundingClientRect().top <= linea) activa = s;
      });

      /* Al final de la página siempre gana la última categoría: si no, la
         última sección corta nunca llega a cruzar la línea. */
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        activa = secciones[secciones.length - 1];
      }

      marcarActiva(activa.id.replace(/^cat-/, ""));
    }

    window.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(revisar);
    }, { passive: true });

    revisar();
  }


  /* ========================================================================
     Hoja deslizable genérica (bottom sheet)
     ------------------------------------------------------------------------
     La ficha de producto y el resumen del pedido son dos <dialog class="sheet">
     con la misma animación y el mismo gesto de arrastre hacia abajo: esta
     función arma ese comportamiento una sola vez y cada una la usa.
     ======================================================================== */
  function crearHoja(dialogEl) {
    if (!dialogEl || typeof dialogEl.showModal !== "function") return null;

    var ultimoFoco = null;

    function abrir() {
      ultimoFoco = document.activeElement;
      dialogEl.showModal();
      /* Un frame de margen para que la transición de entrada se vea. */
      requestAnimationFrame(function () { dialogEl.classList.add("is-open"); });
    }

    function cerrar() {
      dialogEl.classList.remove("is-open");
      var tarjeta = $(".sheet-card", dialogEl);
      var listo = false;

      function fin() {
        if (listo) return;
        listo = true;
        dialogEl.close();
        if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
      }

      if (tarjeta) tarjeta.addEventListener("transitionend", fin, { once: true });
      setTimeout(fin, 420);                 // red de seguridad
    }

    /* Tocar fuera de la tarjeta cierra. */
    dialogEl.addEventListener("click", function (e) {
      if (e.target === dialogEl) cerrar();
    });

    /* Escape: lo maneja el navegador, pero queremos la animación de salida. */
    dialogEl.addEventListener("cancel", function (e) {
      e.preventDefault();
      cerrar();
    });

    iniciarArrastre(dialogEl, cerrar);

    return { abrir: abrir, cerrar: cerrar };
  }

  /* Arrastrar la hoja hacia abajo para cerrarla.
     Dos detalles que importan:
     · El seguimiento va en window, no en el asa: apenas el dedo baja unos
       píxeles ya salió de esa franja y dejaríamos de recibir eventos.
     · No usamos setPointerCapture, porque redirigiría los eventos al asa y un
       toque en algún botón de la cabecera (cerrar) nunca llegaría al suyo. */
  var UMBRAL_ARRASTRE = 6;      // px de movimiento para tomarlo como gesto
  var UMBRAL_CIERRE = 90;       // px arrastrados para que la hoja se cierre

  function iniciarArrastre(ficha, cerrar) {
    var asa = $(".sheet-grab", ficha);
    var tarjeta = $(".sheet-card", ficha);
    if (!asa || !tarjeta) return;

    var inicio = 0, delta = 0, activo = false, gesto = false, puntero = null;

    asa.addEventListener("pointerdown", function (e) {
      if (window.matchMedia("(min-width: 720px)").matches) return;  // en escritorio es tarjeta
      if (e.target.closest("button")) return;                       // los botones de la cabecera hacen lo suyo
      activo = true;
      gesto = false;
      puntero = e.pointerId;
      inicio = e.clientY;
      delta = 0;
    });

    window.addEventListener("pointermove", function (e) {
      if (!activo || e.pointerId !== puntero) return;
      delta = Math.max(0, e.clientY - inicio);

      if (!gesto) {
        if (delta < UMBRAL_ARRASTRE) return;
        gesto = true;
        ficha.classList.add("is-dragging");
      }
      tarjeta.style.transform = "translateY(" + delta + "px)";
    }, { passive: true });

    function soltar(e) {
      if (!activo || e.pointerId !== puntero) return;
      activo = false;
      puntero = null;
      ficha.classList.remove("is-dragging");
      tarjeta.style.transform = "";

      var cerrarla = gesto && delta > UMBRAL_CIERRE;
      gesto = false;
      if (cerrarla) cerrar();
    }

    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  }


  /* ========================================================================
     Ficha de producto
     ======================================================================== */
  function iniciarFicha() {
    var ficha = $("[data-sheet]");
    var hoja = crearHoja(ficha);
    if (!hoja) return;

    function abrir(id) {
      var p = productoPorId[id];
      if (!p) return;

      var img = $("[data-sheet-img]", ficha);
      var figura = $("[data-sheet-figure]", ficha);
      if (img) {
        if (p.imagen) {
          img.src = p.imagen;
          img.alt = p.nombre;
          if (figura) figura.hidden = false;
        } else if (figura) {
          figura.hidden = true;
        }
      }

      $("[data-sheet-cat]", ficha).textContent = nombreCategoria(p.categoria);
      $("[data-sheet-name]", ficha).textContent = p.nombre;
      $("[data-sheet-desc]", ficha).textContent = p.descripcion || "";
      $("[data-sheet-price]", ficha).textContent = precioTexto(p.precio);

      var nota = $("[data-sheet-note]", ficha);
      if (nota) {
        nota.textContent = p.nota || "";
        nota.hidden = !p.nota;
      }

      var tags = $("[data-sheet-tags]", ficha);
      if (tags) {
        var dieta = etiquetasDieta(p);
        tags.innerHTML = dieta.map(function (t) {
          return '<li class="tag tag-diet">' + esc(ETIQUETAS[t].nombre) + "</li>";
        }).join("");
        tags.hidden = dieta.length === 0;
      }

      var pedidoBox = $("[data-sheet-order]", ficha);
      var stepperBox = $("[data-sheet-stepper]", ficha);
      if (pedidoBox && stepperBox) {
        if (PEDIDOS_ACTIVOS) {
          stepperBox.dataset.id = id;
          stepperBox.innerHTML = plantillaStepper(id);
          pedidoBox.hidden = false;
        } else {
          pedidoBox.hidden = true;
        }
      }

      hoja.abrir();
    }

    document.addEventListener("click", function (e) {
      var disparador = e.target.closest("[data-abrir]");
      if (disparador) { abrir(disparador.getAttribute("data-abrir")); return; }
      if (e.target.closest("[data-sheet-close]")) hoja.cerrar();
    });
  }


  /* ========================================================================
     Detalles: volver arriba, imágenes rotas, apariciones
     ======================================================================== */
  function iniciarVolverArriba() {
    var boton = $("[data-to-top]");
    if (!boton) return;

    boton.hidden = false;
    boton.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    var pendiente = false;
    function revisar() {
      pendiente = false;
      boton.classList.toggle("is-visible", window.scrollY > 620);
    }

    window.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(revisar);
    }, { passive: true });

    revisar();
  }

  /* Si una foto todavía no existe, mostramos el placeholder en lugar del
     ícono de imagen rota. */
  function iniciarFallbackImagenes() {
    document.addEventListener("error", function (e) {
      var img = e.target;
      if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-fallback")) return;
      img.removeAttribute("data-fallback");
      img.src = IMG_FALLBACK;
    }, true);
  }

  var observador = null;

  function revelar(elementos) {
    if (!observador || !elementos || !elementos.length) return;
    elementos.forEach(function (el) {
      if (el.dataset.revelado) return;
      el.dataset.revelado = "1";
      el.classList.add("pre-reveal");

      /* El retraso se calcula dentro de la propia lista, así cada categoría
         cae en cascada por su cuenta en vez de heredar el índice global. */
      var pos = el.parentNode
        ? Array.prototype.indexOf.call(el.parentNode.children, el)
        : 0;
      el.style.transitionDelay = Math.min(pos, 6) * 45 + "ms";

      observador.observe(el);
    });
  }

  function iniciarApariciones() {
    if (!("IntersectionObserver" in window)) return;

    observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("revealed");
        observador.unobserve(entrada.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });

    revelar($$(".section-head").concat($$(".pick"), $$("[data-menu] .item")));

    /* Red de seguridad: a los 6 s se muestra todo lo que siga oculto. */
    setTimeout(function () {
      $$(".pre-reveal:not(.revealed)").forEach(function (el) {
        el.classList.add("revealed");
      });
    }, 6000);
  }


  /* ========================================================================
     Arranque
     ======================================================================== */
  function arrancar() {
    safe(montarAvisoDemo, "montarAvisoDemo");
    safe(montarEnlaces, "montarEnlaces");
    safe(montarPie, "montarPie");
    safe(montarPortada, "montarPortada");

    safe(montarCategorias, "montarCategorias");
    safe(montarFiltros, "montarFiltros");
    safe(montarFavoritos, "montarFavoritos");
    safe(montarCarta, "montarCarta");

    safe(iniciarBuscador, "iniciarBuscador");
    safe(iniciarCategorias, "iniciarCategorias");
    safe(iniciarSpy, "iniciarSpy");
    safe(iniciarFicha, "iniciarFicha");
    safe(iniciarPedido, "iniciarPedido");
    safe(iniciarVolverArriba, "iniciarVolverArriba");
    safe(iniciarFallbackImagenes, "iniciarFallbackImagenes");
    safe(iniciarApariciones, "iniciarApariciones");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})();
