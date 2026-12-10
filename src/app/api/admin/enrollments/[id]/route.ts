import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { EnrollmentStatus } from "@/generated/prisma/client";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id } = await context.params;
    const { status } = await req.json();

    if (!["APPROVED", "REJECTED", "PENDING"].includes(String(status))) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const updated = await prisma.enrollment.update({
      where: { id },
      data: { status: status as EnrollmentStatus },
    });

    return NextResponse.json({ success: true, enrollment: updated });
  } catch (err) {
    console.error("PATCH /api/admin/enrollments/[id] error:", err);
    return NextResponse.json({ error: "Failed to update enrollment." }, { status: 500 });
  }
}