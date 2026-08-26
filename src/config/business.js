/* ==========================================================================
   MUTAR · Configuración del negocio
   --------------------------------------------------------------------------
   Datos reales de MUTAR y llaves para prender/apagar funciones sin tocar el
   resto del código. Se carga antes que nada (sin defer, en el <head>) para
   poder decidir muy temprano si hay que mostrar la intro o no.

   No es un módulo ES a propósito: define variables globales, igual que
   src/data/menu.js, así el sitio sigue abriendo con doble clic sobre
   index.html (file://) sin servidor ni paso de build.
   ========================================================================== */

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
     el sistema de pedido (junto con businessConfig.enableWhatsAppOrdering):
     con "" no se ve ningún botón "+" en la carta. Apenas se carga un
     número, aparecen solos en cada producto. */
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

/* Prender/apagar funciones sin tocar el resto del código. Pensado para que,
   el día de mañana, un panel administrativo pueda escribir este objeto en
   vez de que alguien edite el archivo a mano. */
var businessConfig = {
  /* En la primera visita de la pestaña se ve la intro completa. Con esto en
     true, recargar la página o volver a entrar durante la misma sesión del
     navegador salta directo al menú (usa sessionStorage, nunca cookies).
     Con false, la intro se ve siempre, en cada carga. */
  skipIntroOnRevisit: true,

  /* Buscador y filtros rápidos arriba de la carta. */
  enableSearch: true,

  /* Ficha de producto (bottom sheet) al tocar una foto. */
  enableProductModal: true,

  /* Sistema de "agregar al pedido" y botón de "Pedir por WhatsApp". También
     exige que LOCAL.whatsapp tenga un número cargado: las dos condiciones
     tienen que cumplirse para que algo de esto se vea. */
  enableWhatsAppOrdering: true
};
