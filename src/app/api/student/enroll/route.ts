import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EnrollmentStatus } from "@/generated/prisma/client";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "STUDENT" && user.role !== "PARENT")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await req.json();
  const { courseId, studentId } = body;
  if (!courseId) {
    return NextResponse.json({ error: "Course ID is required." }, { status: 400 });
  }

  let targetStudentId = user.id;
  if (user.role === "PARENT") {
    if (!studentId || !user.nic) {
      return NextResponse.json(
        { error: "Please select a linked child to enroll." },
        { status: 400 }
      );
    }
    const child = await prisma.user.findUnique({ where: { id: String(studentId) } });
    if (!child || child.role !== "STUDENT" || child.parentNic !== user.nic) {
      return NextResponse.json(
        { error: "Selected student is not linked to your Parent NIC." },
        { status: 403 }
      );
    }
    targetStudentId = child.id;
  }

  const enrollment = await prisma.enrollment.upsert({
    where: {
      studentId_courseId: { studentId: targetStudentId, courseId: String(courseId) },
    },
    update: { status: EnrollmentStatus.PENDING },
    create: {
      studentId: targetStudentId,
      courseId: String(courseId),
      status: EnrollmentStatus.PENDING,
    },
  });

  return NextResponse.json({ success: true, enrollment });
}