import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "PARENT") {
      return NextResponse.json(
        { error: "Unauthorized: Please log in as a PARENT account." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { studentId, courseId, month, method = "CARD_PAYMENT" } = body;
    if (!studentId || !courseId || !month) {
      return NextResponse.json(
        { error: "Child, course, and billing month are required." },
        { status: 400 }
      );
    }

    const child = await prisma.user.findUnique({
      where: { id: String(studentId) },
    });

    if (
      !child ||
      child.role !== "STUDENT" ||
      !user.nic ||
      child.parentNic !== user.nic
    ) {
      return NextResponse.json(
        { error: "Selected student is not linked to your Parent NIC." },
        { status: 403 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: String(courseId) },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const normalizedMethod = String(method).toUpperCase();
    const billingMonth = String(month);
    const orderId = `HT-P-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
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
        studentId: child.id,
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
            studentId: child.id,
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
    console.error("POST /api/parent/pay error:", err);
    return NextResponse.json(
      { error: "Parent payment failed while saving to database." },
      { status: 500 }
    );
  }
}