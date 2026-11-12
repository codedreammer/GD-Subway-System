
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

    const { item_id, name, price } = body;

    const trimmedName =
      typeof name === "string" ? name.trim() : "";

    if (
      !isUUID(item_id) ||
      !trimmedName ||
      trimmedName.length > 120 ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return NextResponse.json(
        { error: "Invalid item details" },
        { status: 400 }
      );
    }

    const { data, error: updateError } = await supabaseAdmin
      .from("items")
      .update({
        name: trimmedName,
        price,
      })
      .eq("id", item_id)
      .select("id, name, price")
      .maybeSingle();

    if (updateError) {
      console.error("Update item failed:", updateError);

      return NextResponse.json(
        { error: "Unable to update item" },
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

    console.error("Update item error:", err);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
