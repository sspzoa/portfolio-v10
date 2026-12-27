import "server-only";
import { z } from "zod";
import { todayInSeoul } from "~/lib/dates";
import type { CafeteriaMenu, MenuResponse } from "~/lib/menu";
import { needsExtendedFonts } from "~/lib/server/fonts";

const endpoint = "https://api.xn--rh3b.net";
const cafeterias = [
  { id: "kdmhs", name: "디미고" },
  { id: "dgu", name: "동국대" },
  { id: "horang", name: "호랑에듀" },
];
const lookahead = 3;
const freshFor = 30 * 60_000;
const retryAfter = 10 * 60_000;

const menuSchema = z.object({
  data: z.object({
    meals: z.array(
      z.object({
        title: z.string(),
        kcal: z.number().nullable(),
        groups: z.array(z.object({ label: z.string().nullable(), items: z.array(z.string()) })),
      }),
    ),
  }),
});

let cached: { menu: MenuResponse; expires: number } | undefined;
let pending: Promise<MenuResponse> | undefined;

function shiftDate(date: string, days: number): string {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

async function fetchDay(id: string, date: string) {
  const response = await fetch(`${endpoint}/${id}/${date}`, { signal: AbortSignal.timeout(5_000) });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`Menu request failed with status ${response.status}`);
  const menu = menuSchema.parse(await response.json());
  return menu.data.meals
    .map((meal) => ({ ...meal, groups: meal.groups.filter((group) => group.items.length) }))
    .filter((meal) => meal.groups.length);
}

async function fetchNearestMenu(cafeteria: (typeof cafeterias)[number], today: string): Promise<CafeteriaMenu[]> {
  try {
    for (let days = 0; days < lookahead; days++) {
      const date = shiftDate(today, days);
      const meals = await fetchDay(cafeteria.id, date);
      if (meals.length) return [{ ...cafeteria, date, meals }];
    }
  } catch {
    console.warn("Cafeteria menu unavailable", { cafeteria: cafeteria.id });
  }
  return [];
}

async function refresh(): Promise<MenuResponse> {
  const today = todayInSeoul();
  const menus = (await Promise.all(cafeterias.map((cafeteria) => fetchNearestMenu(cafeteria, today)))).flat();
  const menu = { cafeterias: menus, extendedFonts: needsExtendedFonts("", JSON.stringify(menus)) };
  cached = { menu, expires: Date.now() + (menus.length ? freshFor : retryAfter) };
  return menu;
}

export function loadMenu(): Promise<MenuResponse> {
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.menu);
  pending ??= refresh().finally(() => {
    pending = undefined;
  });
  return pending;
}
