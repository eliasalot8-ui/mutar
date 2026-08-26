# MUTAR · Carta digital

Menú digital pensado para abrirse con un QR desde la mesa. HTML, CSS y
JavaScript puros: no hay build, ni npm, ni dependencias. Se sube por FTP a
Hostinger (o a cualquier hosting estático) arrastrando la carpeta y listo.

```
index.html      estructura (incluye la intro)
styles.css      diseño (la paleta está toda arriba de todo)
script.js       toda la lógica: carta, buscador, intro, pedido, etc.
.htaccess       cabeceras de caché para Hostinger/Apache
src/
  config/
    business.js   datos del local + businessConfig (LOCAL, ver §2)
  data/
    menu.js       categorías, etiquetas y productos (CARTA, ver §1)
assets/
  logo/         el logo de MUTAR
  images/       portada y fotos de productos
  icons/        favicon y ícono para la pantalla de inicio
```

Sin librerías externas ni build. `business.js` y `menu.js` son scripts
comunes (no módulos ES) a propósito: así el sitio sigue abriendo con doble
clic sobre `index.html` (`file://`), sin servidor.

---

## 1. Editar la carta

Todo lo que cambia con el tiempo está en `src/data/menu.js`. No hace falta
tocar el HTML, el CSS ni el resto del JavaScript.

### Cambiar un precio

Buscá el producto y cambiá el número. Sin puntos ni símbolo `$`:

```js
{ id: "flat-white", nombre: "Flat white", categoria: "cafe",
  descripcion: "Doble espresso y leche texturada.", precio: 3600, ... }
```

### Agregar un producto

Copiá una línea existente y cambiá los datos. Lo único obligatorio es
`id` (único), `nombre`, `categoria` y `precio`.

```js
{ id: "cortado-doble", nombre: "Cortado doble", categoria: "cafe",
  descripcion: "Dos espressos con leche.", precio: 3400,
  etiquetas: ["concafe", "caliente"] },
```

| Campo | Para qué sirve |
|---|---|
| `id` | Identificador único, en minúsculas y sin espacios |
| `nombre` | Cómo se lee en la carta |
| `categoria` | El `id` de una categoría de `CATEGORIAS` |
| `descripcion` | Una línea corta. Se puede omitir |
| `precio` | Entero en pesos. `0` muestra "Consultar" |
| `etiquetas` | Claves de `ETIQUETAS`. Alimentan los filtros y el buscador |
| `destacado` | `true` → aparece además en "Favoritos" |
| `imagen` | Ruta de la foto. Cualquier producto con `imagen` se ve con foto y abre su ficha al tocarlo, sea o no `destacado` |
| `nota` | Texto extra que se ve al abrir la ficha |

### Sacar un producto de la carta

Borrá su bloque completo, desde `{` hasta `},`.

### Cambiar o reordenar categorías

Editá `CATEGORIAS`. El orden del array es el orden de la carta **y** el de la
barra de categorías. Una categoría sin productos no se muestra.

### Filtros

Los filtros se arman solos a partir de las `etiquetas` que realmente use la
carta: si ningún producto es `sintacc`, el filtro "Sin TACC" no aparece.

---

## 2. Datos del local

En `src/config/business.js`, en el objeto `LOCAL`. Están cargados con los
datos reales publicados por MUTAR:

```js
direccion: "Bv. Oreste Botturi esq. Independencia",
ciudad:    "San Guillermo, Santa Fe",
horarios:  "Miércoles a domingo · 8 a 11 y 16 a 20 h",
instagram: "mutarcoffeeandgastro",
whatsapp:  "",                         // sólo si es un número público
```

Cualquier campo vacío **se oculta solo**: hoy el botón de WhatsApp no aparece
porque no tenemos un número público. No hay nada inventado en la página.

### Pedido por WhatsApp

