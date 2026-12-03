import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { courseId, name, email, phone, grade } = body;

    if (!courseId || !name || !email || !phone) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Check if course exists
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    // Check for duplicate request
    const existing = await prisma.enrollment.findFirst({
      where: { courseId, email },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already requested enrollment for this course" },
        { status: 400 }
      );
    }

    // Create enrollment request (only ONE DB call)
    await prisma.enrollment.create({
      data: {
        courseId,
        name,
        email,
        phone,
        grade: grade || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}