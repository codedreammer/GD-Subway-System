
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";
import { requireAdmin } from "@/lib/auth/requireAdmin";

const isUUID = (value) =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export async function POST(req) {
  const { error } = await requireAdmin(req);

  if (error) return error;

  try {
    const body = await req.json();
    const { item_id } = body;

    if (!isUUID(item_id)) {
      return NextResponse.json(
        { error: "Invalid item_id" },
        { status: 400 }
      );
    }

    const { data, error: updateError } = await supabaseAdmin
      .from("items")
      .update({ is_available: false })
      .eq("id", item_id)
      .select("id, is_available")
      .maybeSingle();

    if (updateError) {
      console.error("Delete item failed:", updateError);

      return NextResponse.json(
        { error: "Unable to delete item" },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      item: data,
    });

  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    console.error("Delete item error:", err);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
