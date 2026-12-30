import { responder } from "../../servidor/api";

declare const process: { env: Record<string, string | undefined> };

export default (pedido: Request) => responder(pedido, process.env.TMDB_TOKEN);

export const config = { path: "/api/*" };
