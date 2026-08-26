# Recursos

El **logo y los colores son los reales**, tomados del material que pasó MUTAR.
Lo único provisorio son las **fotos**: están armadas para que reemplazarlas sea
copiar archivos encima.

---

## `logo/` — real

| Archivo | Qué es |
|---|---|
| `mutar-logo.png` | El logo original (526×352), con el fondo hecho transparente para que se apoye sobre cualquier color. |
| `mutar-logo-88.png` | La misma imagen a 88 px de alto. Es la que cargan el encabezado y el pie: pesa 20 KB en vez de 150 KB. |

Vino de una captura, así que es un PNG. **Si consiguen el archivo vectorial**
(`.svg`, `.ai`, `.eps` o `.pdf` del diseñador), conviene reemplazarlo: se ve
nítido en cualquier pantalla y pesa mucho menos.

Al cambiar el logo hay que regenerar también los íconos de `icons/`, que salen
del mismo archivo.

---

## `icons/` — real

| Archivo | Dónde se usa |
|---|---|
| `favicon-32.png` | Ícono de la pestaña del navegador. |
| `apple-touch-icon.png` | Cuando alguien guarda la carta en la pantalla de inicio del iPhone. |
| `icon-192.png` | Android y la vista previa al compartir el enlace. |

Los tres son el logo centrado sobre el crema de la marca, igual que la foto de
perfil de Instagram.

---

## `images/` — provisorio

| Archivo | Qué es | Reemplazar por |
|---|---|---|
| `hero-local.svg` | Portada | Una foto apaisada del local o de la barra. Ideal 1600×960 px. |
| `placeholder-cafe.svg` | Foto de producto (Flat white) | Foto del producto correspondiente. Ideal 800×600 px. |
| `placeholder-latte.svg` | Foto de producto (Latte) | ídem |
| `placeholder-frio.svg` | Foto de producto (Cold brew) | ídem |
| `placeholder-brunch.svg` | Foto de producto (Desayuno MUTAR) | ídem |
| `placeholder-tostadas.svg` | Foto de producto (Tostadas de campo) | ídem |
| `placeholder-dulce.svg` | Foto de producto (Cheesecake) | ídem |
| `placeholder-medialuna.svg` | Foto de producto (Medialuna) | ídem |
| `placeholder-salado.svg` | Foto de producto (Avocado toast) | ídem |
| `placeholder-compartir.svg` | Foto de producto (Tabla MUTAR) | ídem |

Cualquier producto de `CARTA` con el campo `imagen` cargado se muestra con
miniatura y abre su ficha al tocarlo — no hace falta que sea `destacado`
(eso sólo decide si además aparece en el carrusel de Favoritos). Así se puede
ir sumando fotos producto por producto sin que Favoritos se llene de más.

### Cómo cambiar una foto

1. Guardá la foto real en esta carpeta, por ejemplo `flat-white.webp`.
2. En `src/data/menu.js`, apuntá el producto al archivo nuevo:

```js
imagen: "assets/images/flat-white.webp",
```

Si una ruta no existe, la página muestra un placeholder en vez de un ícono de
imagen rota: nunca se rompe visualmente.

### Formato y peso

- **WebP** es lo ideal: pesa la mitad que un JPG con la misma calidad y anda en
  todos los navegadores actuales. JPG también funciona perfectamente.
- Apuntar a **menos de 150 KB por foto**. La carta se abre con datos móviles.
- La portada se recorta a lo ancho (`object-fit: cover`) y el texto va sobre la
  parte inferior: elegí una foto con la zona de abajo tranquila (una mesa, una
  pared), y si es clara, subile el velo oscuro en `.hero-veil` dentro de
  `styles.css` para que el texto blanco siga leyéndose.
- Las fotos de producto se recortan en 4:3 en el carrusel y en 3:2 en la ficha.
  Un encuadre centrado funciona en los dos casos.

---

## Qué falta de la marca

- **Fotos** del local y de los productos.
- El **logo vectorial**, si existe.
- Las **tipografías** originales. Hoy usamos Playfair Display y Poppins, que
  acompañan el estilo de las placas de Instagram, pero no son necesariamente
  las de la marca.
- Un **WhatsApp público**, si quieren que aparezca el botón en el pie.
