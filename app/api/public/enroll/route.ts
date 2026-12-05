import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// Define schema for validation
const enrollSchema = z.object({
  courseId: z.string().min(1, "Course ID is required"),
  name: z.string().min(2, "Name too short"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(9, "Invalid phone number"),
  grade: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("📥 Enroll request:", body);

    // Validate
    const parsed = enrollSchema.safeParse(body);
    if (!parsed.success) {
      console.error("❌ Validation error:", parsed.error.flatten());
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { courseId, name, email, phone, grade } = parsed.data;

    // Check course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check duplicate
    const existing = await prisma.enrollment.findFirst({
      where: { courseId, email },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You have already requested enrollment for this course" },
        { status: 400 }
      );
    }

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        courseId,
        name,
        email,
        phone,
        grade: grade || null,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { success: true, enrollmentId: enrollment.id },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("❌ Enroll API error:", err);
    console.error("Error code:", err.code);
    return NextResponse.json(
      { error: "Server error", details: err.message },
      { status: 500 }
    );
  }
}