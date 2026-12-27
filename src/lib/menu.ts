export interface MenuGroup {
  label: string | null;
  items: string[];
}

export interface MenuMeal {
  title: string;
  kcal: number | null;
  groups: MenuGroup[];
}

export interface MenuResponse {
  cafeterias: CafeteriaMenu[];
  extendedFonts: boolean;
}

export interface CafeteriaMenu {
  id: string;
  name: string;
  date: string;
  meals: MenuMeal[];
}
