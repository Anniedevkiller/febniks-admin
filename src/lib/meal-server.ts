import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Meal, MealSize } from "@/lib/types";
import { slugify } from "@/lib/validations";

/**
 * Sort meal_sizes in ascending sort_order.
 */
export function sortMealSizes<T extends { meal_sizes?: MealSize[] | null }>(meal: T): T {
  if (Array.isArray(meal.meal_sizes)) {
    return {
      ...meal,
      meal_sizes: [...meal.meal_sizes].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      ),
    };
  }
  return meal;
}

/**
 * Generate a collision-free slug for a meal based on a raw name or slug.
 */
export async function ensureUniqueMealSlug(
  adminSupabase: SupabaseClient,
  rawInput: string,
  excludeMealId?: string
): Promise<string> {
  const baseSlug = slugify(rawInput) || `meal-${Date.now()}`;

  let query = adminSupabase
    .from("meals")
    .select("id, slug")
    .like("slug", `${baseSlug}%`);

  if (excludeMealId) {
    query = query.neq("id", excludeMealId);
  }

  const { data } = await query;
  const existingSlugs = new Set((data ?? []).map((row: { slug: string }) => row.slug));

  if (!existingSlugs.has(baseSlug)) {
    return baseSlug;
  }

  let suffix = 2;
  while (existingSlugs.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
}

/**
 * Fetch a single meal joined with its category and ordered sizes.
 */
export async function fetchMealWithRelations(
  adminSupabase: SupabaseClient,
  mealId: string
): Promise<Meal | null> {
  const { data, error } = await adminSupabase
    .from("meals")
    .select("*, categories(*), meal_sizes(*)")
    .eq("id", mealId)
    .single();

  if (error || !data) return null;
  return sortMealSizes(data as Meal);
}
