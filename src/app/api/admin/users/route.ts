import { NextResponse } from "next/server";
import { z } from "zod";
import {
  isValidIndianMobile,
  mobileToAuthEmail,
  normalizeMobile,
} from "@/backend/lib/auth";
import { createClient } from "@/backend/supabase/server";
import { createAdminClient } from "@/backend/supabase/admin";
import { CAREER_TRACK_IDS, type CareerTrack } from "@/backend/lib/tracks";
import { syncStudentCohort } from "@/backend/lib/cohorts";

const createUserSchema = z.object({
  mobile: z
    .string()
    .min(10, "Enter a valid 10-digit mobile number")
    .refine(isValidIndianMobile, "Enter a valid 10-digit Indian mobile number"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "mentor", "core_admin"]),
  fullName: z.string().trim().min(2, "Full name is required"),
  classLevel: z.coerce.number().int().min(8).max(12).optional(),
  board: z.string().trim().optional(),
  careerTrack: z.enum(CAREER_TRACK_IDS).optional(),
  boardFocus: z.boolean().optional(),
  fatherName: z.string().trim().optional(),
  address: z.string().trim().optional(),
  schoolName: z.string().trim().optional(),
  city: z.string().trim().optional(),
  bio: z.string().trim().optional(),
  expertise: z.string().trim().optional(),
});

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  // Verify role against public.users (authoritative) in addition to app_metadata.
  const { data: userRow } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  const role = userRow?.role ?? user.app_metadata?.role;
  if (role !== "core_admin") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user };
}

export async function GET() {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("users")
      .select("id, phone, role, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ users: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const {
      mobile,
      password,
      role,
      fullName,
      classLevel,
      board,
      careerTrack,
      boardFocus,
      fatherName,
      address,
      schoolName,
      city,
      bio,
      expertise,
    } = parsed.data;

    if (role === "student" && !classLevel) {
      return NextResponse.json(
        { error: "Class level (8-12) is required for students" },
        { status: 400 }
      );
    }

    const normalizedMobile = normalizeMobile(mobile);
    const email = mobileToAuthEmail(normalizedMobile);
    const admin = createAdminClient();

    // Create Supabase Auth user with email_confirm: true (zero email/SMS cost).
    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: {
          phone: normalizedMobile,
          full_name: fullName,
        },
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Failed to create account" },
        { status: 400 }
      );
    }

    const userId = created.user.id;

    // Ensure public.users has the exact normalized phone and role.
    const { error: userRowError } = await admin.from("users").upsert(
      {
        id: userId,
        email,
        phone: normalizedMobile,
        role,
      },
      { onConflict: "id" }
    );

    if (userRowError) {
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: `Account creation rolled back: ${userRowError.message}` },
        { status: 500 }
      );
    }

    if (role === "student") {
      const resolvedTrack = (careerTrack ?? "explorer") as CareerTrack;
      const resolvedBoardFocus =
        resolvedTrack === "board_excellence" ? true : Boolean(boardFocus);

      const { data: createdProfile, error: profileError } = await admin
        .from("student_profiles")
        .insert({
          user_id: userId,
          full_name: fullName,
          class_level: classLevel!,
          board: board ?? "CBSE",
          career_track: resolvedTrack,
          board_focus: resolvedBoardFocus,
          father_name: fatherName ?? "",
          address: address ?? "",
          school_name: schoolName ?? "",
          city: city ?? "",
        })
        .select("id")
        .single();

      if (profileError || !createdProfile) {
        await admin.auth.admin.deleteUser(userId);
        return NextResponse.json(
          { error: `Account creation rolled back: ${profileError?.message ?? "profile failed"}` },
          { status: 500 }
        );
      }

      // Auto-place student into their matching Class Band + Career Track cohort.
      await syncStudentCohort(admin, {
        studentId: createdProfile.id,
        classLevel: classLevel!,
        careerTrack: resolvedTrack,
        board: board ?? "CBSE",
      });
    } else if (role === "mentor") {
      const expertiseList = (expertise ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const { error: mentorError } = await admin.from("mentors").insert({
        user_id: userId,
        full_name: fullName,
        bio: bio ?? "",
        expertise: expertiseList,
      });

      if (mentorError) {
        await admin.auth.admin.deleteUser(userId);
        return NextResponse.json(
          { error: `Account creation rolled back: ${mentorError.message}` },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        user: {
          id: userId,
          phone: normalizedMobile,
          role,
          fullName,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

const resetPasswordSchema = z.object({
  userId: z.string().uuid("Valid userId is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

export async function PATCH(request: Request) {
  try {
    const auth = await requireAdmin();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { error } = await admin.auth.admin.updateUserById(parsed.data.userId, {
      password: parsed.data.newPassword,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ updated: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
