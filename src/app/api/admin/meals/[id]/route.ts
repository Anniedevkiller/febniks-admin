import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guard";
import { mealUpdateSchema } from "@/lib/validations";
import { ensureUniqueMealSlug, fetchMealWithRelations } from "@/lib/meal-server";
import type { MealSize } from "@/lib/types";

const idSchema = z.string().uuid("Invalid meal ID");

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid meal ID" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = mealUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid meal update" },
        { status: 400 }
      );
    }

    const adminSupabase = auth.db;
    const { data: existing, error: fetchError } = await adminSupabase
      .from("meals")
      .select("*, meal_sizes(*)")
      .eq("id", id)
      .single();

    if (fetchError || !existing) {
      return NextResponse.json({ error: "Meal not found" }, { status: 404 });
    }

    const { sizes, slug: incomingSlug, ...rest } = parsed.data;
    const updatePayload: Record<string, unknown> = { ...rest };

    if ("image_url" in updatePayload && updatePayload.image_url === "") {
      updatePayload.image_url = null;
    }
    if ("description" in updatePayload && updatePayload.description === "") {
      updatePayload.description = null;
    }

    if (rest.category_id) {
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
    }

    // Regenerate slug only when the name changes (or explicit different slug is supplied)
    const nameChanged =
      typeof rest.name === "string" && rest.name.trim() !== existing.name;
    const slugChanged =
      typeof incomingSlug === "string" && incomingSlug.trim() !== existing.slug;

    if (nameChanged) {
      updatePayload.slug = await ensureUniqueMealSlug(
        adminSupabase,
        rest.name!,
        id
      );
    } else if (slugChanged) {
      updatePayload.slug = await ensureUniqueMealSlug(
        adminSupabase,
        incomingSlug!,
        id
      );
    }

    // Validate base price & sizes consistency
    if (sizes !== undefined) {
      const effectivePrice =
        sizes.length > 0 &&
        (rest.price === undefined || rest.price <= 0)
          ? Math.min(...sizes.map((s) => s.price))
          : (rest.price ?? Number(existing.price));

      if (sizes.length === 0 && effectivePrice <= 0) {
        return NextResponse.json(
          {
            error:
              "Enter a base price greater than ₦0 or tick at least one size option",
          },
          { status: 400 }
        );
      }

      updatePayload.price = effectivePrice;
    }

    if (Object.keys(updatePayload).length > 0) {
      const { error: updateError } = await adminSupabase
        .from("meals")
        .update(updatePayload)
        .eq("id", id);

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 400 }
        );
      }
    }

    // Replace meal_sizes in the same server operation if sizes was provided
    if (sizes !== undefined) {
      const previousSizes: MealSize[] = existing.meal_sizes ?? [];

      // Unlink order_items.size_id referencing sizes of this meal before replacing
      if (previousSizes.length > 0) {
        const oldSizeIds = previousSizes.map((s) => s.id);
        await adminSupabase
          .from("order_items")
          .update({ size_id: null })
          .in("size_id", oldSizeIds);
      }

      const { error: deleteSizesError } = await adminSupabase
        .from("meal_sizes")
        .delete()
        .eq("meal_id", id);

      if (deleteSizesError) {
        return NextResponse.json(
          { error: deleteSizesError.message },
          { status: 400 }
        );
      }

      if (sizes.length > 0) {
        const sizeRows = sizes.map((s, idx) => ({
          meal_id: id,
          name: s.name,
          price: s.price,
          is_available: s.is_available,
          sort_order: s.sort_order ?? idx,
        }));

        const { error: insertSizesError } = await adminSupabase
          .from("meal_sizes")
          .insert(sizeRows);

        if (insertSizesError) {
          // Restore previous sizes on failure
          if (previousSizes.length > 0) {
            await adminSupabase.from("meal_sizes").insert(
              previousSizes.map((s) => ({
                meal_id: id,
                name: s.name,
                price: s.price,
                is_available: s.is_available,
                sort_order: s.sort_order,
              }))
            );
          }
          return NextResponse.json(
            { error: insertSizesError.message },
            { status: 400 }
          );
        }
      }
    }

    const updatedMeal = await fetchMealWithRelations(adminSupabase, id);
    return NextResponse.json({ meal: updatedMeal });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update meal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (!auth.authorized) return auth.response;

  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid meal ID" }, { status: 400 });
  }

  try {
    const adminSupabase = auth.db;

    // Preserve past orders (order_items keeps meal_name, size_name, unit_price)
    const { data: mealSizes } = await adminSupabase
      .from("meal_sizes")
      .select("id")
      .eq("meal_id", id);

    if (mealSizes && mealSizes.length > 0) {
      const sizeIds = mealSizes.map((s: { id: string }) => s.id);
      await adminSupabase
        .from("order_items")
        .update({ size_id: null })
        .in("size_id", sizeIds);
    }

    await adminSupabase
      .from("order_items")
      .update({ meal_id: null })
      .eq("meal_id", id);

    await adminSupabase.from("meal_sizes").delete().eq("meal_id", id);

    const { error } = await adminSupabase.from("meals").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to delete meal";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
