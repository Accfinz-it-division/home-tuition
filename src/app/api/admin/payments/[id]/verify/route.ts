import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const { id } = await context.params;
  const payment = await prisma.payment.update({
    where: { id },
    data: {
      status: "PAID",
      verifiedBy: user.id,
      paidAt: new Date(),
    },
  });

  return NextResponse.json({ success: true, payment });
}