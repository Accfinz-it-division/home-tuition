import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "TEACHER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const courses = await prisma.course.findMany({
    where: { teacherId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      enrollments: {
        include: {
          student: { select: { id: true, name: true, email: true, grade: true } },
        },
      },
      attendances: {
        orderBy: { date: "desc" },
        take: 25,
        include: { student: { select: { name: true } } },
      },
      exams: {
        orderBy: { id: "desc" },
        take: 25,
        include: {
          marks: {
            include: { student: { select: { name: true } } },
          },
        },
      },
    },
  });

  return NextResponse.json({
    teacher: {
      id: user.id,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified,
      qualifications: user.qualifications,
    },
    courses,
  });
}
