    import { NextResponse } from "next/server"
    import { supabaseAdmin } from "@/lib/supabase/supabaseAdmin"

    const NOTIFICATION_THRESHOLD_MINUTES = 10

    export async function GET(request) {
    try {
        // ---------------------------------------------------------
        // 1. Authenticate student
        // ---------------------------------------------------------
        const authHeader = request.headers.get("authorization")
        const token = authHeader?.replace("Bearer ", "")

        if (!token) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        )
        }

        const {
        data: { user },
        error: authError,
        } = await supabaseAdmin.auth.getUser(token)

        if (authError || !user) {
        return NextResponse.json(
            { error: "Invalid authentication" },
            { status: 401 }
        )
        }

        // ---------------------------------------------------------
        // 2. Verify student role
        // ---------------------------------------------------------
        const { data: student, error: studentError } =
        await supabaseAdmin
            .from("users")
            .select("id, role")
            .eq("id", user.id)
            .maybeSingle()

        if (studentError) {
        console.error("Student lookup error:", studentError)

        return NextResponse.json(
            { error: "Failed to verify student" },
            { status: 500 }
        )
        }

        if (!student || student.role !== "student") {
        return NextResponse.json(
            { error: "Only students can access grooming notifications" },
            { status: 403 }
        )
        }

        // ---------------------------------------------------------
        // 3. Find student's active WAITING booking
        // ---------------------------------------------------------
        const { data: myBooking, error: bookingError } =
        await supabaseAdmin
            .from("grooming_bookings")
            .select(`
            id,
            vendor_id,
            service_id,
            assigned_staff_id,
            status,
            queue_position,
            created_at,
            estimated_start_at,
            turn_notification_sent_at,
            grooming_services (
                name,
                duration_minutes
            ),
            grooming_staff:assigned_staff_id (
                id,
                name,
                status
            )
            `)
            .eq("student_id", user.id)
            .eq("status", "WAITING")
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle()

        if (bookingError) {
        console.error("Booking lookup error:", bookingError)

        return NextResponse.json(
            { error: "Failed to check grooming booking" },
            { status: 500 }
        )
        }

        if (!myBooking) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "NO_WAITING_BOOKING",
        })
        }

        // ---------------------------------------------------------
        // 4. Find the currently SERVING booking in this salon
        // ---------------------------------------------------------
        const { data: servingBookings, error: servingError } =
        await supabaseAdmin
            .from("grooming_bookings")
            .select(`
            id,
            assigned_staff_id,
            started_at,
            created_at,
            grooming_services (
                name,
                duration_minutes
            )
            `)
            .eq("vendor_id", myBooking.vendor_id)
            .eq("status", "SERVING")
            .not("started_at", "is", null)
            .order("started_at", { ascending: true })

        if (servingError) {
        console.error("Serving booking lookup error:", servingError)

        return NextResponse.json(
            { error: "Failed to check current grooming service" },
            { status: 500 }
        )
        }

        if (!servingBookings || servingBookings.length === 0) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "NO_CURRENT_SERVICE",
        })
        }

        // ---------------------------------------------------------
        // 5. Determine which waiting booking is NEXT
        //
        // We use estimated_start_at first.
        // If unavailable, fall back to queue creation order.
        // ---------------------------------------------------------
        const { data: waitingBookings, error: waitingError } =
        await supabaseAdmin
            .from("grooming_bookings")
            .select(`
            id,
            student_id,
            assigned_staff_id,
            queue_position,
            created_at,
            estimated_start_at,
            turn_notification_sent_at,
            status
            `)
            .eq("vendor_id", myBooking.vendor_id)
            .eq("status", "WAITING")
            .order("queue_position", { ascending: true })
            .order("created_at", { ascending: true })

        if (waitingError) {
        console.error("Waiting queue lookup error:", waitingError)

        return NextResponse.json(
            { error: "Failed to check grooming queue" },
            { status: 500 }
        )
        }

        if (!waitingBookings || waitingBookings.length === 0) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "EMPTY_QUEUE",
        })
        }

        // The first WAITING booking is the next customer.
        const nextBooking = waitingBookings[0]

        // ---------------------------------------------------------
        // 6. Make sure the logged-in student is actually next
        // ---------------------------------------------------------
        if (nextBooking.id !== myBooking.id) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "NOT_NEXT",
            queue_position: myBooking.queue_position,
        })
        }

        // ---------------------------------------------------------
        // 7. Determine the serving booking that will finish first
        // ---------------------------------------------------------
        let earliestCompletion = null
        let servingStaffName = null
        let servingServiceName = null

        for (const servingBooking of servingBookings) {
        const duration =
            servingBooking.grooming_services?.duration_minutes || 0

        const startedAt = new Date(servingBooking.started_at)

        const completionAt = new Date(
            startedAt.getTime() + duration * 60 * 1000
        )

        if (
            !earliestCompletion ||
            completionAt < earliestCompletion
        ) {
            earliestCompletion = completionAt

            servingServiceName =
            servingBooking.grooming_services?.name || null
        }

        // Get staff name separately below if needed.
        if (!servingStaffName && servingBooking.assigned_staff_id) {
            const { data: staff } = await supabaseAdmin
            .from("grooming_staff")
            .select("name")
            .eq("id", servingBooking.assigned_staff_id)
            .maybeSingle()

            servingStaffName = staff?.name || null
        }
        }

        if (!earliestCompletion) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "NO_COMPLETION_TIME",
        })
        }

        // ---------------------------------------------------------
        // 8. Calculate remaining minutes
        // ---------------------------------------------------------
        const remainingMilliseconds =
        earliestCompletion.getTime() - Date.now()

        const remainingMinutes = Math.max(
        0,
        Math.ceil(remainingMilliseconds / (60 * 1000))
        )

        // ---------------------------------------------------------
        // 9. Not inside notification window yet
        // ---------------------------------------------------------
        if (remainingMinutes > NOTIFICATION_THRESHOLD_MINUTES) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "NOTIFICATION_WINDOW_NOT_REACHED",
            remaining_minutes: remainingMinutes,
            queue_position: myBooking.queue_position,
        })
        }

        // ---------------------------------------------------------
        // 10. Already notified
        // ---------------------------------------------------------
        if (myBooking.turn_notification_sent_at) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "ALREADY_NOTIFIED",
            already_notified: true,
            remaining_minutes: remainingMinutes,
        })
        }

        // ---------------------------------------------------------
        // 11. Mark this student's turn notification as sent
        // ---------------------------------------------------------
        const notificationTimestamp = new Date().toISOString()

        const { data: updatedBooking, error: updateError } =
        await supabaseAdmin
            .from("grooming_bookings")
            .update({
            turn_notification_sent_at: notificationTimestamp,
            })
            .eq("id", myBooking.id)
            .is("turn_notification_sent_at", null)
            .select("id, turn_notification_sent_at")
            .maybeSingle()

        if (updateError) {
        console.error(
            "Turn notification update error:",
            updateError
        )

        return NextResponse.json(
            { error: "Failed to mark notification" },
            { status: 500 }
        )
        }

        // Another request may have marked it first.
        if (!updatedBooking) {
        return NextResponse.json({
            success: true,
            notification: null,
            reason: "ALREADY_NOTIFIED",
            already_notified: true,
        })
        }

        // ---------------------------------------------------------
        // 12. Return in-app notification
        // ---------------------------------------------------------
        return NextResponse.json({
        success: true,

        notification: {
            type: "YOUR_TURN_SOON",

            title: "You're next in line",

            message:
            "The current grooming service has approximately 10 minutes remaining. Please be ready for your turn.",

            booking_id: myBooking.id,

            queue_position: myBooking.queue_position,

            remaining_minutes: remainingMinutes,

            current_service: servingServiceName,

            current_staff: servingStaffName,

            expected_start_at:
            myBooking.estimated_start_at || null,
        },
        })
    } catch (error) {
        console.error(
        "Grooming notification API error:",
        error
        )

        return NextResponse.json(
        {
            error:
            error.message ||
            "Internal server error",
        },
        { status: 500 }
        )
    }
    }