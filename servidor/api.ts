import { crearCliente, ErrorServidor } from "./tmdb";

const UNA_HORA = 60 * 60;
const UN_DIA = 24 * UNA_HORA;

const responderJson = (datos: unknown, status = 200) =>
  new Response(JSON.stringify(datos), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": status === 200 ? `public, max-age=${UNA_HORA}` : "no-store",
      // La copia de Netlify sirve a todos los visitantes, así casi nunca hay que esperar a TMDB.
      ...(status === 200 && { "Netlify-CDN-Cache-Control": `public, durable, s-maxage=${UN_DIA}, stale-while-revalidate=${7 * UN_DIA}` }),
    },
  });

/**
 * API de la app. Solo expone lo que la app necesita, y guarda el token de TMDB del lado del servidor.
 * El país es el de la conexión, según Netlify. En desarrollo no está.
 * La usan la función de Netlify y el servidor de desarrollo.
 */
export async function responder({ method, url }: { method: string; url: string }, token: string | undefined, pais?: string): Promise<Response> {
  try {
    if (method !== "GET") throw new ErrorServidor(405, "Método no permitido");
    const { pathname, searchParams } = new URL(url);
    // Cambia según quién pregunta, así que no se guarda ninguna copia.
    if (pathname === "/api/pais") return Response.json({ pais: pais ?? null }, { headers: { "Cache-Control": "no-store" } });

    if (!token) throw new ErrorServidor(500, "Falta configurar TMDB_TOKEN");

    const tmdb = crearCliente(token);

    if (pathname === "/api/destacadas") return responderJson(await tmdb.destacadas());

    if (pathname === "/api/buscar") {
      const texto = searchParams.get("q")?.trim().slice(0, 100);
      if (!texto) throw new ErrorServidor(400, "Falta el texto a buscar");
      return responderJson(await tmdb.buscar(texto));
    }

    const [, recurso, id] = /^\/api\/(series|tvmaze)\/(\d{1,9})$/.exec(pathname) ?? [];
    if (recurso === "series") return responderJson(await tmdb.traerDetalle(Number(id)));
    if (recurso === "tvmaze") return responderJson(await tmdb.convertir(Number(id)));

    throw new ErrorServidor(404, "No existe");
  } catch (error) {
    if (error instanceof ErrorServidor) {
      if (error.codigo >= 500) console.error(error.message);
      return responderJson({ error: error.message }, error.codigo);
    }
    console.error(error);
    return responderJson({ error: "Error inesperado" }, 500);
  }
}
