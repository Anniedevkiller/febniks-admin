import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth-guard";
import { mealSchema } from "@/lib/validations";
import {
  ensureUniqueMealSlug,
  fetchMealWithRelations,
  sortMealSizes,
} from "@/lib/meal-server";
import type { Meal } from "@/lib/types";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const adminSupabase = auth.db;
    const { data, error } = await adminSupabase
      .from("meals")
      .select("*, categories(*), meal_sizes(*)")
      .order("name", { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const meals = (data ?? []).map((m) => sortMealSizes(m as Meal));
    return NextResponse.json({ meals });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to load meals";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json();
    const parsed = mealSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid meal data" },
        { status: 400 }
      );
    }

    const adminSupabase = auth.db;
    const { sizes = [], slug: rawSlug, price, ...rest } = parsed.data;

    // Verify category exists
    const { data: catExists } = await adminSupabase
      .from("categories")
      .select("id")
      .eq("id", rest.category_id)
      .maybeSingle();

    if (!catExists) {
      return NextResponse.json(
        { error: "Selected category was not found." },
        { status: 400 }
      );
    }

    const uniqueSlug = await ensureUniqueMealSlug(
      adminSupabase,
      rawSlug || rest.name
    );

    const effectivePrice =
      sizes.length > 0 && (!price || price <= 0)
        ? Math.min(...sizes.map((s) => s.price))
        : price;

    const mealPayload = {
      ...rest,
      slug: uniqueSlug,
      price: effectivePrice,
      image_url: rest.image_url || null,
      description: rest.description || null,
    };

    const { data: insertedMeal, error: insertError } = await adminSupabase
      .from("meals")
      .insert(mealPayload)
      .select("id")
      .single();

    if (insertError || !insertedMeal) {
      return NextResponse.json(
        { error: insertError?.message || "Failed to create meal" },
        { status: 400 }
      );
    }

    if (sizes.length > 0) {
      const sizeRows = sizes.map((s, idx) => ({
        meal_id: insertedMeal.id,
        name: s.name,
        price: s.price,
        is_available: s.is_available,
        sort_order: s.sort_order ?? idx,
      }));

      const { error: sizesError } = await adminSupabase
        .from("meal_sizes")
        .insert(sizeRows);

      if (sizesError) {
        // Roll back meal creation if inserting sizes fails
        await adminSupabase.from("meals").delete().eq("id", insertedMeal.id);
        return NextResponse.json({ error: sizesError.message }, { status: 400 });
      }
    }

    const fullMeal = await fetchMealWithRelations(adminSupabase, insertedMeal.id);
    return NextResponse.json({ meal: fullMeal }, { status: 201 });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to save meal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
