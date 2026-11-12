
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

    const { vendor_id, name, price, category_id } = body;

    const trimmedName =
      typeof name === "string" ? name.trim() : "";

    if (
      !isUUID(vendor_id) ||
      !isUUID(category_id) ||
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

    const { data, error: insertError } = await supabaseAdmin
      .from("items")
      .insert({
        vendor_id,
        name: trimmedName,
        price,
        category_id,
      })
      .select("id, vendor_id, name, price, category_id")
      .single();

    if (insertError) {
      console.error("Add item failed:", insertError);

      return NextResponse.json(
        { error: "Unable to create item" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, item: data },
      { status: 201 }
    );

  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    console.error("Add item error:", err);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
