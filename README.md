# La Sala

[![CI](https://github.com/pablo-redondo/la-sala/actions/workflows/ci.yml/badge.svg)](https://github.com/pablo-redondo/la-sala/actions/workflows/ci.yml)

Buscador de cine y series que te dice dónde ver cada título en España. La idea del
diseño es una sala de cine a oscuras: el color de cada página sale del póster de la
película que estás mirando.

**Demo:** [la-sala.pablo-redondo.dev](https://la-sala.pablo-redondo.dev)

![Portada con la película de la semana a toda pantalla](docs/capturas/portada.webp)

El póster que pulsas se abre y se convierte en la pantalla de su ficha:

![Un póster de una fila crece hasta ocupar la cabecera de la ficha](docs/capturas/transicion.webp)

| Descubrir | Ficha |
|---|---|
| ![Filtros por género, año, nota y plataforma](docs/capturas/descubrir.webp) | ![Ficha de una película, con las plataformas junto a los botones](docs/capturas/ficha.webp) |

![La portada, una ficha, los filtros y el ranking en un móvil](docs/capturas/movil.webp)

<sub>Capturas hechas con un catálogo de prueba: las plataformas, los votos y las cifras son de ejemplo.</sub>

## Qué hace

- Fichas de películas, series, temporadas, sagas y personas, con reparto y tráiler.
- En qué plataformas está cada título en España, a la vista nada más abrir la ficha, y si
  es por suscripción, alquiler o compra. Si no hay datos de España, enseña los de Estados Unidos y lo avisa.
- Descubrir por género, año, nota mínima y plataforma. Cada filtro puesto se quita con un toque.
- Cartelera, próximos estrenos y las mejor valoradas.
- Mi lista, guardada en el navegador. No hay cuentas ni base de datos.

## Con qué está hecho

- **Next.js 16** (App Router) y **React 19**, con **TypeScript**
- **CSS propio**, con la paleta en `oklch`, *view transitions* y animaciones ligadas al scroll. De Tailwind CSS v4 solo uso el reinicio de estilos
- **API de TMDB**. Las fichas antiguas, las que van por código de IMDb, siguen usando OMDb
- **Cloudflare Workers** con OpenNext

## Lo que más me costó

### Que cupiera en el plan gratuito de Cloudflare

Ese plan da 10 ms de CPU por petición, y pintar una página gasta bastante más. La
solución está en [`worker/`](./worker): un Worker propio envuelve al de OpenNext y guarda
la página ya hecha. Las fichas se guardan un día y las portadas y listas, una hora.

El problema de guardar páginas es guardar una rota. Si TMDB falla mientras se pinta, la
página sale con huecos, y nadie quiere servir eso durante un día. Por eso cada llamada
que falla marca la petición, y una página marcada no se guarda.

### Títulos que llenan el ancho sin JavaScript

Cada título se reparte en líneas y cada línea se estira o se comprime hasta llenar el
hueco, como en un cartel. Archivo es una fuente variable con eje de anchura, así que se
puede hacer sin deformar las letras. El cálculo se hace en el servidor con las medidas
reales de cada letra ([`src/lib/lockup.ts`](./src/lib/lockup.ts)), así que la página llega
ya compuesta y nada salta al cargar.

### Un color distinto por película

Toda la paleta sale de dos números, tono e intensidad, en `oklch`. Un componente lee el
color dominante del póster y cambia esos dos valores. El resto de colores se recalcula
solo.

### Que el póster se abra y sea la siguiente página

El navegador sabe convertir un elemento en otro si los dos llevan el mismo nombre. El
problema es que una película puede salir en tres filas a la vez, y con nombres repetidos
la animación se cancela entera. Por eso el nombre se pone al pulsar, solo en ese póster
([`PageTransition.tsx`](./src/components/PageTransition.tsx)). No hay ninguna librería de
animación, y en un navegador que no lo soporte la página simplemente cambia.

## Diseño

- **Una sola luz.** Ningún color está escrito a mano: todos salen del póster. Las salas de
  género y las plataformas son la excepción, porque cada una tiene su propia luz.
- **La pantalla curva** del logotipo se repite en las salas, en las filas de pósters y en el
  borde del pie.
- **La imagen llega hasta arriba.** La cabecera es transparente sobre la película y se
  vuelve sólida al bajar.
- **Cada pantalla, a su medida.** En móvil y tableta el menú va abajo, junto al pulgar. Con
  el móvil en horizontal se encoge para no tapar la película.
- **Para todo el mundo.** Se maneja entera con el teclado, hay un enlace para saltar al
  contenido, y quien pide menos movimiento en su sistema no ve ninguna animación. Las filas
  también se paran desde el pie.

Para esta revisión seguí las guías de
[Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance), del equipo de
Chrome.

## Cómo lo hice

Dirigiendo a una IA, Claude, que por eso figura como coautor en los commits.

- **Lo que decidí yo.** Que lo importante fuera dónde ver cada título en España, y no solo su
  nota. Que la clave de TMDB no llegara al navegador, que los filtros fueran en la URL para
  poder compartirlos y que todo cupiera en el plan gratuito de Cloudflare.
- **Lo que hizo la IA.** Proponer soluciones y escribir la mayor parte del código.
- **Cómo lo comprobé.** Reviso cada cambio: si no entiendo por qué está una línea, no se sube.
  En cada push, GitHub Actions pasa lint, build y los tests de la caché, los títulos, los
  filtros y los identificadores.

## En local

Hacen falta Node 22.18 o superior, pnpm y una clave gratuita de
[TMDB](https://www.themoviedb.org/settings/api).

```bash
pnpm install
cp .env.example .env.local   # y pon tu TMDB_API_KEY
pnpm dev                     # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm test` | Tests de la caché, los títulos, los filtros y la validación de identificadores |
| `pnpm build` | Build de producción |

## Estructura

```
src/app/          rutas
src/components/   piezas de la interfaz
src/services/     llamadas a TMDB y OMDb, con tipos
src/lib/          títulos, filtros, listas del navegador y formatos
worker/           qué páginas se guardan y cuánto tiempo
tests/            tests con el ejecutor de Node
```

Cada push a `master` se publica en Cloudflare.

Los datos y las imágenes son de [TMDB](https://www.themoviedb.org), y la disponibilidad
en plataformas, de JustWatch. Este proyecto usa la API de TMDB, pero TMDB no lo avala ni
lo certifica.
