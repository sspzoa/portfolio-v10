import type { APIEvent } from "@solidjs/start/server";
import { loadMenu } from "~/lib/server/menu";

export async function GET(event: APIEvent) {
  const menu = await loadMenu();
  if (!menu.cafeterias.length) event.locals.stale = true;
  return Response.json(menu);
}
