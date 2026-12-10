import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "PARENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const childrenRaw = await prisma.user.findMany({
    where: {
      role: "STUDENT",
      ...(user.nic ? { parentNic: user.nic } : { id: "none" }),
    },
    select: {
      id: true,
      name: true,
      email: true,
      grade: true,
      enrollments: {
        include: { course: { select: { id: true, title: true, monthlyFee: true, medium: true } } },
      },
      attendances: {
        orderBy: { date: "desc" },
        take: 15,
        include: { course: { select: { title: true } } },
      },
      marks: {
        orderBy: { id: "desc" },
        take: 15,
        include: { exam: { include: { course: { select: { title: true } } } } },
      },
      payments: {
        orderBy: { id: "desc" },
        take: 15,
        include: { course: { select: { title: true } } },
      },
    },
  });

  const children = childrenRaw.map((ch) => ({
    id: ch.id,
    name: ch.name,
    email: ch.email,
    grade: ch.grade,
    enrollments: ch.enrollments,
    attendances: ch.attendances,
    payments: ch.payments,
    exams: ch.marks.map((m) => ({
      id: m.id,
      title: m.exam.title,
      score: m.score,
      total: m.exam.maxMarks,
      course: { title: m.exam.course.title },
    })),
  }));

  return NextResponse.json({
    parent: {
      id: user.id,
      name: user.name,
      email: user.email,
      nic: user.nic,
    },
    children,
  });
}
