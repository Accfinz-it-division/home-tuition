import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPayHereWebhook } from "@/lib/payhere";

export async function POST(req: Request) {
  const formData = await req.formData();

  const payload = {
    merchant_id: String(formData.get("merchant_id") || ""),
    order_id: String(formData.get("order_id") || ""),
    payhere_amount: String(formData.get("payhere_amount") || ""),
    payhere_currency: String(formData.get("payhere_currency") || ""),
    status_code: String(formData.get("status_code") || ""),
    md5sig: String(formData.get("md5sig") || ""),
  };

  if (!verifyPayHereWebhook(payload)) {
    return NextResponse.json({ error: "Invalid PayHere signature" }, { status: 400 });
  }

  await prisma.payment.update({
    where: { orderId: payload.order_id },
    data: {
      status: "PAID",
      verifiedBy: "PAYHERE_GATEWAY",
      paidAt: new Date(),
    },
  });

  return NextResponse.json({ status: "OK" });
}