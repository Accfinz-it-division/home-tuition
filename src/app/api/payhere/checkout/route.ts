import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generatePayHereHash } from "@/lib/payhere";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { courseId, month } = await req.json();
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const orderId = `HT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const merchantId = process.env.PAYHERE_MERCHANT_ID!;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET!;
  const currency = "LKR";

  await prisma.payment.create({
    data: {
      studentId: session.id,
      courseId: course.id,
      month,
      amount: course.monthlyFee,
      status: "PENDING",
      orderId,
    },
  });

  const hash = generatePayHereHash(merchantId, orderId, course.monthlyFee, currency, merchantSecret);

  return NextResponse.json({
    sandbox: true,
    merchant_id: merchantId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/student?payment=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/student?payment=cancelled`,
    notify_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payhere/notify`,
    order_id: orderId,
    items: `${course.title} (${month})`,
    currency,
    amount: course.monthlyFee.toFixed(2),
    hash,
  });
}
