Nova es el sistema de diseño del ecosistema Nova (NovaOS, NovaHub, NovaNotes, NovaFiles, NovaTasks…) y de las webs que salgan de él. Limpio y preciso como una herramienta, con una firma reconocible: un naranja que arde, etiquetas en mono y un pequeño cuadrado que marca dónde está lo importante.

## Principios

1. **Preciso antes que decorado.** Líneas de 1px, rejilla de 4px, nada que no informe. La personalidad sale de pocos gestos repetidos, no de adornos.
2. **Un solo fuego.** `nova` es escaso: un botón primario por vista, el estado activo, el foco. Si todo es naranja, nada lo es.
3. **El sistema está vivo.** Los estados (en línea, sincronizado, caído) se muestran siempre con punto + palabra, en mono. La interfaz habla como un panel de control honesto.
4. **Local y propio.** Sin estética de SaaS genérico: nada de degradados azul-violeta, ilustraciones 3D ni tarjetas con emojis.

## Voz y contenido

- Tutea. Frases cortas, en presente: «Vault sincronizado», «Ollama no responde».
- Mayúscula solo en la inicial (sentence case) en títulos, botones y pestañas. Las etiquetas `eyebrow` van en MAYÚSCULAS mono.
- Botones: verbo primero («Abrir NovaHub», «Guardar cambios»). Nunca «Click aquí», «Enviar» a secas ni signos de exclamación.
- Errores: qué pasó + cómo arreglarlo, en una frase. «El puerto debe estar entre 1 y 65535.»
- Cifras, rutas, comandos y versiones siempre en mono (`code`, `data`): `nova sync`, `v0.3.1`, `42 ms`.
- Sin emojis en la interfaz. Los iconos de estado son glifos mono: `[✓]` `[!]` `[✕]` `[i]`.
- Los nombres de módulo se escriben pegados y con mayúscula interna: NovaHub, NovaNotes. En el wordmark y en el sufijo de producto van en minúscula: `nova hub`.

## Color

- Fondo de página `surface`; tarjetas, inputs y menús `surface-raised`; código y pistas `surface-sunken`.
- Texto: `ink` (principal), `ink-muted` (secundario), `ink-subtle` (placeholder y metadatos). Los tres cumplen 4.5:1 sobre `surface` y `surface-raised` en ambos temas.
- Marca: relleno `nova` con texto `on-nova` (blanco en claro, casi negro en oscuro: nunca blanco fijo). Texto y enlaces de marca en `nova-ink`. Fondos tenues en `nova-soft`.
- `signal` (verde lima) significa «vivo / en línea». No lo uses como color decorativo ni como «éxito»: para eso está `success`.
- Estados: `success`, `warning`, `danger`, `info`, cada uno con su `*-soft` para fondos. Siempre acompañados de palabra o glifo.
- Bordes: `line` para separar; `line-strong` para el contorno de controles (≥3:1).
- Dos temas, `light` y `dark`, con los mismos nombres de token. Diseña en ambos; el oscuro es ciudadano de primera (NovaOS lo usará por defecto).

## Tipografía

- **Bricolage Grotesque** (`display`) para títulos: grotesca con carácter, ligeramente apretada (`letter-spacing` negativo). Estilos `display-xl`, `display-l`, `h1`–`h3`.
- **Instrument Sans** (`sans`) para todo el texto de lectura y de UI: `body-l`, `body`, `body-s`, `ui`.
- **JetBrains Mono** (`mono`) para la firma técnica: `eyebrow`, `code`, `data`.
- Las tres vienen de Google Fonts (`bundle.css` las importa). Pesos: display 600–700, sans 400/550, mono 400–500.
- Patrón de cabecera Nova: `eyebrow` (mono, mayúsculas, con el cuadrado `nova` de 6px delante) → título `display` → entradilla `body-l` en `ink-muted`.
- Ancho de lectura máximo 68 caracteres.

## Espaciado, forma y profundidad

- Rejilla de 4px: `space-1` (4) … `space-9` (96). Padding de tarjeta `space-5`, entre secciones `space-8`, aire del hero `space-9`, margen lateral de página `space-7` en escritorio y `space-4` en móvil.
- Radios pequeños y precisos: `radius-sm` (6) botones e inputs, `radius-md` (10) tarjetas y alerts, `radius-lg` (16) paneles y modales, `radius-xs` (4) badges, `radius-full` solo para switch y puntos de estado.
- Profundidad por borde primero, sombra después: `shadow-sm` en controles, `shadow-md` en hover y menús, `shadow-lg` en modales. Nada de sombras de color.
- Movimiento corto y funcional: `duration-fast` (120ms) para hover y color, `duration-base` (200ms) para switch y pestañas, `duration-slow` (320ms) para paneles. Respeta `prefers-reduced-motion`.

## Estados e interacción

- Foco de teclado: `outline: 2px solid var(--focus)` con `outline-offset: 2px` en todo lo interactivo. `focus` es `nova` y cumple ≥3:1 sobre todas las superficies.
- Hover: los neutros pasan a `surface-sunken`; el primario a `nova-ink`.
- Desactivado: opacidad 45% y `cursor: not-allowed`; nunca escondas por qué está desactivado.

## Marca e iconografía

- Todavía no hay logo. El wordmark provisional es «nova» en `display` 700 seguido de un cuadrado `nova` de 7px (ver `Navbar`). El sufijo de módulo va en mono `ink-muted`: `nova hub`.
- El cuadrado `nova` (6–7px, radio 1px) es el motivo de la marca: delante de cada `eyebrow`, tras el wordmark, como indicador activo. No lo sustituyas por círculos ni estrellas.
- Iconos: usa [Lucide](https://lucide.dev) a 1.75px de trazo, 16/20/24px, en `currentColor`. Pendiente de confirmar como set oficial.

## Componentes

`components/bundle.js` expone `window.Nova` (React 18): `Button`, `Input`, `Badge`, `Card`, `Switch`, `Tabs`, `Alert`, `Navbar`. Las clases CSS llevan el prefijo `nv-` y viven en `components/bundle.css`; puedes usarlas en HTML plano sin React (`<button class="nv-btn nv-btn-primary">`).

Para una web nueva: carga `tokens.css` y `bundle.css`, pon `data-theme="light"` o `"dark"` en `<html>`, y construye con el patrón eyebrow → display → body-l, tarjetas `Card` y un único `Button` primario por vista.
