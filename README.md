# Nick Series

Aplicación web para buscar series, filtrarlas y guardar las favoritas. Los datos vienen de la [API de TVMaze](https://www.tvmaze.com/api).

## Funciones

- Series conocidas para explorar apenas se entra.
- «Sorprendeme»: elige una serie al azar.
- Búsqueda en vivo por nombre.
- Filtros combinables por género, estado, año de estreno y año de finalización.
- Orden por nombre o rating.
- Ficha con el resumen y los datos de cada serie.
- Modo noche, según el sistema o a elección.
- Lista de favoritas guardada en el navegador.

## Tecnologías

React 18, TypeScript, Vite, Vitest y Testing Library.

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
  components/         Componentes de la interfaz
  componentsStyles/   Estilos por componente
  hooks/              Búsqueda con espera y cancelación
  utils/              Filtros y orden
  types.ts            Tipos compartidos
```
