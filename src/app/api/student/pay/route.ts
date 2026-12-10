import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "STUDENT") {
      return NextResponse.json(
        { error: "Unauthorized: Please log in as a STUDENT account." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { courseId, month, method = "CARD_PAYMENT" } = body;
    if (!courseId || !month) {
      return NextResponse.json(
        { error: "Course and billing month are required." },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({ where: { id: String(courseId) } });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const normalizedMethod = String(method).toUpperCase();
    const billingMonth = String(month);
    const orderId = `HT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const merchantId = process.env.PAYHERE_MERCHANT_ID || "1220000";
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET || "sandbox-secret-key";
    const currency = "LKR";
    const amountFormatted = Number(course.monthlyFee).toFixed(2);

    const secretHash = crypto
      .createHash("md5")
      .update(merchantSecret)
      .digest("hex")
      .toUpperCase();

    const payhereHash = crypto
      .createHash("md5")
      .update(`${merchantId}${orderId}${amountFormatted}${currency}${secretHash}`)
      .digest("hex")
      .toUpperCase();

    const nextStatus =
      normalizedMethod === "BANK_DEPOSIT" || normalizedMethod === "ONLINE_PAYMENT"
        ? "PENDING_VERIFICATION"
        : "PAID";

    const existing = await prisma.payment.findFirst({
      where: {
        studentId: user.id,
        courseId: course.id,
        month: billingMonth,
      },
    });

    const payment = existing
      ? await prisma.payment.update({
          where: { id: existing.id },
          data: {
            amount: course.monthlyFee,
            status: nextStatus,
            orderId,
            paidAt: nextStatus === "PAID" ? new Date() : null,
          },
        })
      : await prisma.payment.create({
          data: {
            studentId: user.id,
            courseId: course.id,
            month: billingMonth,
            amount: course.monthlyFee,
            status: nextStatus,
            orderId,
            paidAt: nextStatus === "PAID" ? new Date() : null,
          },
        });

    return NextResponse.json({
      success: true,
      method: normalizedMethod,
      payment,
      payherePayload: {
        merchant_id: merchantId,
        order_id: orderId,
        amount: amountFormatted,
        currency,
        hash: payhereHash,
        items: course.title,
      },
    });
  } catch (err) {
    console.error("POST /api/student/pay error:", err);
    return NextResponse.json(
      { error: "Payment failed while saving to database." },
      { status: 500 }
    );
  }
}