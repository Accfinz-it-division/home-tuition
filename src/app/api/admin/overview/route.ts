import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const [users, courses, payments, enrollments] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        nic: true,
        parentNic: true,
        grade: true,
        qualifications: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.course.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        teacher: { select: { id: true, name: true, email: true } },
        _count: { select: { enrollments: true } },
      },
    }),
    prisma.payment.findMany({
      orderBy: { id: "desc" },
      include: {
        student: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true } },
      },
    }),
    prisma.enrollment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            grade: true,
            parentNic: true,
            dob: true,
          },
        },
        course: {
          select: {
            id: true,
            title: true,
            category: true,
            medium: true,
            monthlyFee: true,
          },
        },
      },
    }),
  ]);

  const totalRevenue = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingEnrollmentsCount = enrollments.filter((e) => e.status === "PENDING").length;

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      verifiedTeachers: users.filter((u) => u.role === "TEACHER" && u.isVerified).length,
      pendingTeachers: users.filter((u) => u.role === "TEACHER" && !u.isVerified).length,
      studentsCount: users.filter((u) => u.role === "STUDENT").length,
      parentsCount: users.filter((u) => u.role === "PARENT").length,
      coursesCount: courses.length,
      enrollmentsCount: enrollments.length,
      pendingEnrollmentsCount,
      totalRevenue,
    },
    users,
    courses,
    payments,
    enrollments,
  });
}