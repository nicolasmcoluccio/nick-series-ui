# Nick Series

Aplicación web para buscar series, filtrarlas y guardar las favoritas. Los datos vienen de la [API de TVMaze](https://www.tvmaze.com/api).

## Funciones

- Series conocidas para explorar apenas se entra.
- «Sorprendeme»: elige una serie al azar.
- Búsqueda en vivo por nombre.
- Filtros combinables por género, estado, año de estreno y año de finalización.
- Orden por nombre o rating.
- Ficha rápida de cada serie y página propia con episodios y elenco.
- Modo noche, según el sistema o a elección.
- «Mis series»: pendientes, viendo y vistas, guardadas en el navegador.
- Progreso por episodio, con el próximo que toca ver.
- Próximos episodios de las series que estás viendo.

## Tecnologías

React 18, React Router, TypeScript, Vite, Vitest y Testing Library.

## Cómo correrlo

Necesitás una versión de Node.js compatible con Vite 8.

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
  almacen/            Guardado del seguimiento
  components/         Componentes de la interfaz
  componentsStyles/   Estilos por componente
  contexto/           Estado compartido del seguimiento
  hooks/              Búsqueda, pedidos a la API y tema
  pages/              Páginas de la app
  utils/              Filtros, fechas y azar
  types.ts            Tipos compartidos
```
