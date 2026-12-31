# Nick Series

Aplicación web para descubrir series y llevar la cuenta de lo que estás viendo. Los datos y las imágenes vienen de [TMDB](https://www.themoviedb.org), con títulos, resúmenes y episodios en español.

**[Ver la app](https://nick-series-ui.netlify.app)**: con «Probar demo» se entra sin registrarse.

![Página de inicio con buscador, series destacadas y filtros](docs/capturas/inicio.webp)

## Qué se puede hacer

- **Descubrir:** series conocidas para explorar apenas se entra, o «Sorprendeme», que elige una al azar.
- **Buscar y filtrar:** búsqueda en vivo, filtros por género, estado y años, y orden por nombre o rating.
- **Conocer cada serie:** ficha rápida y página propia con tráiler, episodios y elenco.
- **Saber dónde verla:** plataformas disponibles según el país desde el que se entra, o el que se elija.
- **Seguir series:** pendientes, viendo y vistas, con el progreso por episodio y el próximo que toca ver. Al marcar un episodio se marcan los anteriores, y también se puede marcar una temporada o la serie completa.
- **Enterarse de los estrenos:** próximos episodios de las series que estás viendo.
- **Modo noche:** según el sistema o a elección.
- **Probar la demo:** entra con series de ejemplo ya cargadas, sin registrarse.

| Mis series | Página de una serie |
|---|---|
| ![Mis series, con próximos episodios y filtro por estado](docs/capturas/mis-series.webp) | ![Página de una serie en modo noche](docs/capturas/serie-noche.webp) |

<p align="center">
  <img src="docs/capturas/celular.webp" width="260" alt="Página de inicio en un celular" />
  &nbsp;&nbsp;
  <img src="docs/capturas/celular-noche.webp" width="260" alt="Progreso por episodio en un celular, en modo noche" />
</p>

## Cómo está hecho

React 18, React Router, TypeScript, Vite, Vitest y Testing Library. Los estilos son CSS propio, sin librerías de componentes. Se publica en Netlify.

- **API propia:** una función de Netlify consulta a TMDB, así el token nunca llega al navegador. También completa las traducciones que faltan y devuelve solo lo que la app usa.
- **Datos del seguimiento:** se guardan en el navegador. Solo `src/almacen` sabe dónde, así que se puede pasar a un servidor sin tocar la interfaz.
- **Ingreso:** es de muestra. Separa la demo de las series propias, pero no protege datos: por eso no pide contraseña.
- **País:** lo informa Netlify a partir de la conexión, sin pedir la ubicación. La app no lo guarda, salvo que se elija uno a mano.
- **Direcciones para compartir:** cada serie y cada búsqueda tienen la suya, y se puede ir atrás y adelante.
- **Rapidez:** la búsqueda espera a que se termine de escribir, y Netlify guarda las respuestas para no repetir pedidos a TMDB.
- **Accesibilidad:** ventanas nativas con `<dialog>`, controles con etiqueta y colores con contraste medido en los dos modos.
- **Tests:** cubren los recorridos principales y corren en GitHub en cada PR.

## Cómo correrlo

Necesitás Node.js 24 (también sirve la 22.13 o posterior de esa línea).

También un [token de lectura de TMDB](https://www.themoviedb.org/settings/api), que es gratis. Va en un archivo `.env.local`, que no se sube al repositorio:

```
TMDB_TOKEN=tu_token
```

```bash
npm install
npm run dev
```

La app queda en http://localhost:3000.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta el entorno de desarrollo |
| `npm test` | Corre los tests |
| `npm run typecheck` | Revisa los tipos |
| `npm run build` | Revisa los tipos y genera `dist/` |
| `npm run preview` | Sirve el build localmente |

Para publicar en Netlify, el mismo `TMDB_TOKEN` se carga como variable de entorno del sitio.

## Estructura

```
netlify/functions/    Función que atiende /api
servidor/             API propia sobre TMDB
src/
  api/                Llamadas a la API propia
  almacen/            Guardado de la sesión y el seguimiento
  components/         Componentes de la interfaz
  componentsStyles/   Estilos por componente
  contexto/           Sesión y seguimiento compartidos
  hooks/              Búsqueda, pedidos a la API y tema
  pages/              Páginas de la app
  utils/              Filtros, fechas, progreso y demo
  types.ts            Tipos compartidos
```

---

Proyecto personal sin fines comerciales. No tiene relación con Nickelodeon.

Este producto usa la API de TMDB, pero no está avalado ni certificado por TMDB. Los datos de plataformas son de [JustWatch](https://www.justwatch.com).
