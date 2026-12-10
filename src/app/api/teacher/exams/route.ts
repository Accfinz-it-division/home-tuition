import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { studentId, courseId, title, score, total } = await req.json();
  if (!studentId || !courseId || !title || score === undefined || !total) {
    return NextResponse.json({ error: "All exam fields are required." }, { status: 400 });
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId: user.id },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found for this teacher." }, { status: 404 });
  }

  const exam = await prisma.exam.create({
    data: {
      courseId: String(courseId),
      title: String(title).trim(),
      maxMarks: Number(total),
      marks: {
        create: {
          studentId: String(studentId),
          score: Number(score),
        },
      },
    },
    include: { marks: true },
  });

  return NextResponse.json({ success: true, exam }, { status: 201 });
}
