/* ==========================================================================
   MUTAR · Carta digital
   Vanilla JS, sin dependencias. Patrón IIFE: funciona incluso abriendo el
   index.html con doble clic (file://), sin servidor.
   ========================================================================== */
(function () {
  "use strict";

  /* ========================================================================
     Datos y configuración
     ------------------------------------------------------------------------
     LOCAL, businessConfig, MODO_DEMO → src/config/business.js
     CATEGORIAS, ETIQUETAS, CARTA     → src/data/menu.js
     Los dos se cargan antes que este archivo (ver index.html) y definen
     variables globales a propósito, así que están disponibles acá abajo tal
     cual siempre estuvieron. Para actualizar la carta o los datos del local
     no hace falta tocar este archivo.
     ======================================================================== */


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
  var PEDIDOS_ACTIVOS = !!LOCAL.whatsapp && businessConfig.enableWhatsAppOrdering;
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
    var verMas = businessConfig.enableProductModal
      ? '<button class="item-open" type="button" data-abrir="' + esc(p.id) + '" ' +
                'aria-label="Ver más sobre ' + esc(p.nombre) + '">' +
          '<span class="item-more">Ver más' +
            '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>' +
          "</span>" +
        "</button>"
      : "";
    return '<li class="item item-with-thumb"><div class="item-row">' +
      '<div class="item-main">' +
        texto +
        precio +
        verMas +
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
    if (!businessConfig.enableSearch) {
      var finder = $(".finder");
      if (finder) finder.hidden = true;
      var accesoBusqueda = $("[data-search-open]");
      if (accesoBusqueda) accesoBusqueda.hidden = true;
      return;
    }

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

    /* Acceso desde el header: lleva hasta el buscador (que ya está siempre
       visible arriba de la carta) y le da foco, en vez de duplicar la
       interfaz de búsqueda en dos lugares distintos. */
    var accesoHeader = $("[data-search-open]");
    if (accesoHeader && input) {
      accesoHeader.addEventListener("click", function () {
        var y = input.getBoundingClientRect().top + window.scrollY - altoPegajoso() - 16;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        input.focus({ preventScroll: true });
      });
    }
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
    if (!businessConfig.enableProductModal) return;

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
     Intro — portada de apertura, una sola vez por pestaña
     ------------------------------------------------------------------------
     Sin JavaScript (o mientras arranca) la intro es una sección más, arriba
     de todo: "Explorar la carta" es un link común a #inicio y funciona
     igual, sólo que sin la animación. La clase "js-intro" que ya puso el
     script del <head> es lo que la convierte en pantalla completa; acá sólo
     resolvemos la salida prolija hacia el menú y guardamos que ya se vio.
     ======================================================================== */
  var CLAVE_INTRO = "mutarIntroVista";

  function iniciarIntro() {
    var intro = $("[data-intro]");
    var boton = intro && $("[data-intro-cta]", intro);
    if (!intro || !boton) return;

    boton.addEventListener("click", function (e) {
      e.preventDefault();
      try { sessionStorage.setItem(CLAVE_INTRO, "1"); } catch (err) {}

      intro.classList.add("is-leaving");

      var listo = false;
      function fin() {
        if (listo) return;
        listo = true;
        intro.hidden = true;
      }
      intro.addEventListener("transitionend", fin, { once: true });
      setTimeout(fin, 650);            // red de seguridad
    });
  }


  /* ========================================================================
     Categorías: degradado de "hay más para el costado"
     ------------------------------------------------------------------------
     Sólo se ve del lado donde realmente falta deslizar. Si todas las
     categorías entran en pantalla, no se dibuja ningún degradado.
     ======================================================================== */
  function iniciarDesvanecidoCategorias() {
    var riel = $("[data-catbar]");
    if (!riel) return;

    var pendiente = false;
    function revisar() {
      pendiente = false;
      var max = riel.scrollWidth - riel.clientWidth;
      riel.classList.toggle("can-scroll-left", riel.scrollLeft > 4);
      riel.classList.toggle("can-scroll-right", riel.scrollLeft < max - 4);
    }

    riel.addEventListener("scroll", function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(revisar);
    }, { passive: true });
    window.addEventListener("resize", revisar);

    revisar();
  }


  /* ========================================================================
     Arranque
     ======================================================================== */
  function arrancar() {
    safe(iniciarIntro, "iniciarIntro");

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
    safe(iniciarDesvanecidoCategorias, "iniciarDesvanecidoCategorias");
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
