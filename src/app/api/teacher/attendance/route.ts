import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { AttendanceStatus } from "@/generated/prisma/client";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { studentId, courseId, status, date } = await req.json();
  if (!studentId || !courseId || !status) {
    return NextResponse.json({ error: "Student, course, and status are required." }, { status: 400 });
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, teacherId: user.id },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found for this teacher." }, { status: 404 });
  }

  const record = await prisma.attendance.create({
    data: {
      studentId: String(studentId),
      courseId: String(courseId),
      status: status as AttendanceStatus,
      date: date ? new Date(date) : new Date(),
    },
  });

  return NextResponse.json({ success: true, attendance: record }, { status: 201 });
}