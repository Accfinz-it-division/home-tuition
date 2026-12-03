import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    // 1. Parse request body
    const body = await req.json();
    const { courseId, name, email, phone, grade } = body;

    // 2. Validate required fields
    if (!courseId || !name || !email || !phone) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 3. Check if course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return NextResponse.json(
        { error: "Course not found" },
        { status: 404 }
      );
    }

    // 4. Check for duplicate requests (same email + same course)
    const existing = await prisma.enrollment.findFirst({
      where: {
        courseId: courseId,
        email: email,
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already requested enrollment for this course" },
        { status: 400 }
      );
    }

    // 5. Create enrollment request (single DB call)
    const enrollment = await prisma.enrollment.create({
      data: {
        courseId: courseId,
        name: name,
        email: email,
        phone: phone,
        grade: grade ? String(grade) : null,
        status: "PENDING",
      },
    });

    // 6. Success response
    return NextResponse.json(
      {
        success: true,
        message: "Enrollment request sent successfully",
        enrollmentId: enrollment.id,
      },
      { status: 201 }
    );
  } catch (err: any) {
    // Log the exact error for debugging
    console.error("❌ Enroll API error:", err);
    console.error("Error code:", err.code);
    console.error("Error message:", err.message);

    // Handle Prisma-specific errors
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Duplicate entry detected" },
        { status: 400 }
      );
    }

    if (err.code === "P2003") {
      return NextResponse.json(
        { error: "Invalid course reference" },
        { status: 400 }
      );
    }

    // Return detailed error message for debugging
    return NextResponse.json(
      {
        error: "Server error",
        details: process.env.NODE_ENV === "development" ? err.message : undefined,
      },
      { status: 500 }
    );
  }
}