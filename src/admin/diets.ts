import { ui } from "@/i18n/ui";
import type { Diet } from "@/lib/types";

export const diets = Object.keys(ui.diets) as Diet[];
export const dietNames = Object.fromEntries(diets.map((diet) => [diet, ui.diets[diet].en])) as Record<Diet, string>;
