# Nick Series

Aplicación web para descubrir series y llevar la cuenta de lo que estás viendo. Los datos vienen de la [API de TVMaze](https://www.tvmaze.com/api).

![Página de inicio con buscador, series destacadas y filtros](docs/capturas/inicio.webp)

## Qué se puede hacer

- **Descubrir:** series conocidas para explorar apenas se entra, o «Sorprendeme», que elige una al azar.
- **Buscar y filtrar:** búsqueda en vivo, filtros por género, estado y años, y orden por nombre o rating.
- **Conocer cada serie:** ficha rápida y página propia con episodios y elenco.
- **Seguir series:** pendientes, viendo y vistas, con el progreso por episodio y el próximo que toca ver.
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

React 18, React Router, TypeScript, Vite, Vitest y Testing Library. Los estilos son CSS propio, sin librerías de componentes.

- **Datos del seguimiento:** se guardan en el navegador. Solo `src/almacen` sabe dónde, así que se puede pasar a un servidor sin tocar la interfaz.
- **Ingreso:** es de muestra. Separa la demo de las series propias, pero no protege datos: por eso no pide contraseña.
- **Direcciones para compartir:** cada serie y cada búsqueda tienen la suya, y se puede ir atrás y adelante.
- **Límite de la API:** TVMaze restringe la cantidad de pedidos, así que la búsqueda espera a que se termine de escribir, los episodios se reutilizan y los pedidos rechazados se reintentan.
- **Contenido externo:** los resúmenes llegan como HTML y se limpian con DOMPurify antes de mostrarse.
- **Accesibilidad:** ventanas nativas con `<dialog>`, controles con etiqueta y colores con contraste medido en los dos modos.
- **Tests:** cubren los recorridos principales y corren en GitHub en cada PR.

## Cómo correrlo

Necesitás Node.js 24 (también sirve la 22.13 o posterior de esa línea).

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

## Estructura

```
src/
  api/                Llamadas a TVMaze
  almacen/            Guardado de la sesión y el seguimiento
  components/         Componentes de la interfaz
  componentsStyles/   Estilos por componente
  contexto/           Sesión y seguimiento compartidos
  hooks/              Búsqueda, pedidos a la API y tema
  pages/              Páginas de la app
  utils/              Filtros, fechas, progreso y demo
  types.ts            Tipos compartidos
```
