import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const [allCourses, enrollments, payments, attendances, marks] = await Promise.all([
    prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: { teacher: { select: { name: true, qualifications: true } } },
    }),
    prisma.enrollment.findMany({
      where: { studentId: user.id },
      include: { course: { include: { teacher: { select: { name: true } } } } },
    }),
    prisma.payment.findMany({
      where: { studentId: user.id },
      orderBy: { id: "desc" },
      include: { course: { select: { title: true } } },
    }),
    prisma.attendance.findMany({
      where: { studentId: user.id },
      orderBy: { date: "desc" },
      include: { course: { select: { title: true } } },
    }),
    prisma.mark.findMany({
      where: { studentId: user.id },
      orderBy: { id: "desc" },
      include: {
        exam: {
          include: { course: { select: { title: true } } },
        },
      },
    }),
  ]);

  const exams = marks.map((m) => ({
    id: m.id,
    title: m.exam.title,
    score: m.score,
    total: m.exam.maxMarks,
    course: { title: m.exam.course.title },
  }));

  return NextResponse.json({
    student: {
      id: user.id,
      name: user.name,
      email: user.email,
      grade: user.grade,
      parentNic: user.parentNic,
    },
    allCourses,
    enrollments,
    payments,
    attendances,
    exams,
  });
}
