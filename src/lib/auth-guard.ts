import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Profile } from "@/lib/types";

export async function requireAdmin(): Promise<
  | {
      authorized: true;
      user: { id: string; email?: string };
      profile: Profile;
      db: SupabaseClient;
    }
  | { authorized: false; response: NextResponse }
> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        authorized: false,
        response: NextResponse.json(
          { error: "Unauthorized: Please sign in." },
          { status: 401 }
        ),
      };
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "admin") {
      await supabase.auth.signOut();
      return {
        authorized: false,
        response: NextResponse.json(
          { error: "Access denied: Admin privileges required." },
          { status: 403 }
        ),
      };
    }

    let db: SupabaseClient = supabase;
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      db = createAdminClient();
    }

    return {
      authorized: true,
      user: { id: user.id, email: user.email },
      profile: profile as Profile,
      db,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Authentication verification failed";
    return {
      authorized: false,
      response: NextResponse.json({ error: message }, { status: 500 }),
    };
  }
}