Apenas se carga `whatsapp`, en cada producto aparece un botón "+" para
agregarlo al pedido (en la fila si es un producto simple, dentro de la ficha
si tiene foto). Un botón flotante muestra cuántas unidades hay elegidas y
abre un resumen con el total y un botón que arma el mensaje solo:

```
Hola MUTAR, quisiera pedir:
2 Cappuccino
1 Tostado
1 Cheesecake
```

y lo manda a `wa.me/<numero>` con el texto ya cargado. El pedido elegido
queda guardado en el celular de quien mira la carta (`localStorage`), así que
si cierra la página sin mandar el pedido lo encuentra igual la próxima vez.

Mientras `whatsapp` esté vacío, ninguno de estos controles se dibuja: no hay
manera de armar un pedido que no vaya a ningún lado.

### "Abierto ahora"

La portada muestra un punto de color con el estado en vivo, calculado con
`horarioSemanal` y la hora del celular de quien mira la carta:

- **Abierto** → "Abierto ahora · hasta las 20"
- **Cerrado pero abre más tarde** → "Cerrado · abrimos a las 16"
- **Día cerrado** → "Cerrado ahora"

```js
horarioSemanal: {
  0: [["08:00", "11:00"], ["16:00", "20:00"]],   // domingo
  1: [],                                          // lunes — cerrado
  2: [],                                          // martes — cerrado
  3: [["08:00", "11:00"], ["16:00", "20:00"]],   // miércoles
  // ...
}
```

⚠️ El horario cargado es el de **agosto**. Si cambia por temporada, hay que
actualizar `horarioSemanal` **y** el texto de `horarios`, que es el que se ve
en el pie.

### Prender y apagar funciones (`businessConfig`)

También en `src/config/business.js`, al lado de `LOCAL`:

```js
var businessConfig = {
  skipIntroOnRevisit:   true,   // recargar en la misma pestaña salta la intro
  enableSearch:         true,   // buscador y filtros
  enableProductModal:   true,   // ficha de producto al tocar una foto
  enableWhatsAppOrdering: true  // botones "+" y pedido por WhatsApp
};
```

Cada llave apaga su función sin tocar el resto del código: por ejemplo, poner
`enableSearch: false` esconde el buscador entero, ícono del header incluido.
`enableWhatsAppOrdering` necesita además que `LOCAL.whatsapp` tenga un
número: las dos condiciones tienen que cumplirse.

---

## 3. La intro

Se ve una sola vez por pestaña del navegador: logo, "MUTAR", "Coffee &
Gastro", una frase y por último el botón "Explorar la carta" — en ese orden,
con una entrada suave de alrededor de 2,2 segundos en total.

Si `businessConfig.skipIntroOnRevisit` está en `true` (por defecto), recargar
la página o volver a entrar durante la misma sesión del navegador salta
directo al menú. Se guarda con `sessionStorage` (nunca cookies) y se borra
solo al cerrar la pestaña. Con `false`, la intro se ve siempre.

Sin JavaScript, "Explorar la carta" es un link común que baja hasta el menú:
la intro nunca deja a nadie encerrado sin poder ver la carta.

---

## 4. Marca y recursos

### Logo

`assets/logo/mutar-logo.png` es el logo real, recortado del original con el
fondo hecho transparente, así que se apoya sobre cualquier color.
`mutar-logo-88.png` es la versión chica que usan el encabezado y el pie. Los
íconos de `assets/icons/` salen del mismo archivo.

Si consiguen el logo **vectorial** (`.svg` o `.ai`), conviene reemplazarlo: se
vería perfectamente nítido en cualquier pantalla y pesaría menos.

### La paleta

Está en `styles.css`, primeras líneas:

```css
--c-crema:       #F9F6F1;   /* fondo — tomado del material de la marca */
--c-papel:       #FFFDF8;   /* tarjetas */
--c-tinta:       #22301F;   /* texto */
--c-verde:       #3F7544;   /* acento — el verde de marca, más claro */
--c-verde-hondo: #2C5931;   /* el verde exacto del logo */
--c-marron:      #6B4A28;   /* de las ilustraciones de la marca */
--c-arena:       #E5E4D8;   /* separadores */
```

