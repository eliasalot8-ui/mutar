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
  logo/         isotipo y logotipo
  images/       portada y fotos de productos
  icons/        favicon
```

Peso total: unos 84 KB sin comprimir (~20 KB con gzip). Sin librerías externas.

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

También en `script.js`, en el objeto `LOCAL`:

```js
direccion: "",                         // ← completar
horarios: "",                          // ← completar
instagram: "mutarcoffeeandgastro",
whatsapp: "",                          // sólo si es un número público
```

Los campos vacíos **se ocultan solos**: la dirección y los horarios no
aparecen en el pie hasta que se completen, y el botón de WhatsApp queda
escondido. No hay nada inventado en la página.

### Mostrar "Abierto ahora"

Si se carga `horarioSemanal`, la portada muestra un punto de color con el
estado en vivo. `0` es domingo y `6` es sábado:

```js
horarioSemanal: {
  2: [["08:00", "13:00"], ["17:00", "21:00"]],   // martes
  3: [["08:00", "13:00"], ["17:00", "21:00"]],
  // ...
}
```

Sin este dato, la portada simplemente muestra "Café y cocina · San Guillermo,
Santa Fe".

---

## 3. Reemplazar los recursos provisorios

Ver `assets/README.md` para el detalle. En resumen:

| Archivo | Qué es hoy |
|---|---|
| `assets/logo/mutar-mark.svg` | Isotipo **provisorio** |
| `assets/logo/mutar-wordmark.svg` | Logotipo **provisorio** |
| `assets/images/hero-local.svg` | Portada **provisoria** |
| `assets/images/placeholder-*.svg` | Fotos de producto **provisorias** |

El isotipo del encabezado está incrustado en `index.html` (para que cargue
instantáneamente): al reemplazar el logo real hay que actualizar también ese
`<svg>` dentro de `<span class="brand-mark">`.

### La paleta

Está en `styles.css`, primeras líneas, en seis variables:

```css
--c-crema:   #F6F1E9;   /* fondo */
--c-papel:   #FFFCF7;   /* tarjetas */
--c-tinta:   #241E19;   /* texto */
--c-tostado: #A9502F;   /* acento */
--c-oliva:   #5C6B4B;   /* etiquetas */
--c-arena:   #E7DECE;   /* separadores */
```

Es una paleta **provisoria**, elegida como familia cálida de cafetería a la
espera de los colores oficiales de MUTAR. Cambiando esos seis valores cambia
toda la página. Si se cambia `--c-crema`, conviene actualizar también el
`theme-color` en `index.html` (es el color de la barra del navegador en el
celular).

Al cambiar colores, verificar que el texto siga teniendo contraste suficiente
(mínimo 4.5:1). Los valores actuales están todos por encima.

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
- **Modo claro únicamente.** Se puede agregar modo oscuro redefiniendo las seis
  variables de marca dentro de `@media (prefers-color-scheme: dark)`.
