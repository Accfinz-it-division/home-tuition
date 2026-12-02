import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyToken, COOKIE_NAME } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { sendEnrollmentApprovedEmail } from "@/lib/email";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const payload = token ? await verifyToken(token) : null;
  if (!payload || payload.role !== "ADMIN")
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { status } = await req.json();

  if (!["APPROVED", "REJECTED", "PENDING"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { id },
    include: { course: true },
  });
  if (!enrollment)
    return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (status === "APPROVED") {
    // 1. Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: enrollment.email },
    });

    let randomPassword = "";

    if (!user) {
      // 2. Generate random password
      randomPassword = Math.random().toString(36).slice(-8) + "Aa1";

      // 3. Hash password
      const hash = await bcrypt.hash(randomPassword, 10);

      // 4. Create user with student profile
      user = await prisma.user.create({
        data: {
          name: enrollment.name,
          email: enrollment.email,
          phone: enrollment.phone,
          password: hash,
          role: "STUDENT",
          student: {
            create: {
              grade: enrollment.grade ? parseInt(enrollment.grade) : null,
            },
          },
        },
      });

      // 5. Send welcome email with password
      await sendEnrollmentApprovedEmail(
        user.email,
        user.name,
        randomPassword,
        "STUDENT"
      );
    }

    // 6. Link enrollment to student
    const student = await prisma.student.findUnique({
      where: { userId: user.id },
    });

    await prisma.enrollment.update({
      where: { id },
      data: {
        status: "APPROVED",
        studentId: student?.id,
      },
    });
  } else {
    // Just update status
    await prisma.enrollment.update({
      where: { id },
      data: { status },
    });
  }

  return NextResponse.json({ success: true });
}