El crema, el verde y el marrón se midieron directamente sobre el logo y la
placa de horarios. El acento es una versión más clara del verde de marca, que
es lo que se pidió: es el verde más claro que **todavía cumple contraste AA**
(5.07:1 como texto y 5.29:1 como fondo de chip). Aclararlo más deja el texto
por debajo del mínimo legible.

Si se cambia `--c-crema`, conviene actualizar también el `theme-color` en
`index.html` (es el color de la barra del navegador en el celular).

### Tipografías

Playfair Display para títulos y Poppins para el texto, ambas de Google Fonts.
Acompañan la serif de alto contraste y la sans geométrica que usa MUTAR en sus
placas. No son las tipografías originales de la marca: si nos pasan cuáles son,
se cambian en las dos variables `--f-titulo` y `--f-texto`.

### Fotos

Lo único que sigue siendo provisorio. Ver `assets/README.md`: la portada y las
seis fotos de producto son placeholders SVG, y reemplazarlos es copiar archivos
y cambiar una ruta.

---

## 5. Publicar

1. Poner `MODO_DEMO = false` en `src/config/business.js` cuando la carta sea
   la real (apaga el aviso de "carta de ejemplo").
2. Subir por FTP el contenido de la carpeta a `public_html/` (incluida `src/`).
3. **Subir el `.htaccess`** — sin él, Hostinger sirve la versión vieja del CSS
   y el JS hasta 30 días después de actualizar.
4. Subir cambios de `styles.css`, `script.js`, `business.js` o `menu.js`
   implica cambiar el `?v=` de ESE archivo en `index.html`. Hoy dice
   `?v=20260826`: poné la fecha del día (`?v=20260901`, etc.) en el/los que
   hayan cambiado. Eso obliga al navegador a bajar la versión nueva.

Para probar en la computadora antes de subir, alcanza con abrir `index.html`
con doble clic: el sitio no usa módulos ni `fetch`, así que funciona
directamente desde el disco.

---

## 6. Decisiones que conviene conocer

- **Sin librerías.** El sitio se abre desde un QR, muchas veces con datos
  móviles: cada kilobyte cuenta. No hay GSAP, ni jQuery, ni frameworks.
- **`business.js` y `menu.js` no son módulos ES.** Un `<script type="module">`
  no funciona abriendo la página con doble clic (`file://` lo bloquea por
  CORS). Por eso son scripts comunes que definen variables globales, igual
  que siempre: se cargan antes que `script.js` y éste las usa tal cual.
- **La carta la dibuja el JavaScript**, para poder editarla desde un único
  lugar. A cambio, si el JavaScript no corre, se ve un aviso pidiendo
  activarlo; el encabezado, la portada, la intro y el pie con los datos del
  local siguen visibles igual.
- **Cualquier producto con `imagen` lleva foto**, sea o no `destacado`. Los
  productos sin foto quedan como filas limpias: nombre, descripción y precio,
  para que la carta se pueda barrer de un vistazo sin volverse interminable.
- **Las animaciones no se apagan con `prefers-reduced-motion`**, salvo el
  zoom de la portada, el scroll suave y la entrada escalonada de la intro
  (esa sí se apaga: con la preferencia activada, la intro aparece de una).
  Windows activa esa preferencia por defecto en muchos equipos y apagar todo
  lo demás dejaría la carta inerte.
- **Modo claro únicamente.** Se puede agregar modo oscuro redefiniendo las
  variables de marca dentro de `@media (prefers-color-scheme: dark)`.
- **El estado "abierto/cerrado" usa la hora del celular** de quien mira la
  carta. Como el público es local, coincide con la hora de San Guillermo.
