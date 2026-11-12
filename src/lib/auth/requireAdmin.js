
    import { NextResponse } from "next/server";
    import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin";

    export async function requireAdmin(req) {
    try {
        const authHeader = req.headers.get("authorization");

        const match = authHeader?.match(/^Bearer\s+(\S+)$/i);

        if (!match) {
        return {
            error: NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
            ),
        };
        }

        const token = match[1];

        const {
        data: { user },
        error: authError,
        } = await supabaseAdmin.auth.getUser(token);

        if (authError || !user) {
        return {
            error: NextResponse.json(
            { error: "Invalid or expired token" },
            { status: 401 }
            ),
        };
        }

        const { data: dbUser, error: dbError } =
        await supabaseAdmin
            .from("users")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

        if (dbError) {
        console.error("Admin role verification failed:", dbError);

        return {
            error: NextResponse.json(
            { error: "Unable to verify permissions" },
            { status: 500 }
            ),
        };
        }

        if (!dbUser || dbUser.role !== "admin") {
        return {
            error: NextResponse.json(
            { error: "Forbidden: Admin access required" },
            { status: 403 }
            ),
        };
        }

        return { user };

    } catch (err) {
        console.error("Admin authentication error:", err);

        return {
        error: NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        ),
        };
    }
    }
