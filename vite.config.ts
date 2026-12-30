import react from "@vitejs/plugin-react";
import { loadEnv, type Connect, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { responder } from "./servidor/api";

/** Atiende /api en desarrollo, como lo hace la función de Netlify al publicar. */
function apiLocal(token: string | undefined): Plugin {
  const atender: Connect.NextHandleFunction = async (pedido, respuesta) => {
    const { status, headers, body } = await responder({ method: pedido.method ?? "GET", url: `http://localhost${pedido.originalUrl}` }, token);
    respuesta.writeHead(status, Object.fromEntries(headers));
    respuesta.end(body && (await new Response(body).text()));
  };
  return {
    name: "api-local",
    configureServer: ({ middlewares }) => void middlewares.use("/api", atender),
    configurePreviewServer: ({ middlewares }) => void middlewares.use("/api", atender),
  };
}

export default defineConfig(({ mode }) => ({
  // El token no empieza con VITE_, así que nunca llega al código del navegador.
  plugins: [react(), apiLocal(loadEnv(mode, ".", "TMDB_").TMDB_TOKEN)],
  server: { port: 3000 },
  test: {
    environment: "jsdom",
    // Crea jsdom una vez por proceso en lugar de una por archivo.
    pool: "vmThreads",
    setupFiles: "./src/setupTests.ts",
    restoreMocks: true,
    unstubGlobals: true,
  },
}));
