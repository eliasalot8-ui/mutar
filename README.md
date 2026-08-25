# MUTAR · Carta digital

Menú digital pensado para abrirse con un QR desde la mesa. HTML, CSS y
JavaScript puros: no hay build, ni npm, ni dependencias. Se sube por FTP a
Hostinger (o a cualquier hosting estático) arrastrando la carpeta y listo.

```
index.html      estructura
styles.css      diseño (la paleta está toda arriba de todo)
script.js       la carta + la lógica
.htaccess       cabeceras de caché para Hostinger/Apache
assets/
  logo/         el logo de MUTAR
  images/       portada y fotos de productos
  icons/        favicon y ícono para la pantalla de inicio
```

Sin librerías externas. La primera carga son unos **99 KB** sin comprimir
(~30 KB con gzip). El logo en tamaño original queda en `assets/logo/` como
archivo fuente: la página no lo descarga, usa la versión chica.

---

## 1. Editar la carta

Todo lo que cambia con el tiempo está al principio de `script.js`, en el bloque
marcado como **BLOQUE EDITABLE**. No hace falta tocar el HTML ni el CSS.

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
| `destacado` | `true` → aparece en Favoritos, muestra foto y abre la ficha |
| `imagen` | Ruta de la foto. Sólo hace falta si es destacado |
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

También en `script.js`, en el objeto `LOCAL`. Están cargados con los datos
reales publicados por MUTAR:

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

---

## 3. Marca y recursos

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

## 4. Publicar

1. Poner `MODO_DEMO = false` en `script.js` cuando la carta sea la real
   (apaga el aviso de "carta de ejemplo").
2. Subir por FTP el contenido de la carpeta a `public_html/`.
3. **Subir el `.htaccess`** — sin él, Hostinger sirve la versión vieja del CSS
   y el JS hasta 30 días después de actualizar.
4. Subir cambios de `styles.css` o `script.js` implica cambiar el `?v=` en
   `index.html`. Hoy dice `?v=20260825`: poné la fecha del día
   (`?v=20260901`, etc.). Eso obliga al navegador a bajar la versión nueva.

Para probar en la computadora antes de subir, alcanza con abrir `index.html`
con doble clic: el sitio no usa módulos ni `fetch`, así que funciona
directamente desde el disco.

---

## 5. Decisiones que conviene conocer

- **Sin librerías.** El sitio se abre desde un QR, muchas veces con datos
  móviles: cada kilobyte cuenta. No hay GSAP, ni jQuery, ni frameworks.
- **La carta la dibuja el JavaScript**, para poder editarla desde un único
  lugar. A cambio, si el JavaScript no corre, se ve un aviso pidiendo
  activarlo; el encabezado, la portada y el pie con los datos del local siguen
  visibles igual.
- **Sólo los destacados llevan foto.** Una lista donde todo es una tarjeta con
  imagen se lee peor y pesa más. Los productos comunes son filas limpias:
  nombre, descripción y precio.
- **Las animaciones no se apagan con `prefers-reduced-motion`**, salvo el
  zoom de la portada y el scroll suave. Windows activa esa preferencia por
  defecto en muchos equipos y apagarlo todo dejaría la carta inerte.
- **Modo claro únicamente.** Se puede agregar modo oscuro redefiniendo las
  variables de marca dentro de `@media (prefers-color-scheme: dark)`.
- **El estado "abierto/cerrado" usa la hora del celular** de quien mira la
  carta. Como el público es local, coincide con la hora de San Guillermo.
