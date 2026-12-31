import { responder } from "../../servidor/api";

declare const process: { env: Record<string, string | undefined> };

export default (pedido: Request, contexto: { geo?: { country?: { code?: string } } }) => responder(pedido, process.env.TMDB_TOKEN, contexto.geo?.country?.code);

export const config = { path: "/api/*" };
