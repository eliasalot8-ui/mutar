# Recursos

Todo lo que hay en esta carpeta es **provisorio**. No pudimos obtener el logo,
los colores ni las fotos originales de MUTAR desde fuentes públicas, así que
está armado para que reemplazarlos sea sólo copiar archivos encima.

---

## `logo/`

| Archivo | Reemplazar por |
|---|---|
| `mutar-mark.svg` | El isotipo (la marca sola, sin texto). SVG cuadrado, `viewBox="0 0 64 64"`, de un solo color si se puede. |
| `mutar-wordmark.svg` | El logotipo (la palabra MUTAR). SVG horizontal, con el texto **convertido a trazados** para que no dependa de una tipografía instalada. |

**Importante:** el isotipo del encabezado está incrustado directamente en
`index.html` para que aparezca sin esperar ninguna descarga. Al cambiar el logo
hay que reemplazar también ese `<svg>`, dentro de:

```html
<span class="brand-mark" aria-hidden="true"> … </span>
```

Y el favicon, en `icons/favicon.svg`.

Si el logo viene en PNG o JPG, sirve igual: guardalo como `mutar-mark.png` y
cambiá la extensión donde se lo referencia. Un SVG se ve nítido en cualquier
pantalla, así que es preferible.

---

## `images/`

| Archivo | Qué es | Reemplazar por |
|---|---|---|
| `hero-local.svg` | Portada | Una foto apaisada del local o de la barra. Ideal 1600×960 px. |
| `placeholder-cafe.svg` | Foto de producto | Foto del producto destacado. Ideal 800×600 px. |
| `placeholder-frio.svg` | ídem | ídem |
| `placeholder-brunch.svg` | ídem | ídem |
| `placeholder-dulce.svg` | ídem | ídem |
| `placeholder-salado.svg` | ídem | ídem |
| `placeholder-compartir.svg` | ídem | ídem |

### Cómo cambiar una foto

1. Guardá la foto real en esta carpeta, por ejemplo `flat-white.webp`.
2. En `script.js`, apuntá el producto al archivo nuevo:

```js
imagen: "assets/images/flat-white.webp",
```

Si una ruta no existe, la página muestra un placeholder en vez de un ícono de
imagen rota: nunca se rompe visualmente.

### Formato y peso

- **WebP** es lo ideal: pesa la mitad que un JPG con la misma calidad y anda en
  todos los navegadores actuales. JPG también funciona perfectamente.
- Apuntar a **menos de 150 KB por foto**. La carta se abre con datos móviles.
- La portada se recorta a lo ancho (`object-fit: cover`): dejá aire arriba y
  abajo, porque el texto va sobre la parte inferior.
- Las fotos de producto se recortan en 4:3 en el carrusel y en 3:2 en la ficha.
  Un encuadre centrado funciona en los dos casos.

---

## `icons/`

`favicon.svg` es el ícono de la pestaña del navegador. Al tener el isotipo real,
reemplazarlo manteniendo el mismo nombre. Conviene que sea simple: se ve a
16×16 píxeles.

---

## Qué falta confirmar de la marca

- Logo original (isotipo y logotipo).
- Colores oficiales — la paleta actual es una interpretación cálida de
  cafetería, no la identidad verificada de MUTAR.
- Tipografía de marca. Hoy se usan Fraunces (títulos) e Inter (texto), ambas de
  Google Fonts.
- Fotos del local y de los productos.
- Dirección exacta, horarios y, si corresponde, WhatsApp público.
