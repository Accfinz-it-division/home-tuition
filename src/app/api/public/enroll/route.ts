import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { EnrollmentStatus, Role } from "@/generated/prisma/client";

type DeliveryChannelStatus = {
  status: "sent" | "skipped_missing_env" | "failed";
  detail?: string;
};

type DeliveryReport = {
  sms: DeliveryChannelStatus;
  email: DeliveryChannelStatus;
};

function calculateAge(dobString: string): number {
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function generateStudentPassword(): string {
  const randomDigits = crypto.randomInt(1000, 9999);
  return `HT@${randomDigits}Lk`;
}

function normalizeSriLankaPhone(phone: string): string {
  const digitsOnly = phone.replace(/[^0-9]/g, "");
  if (digitsOnly.startsWith("0094")) {
    return digitsOnly.slice(2);
  }
  if (digitsOnly.startsWith("0") && digitsOnly.length === 10) {
    return `94${digitsOnly.slice(1)}`;
  }
  return digitsOnly;
}

async function sendCredentialsNotification(params: {
  email: string;
  phone: string;
  name: string;
  courseTitle: string;
  password: string;
  preference: string;
}): Promise<DeliveryReport> {
  const { email, phone, name, courseTitle, password, preference } = params;
  const messageBody = `Welcome to HomeTuition.lk, ${name}! Your enrollment request for "${courseTitle}" was sent to Admin. Login Email: ${email} | Password: ${password}`;

  const wantsSms = preference === "BOTH" || preference === "SMS";
  const wantsEmail = preference === "BOTH" || preference === "EMAIL";

  const report: DeliveryReport = {
    sms: { status: "skipped_missing_env", detail: wantsSms ? "NOTIFYLK_USER_ID or NOTIFYLK_API_KEY missing" : "Not requested" },
    email: { status: "skipped_missing_env", detail: wantsEmail ? "RESEND_API_KEY missing" : "Not requested" },
  };

  if (wantsSms && process.env.NOTIFYLK_USER_ID && process.env.NOTIFYLK_API_KEY) {
    try {
      const normalizedPhone = normalizeSriLankaPhone(phone);
      const url = new URL("https://app.notify.lk/api/v1/send");
      url.searchParams.set("user_id", process.env.NOTIFYLK_USER_ID);
      url.searchParams.set("api_key", process.env.NOTIFYLK_API_KEY);
      url.searchParams.set("sender_id", process.env.NOTIFYLK_SENDER_ID || "NotifyDEMO");
      url.searchParams.set("to", normalizedPhone);
      url.searchParams.set("message", messageBody);

      const res = await fetch(url.toString(), { method: "GET" });
      if (res.ok) {
        report.sms = { status: "sent", detail: `Dispatched to ${normalizedPhone}` };
      } else {
        const errText = await res.text();
        console.error("Notify.lk SMS non-OK response:", res.status, errText);
        report.sms = { status: "failed", detail: `Notify.lk HTTP ${res.status}` };
      }
    } catch (smsErr) {
      console.error("SMS send failed:", smsErr);
      report.sms = { status: "failed", detail: "Network or Notify.lk request error" };
    }
  }

  if (wantsEmail && process.env.RESEND_API_KEY) {
    try {
      const fromAddress = process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          subject: `HomeTuition.lk Login Credentials - ${courseTitle}`,
          text: messageBody,
          html: `<div style="font-family:sans-serif;line-height:1.5"><h2>Welcome to HomeTuition.lk, ${name}</h2><p>Your enrollment request for <strong>${courseTitle}</strong> has been submitted for Admin approval.</p><p><strong>Login Email:</strong> ${email}<br/><strong>Temporary Password:</strong> <code>${password}</code></p></div>`,
        }),
      });

      if (res.ok) {
        report.email = { status: "sent", detail: `Dispatched to ${email}` };
      } else {
        const errText = await res.text();
        console.error("Resend email non-OK response:", res.status, errText);
        report.email = { status: "failed", detail: `Resend HTTP ${res.status}` };
      }
    } catch (emailErr) {
      console.error("Email send failed:", emailErr);
      report.email = { status: "failed", detail: "Network or Resend request error" };
    }
  }

  console.log(
    `[CREDENTIALS DISPATCH -> ${preference}] Email: ${email} (${report.email.status}) | SMS: ${phone} (${report.sms.status}) | Password: ${password}`
  );
  return report;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      courseId,
      name,
      email,
      phone,
      dob,
      grade,
      parentNic,
      deliveryPreference = "BOTH",
    } = body;

    if (!courseId || !name || !email || !phone || !dob) {
      return NextResponse.json(
        { error: "Course, Full Name, Email, Mobile Number, and Date of Birth are required." },
        { status: 400 }
      );
    }

    const course = await prisma.course.findUnique({
      where: { id: String(courseId) },
    });
    if (!course) {
      return NextResponse.json({ error: "Course not found." }, { status: 404 });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const parsedDob = new Date(dob);
    if (Number.isNaN(parsedDob.getTime())) {
      return NextResponse.json(
        { error: "Please provide a valid Date of Birth." },
        { status: 400 }
      );
    }

    const age = calculateAge(dob);
    const cleanParentNic: string | null = parentNic ? String(parentNic).trim() : null;

    if (age < 18 && !cleanParentNic) {
      return NextResponse.json(
        { error: "Students under 18 must provide a Parent/Guardian NIC." },
        { status: 400 }
      );
    }

    let student = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    const plainPassword = generateStudentPassword();

    if (!student) {
      student = await prisma.user.create({
        data: {
          name: String(name).trim(),
          email: normalizedEmail,
          passwordHash: hashPassword(plainPassword),
          role: Role.STUDENT,
          dob: parsedDob,
          grade: grade ? String(grade).trim() : null,
          parentNic: cleanParentNic,
          isVerified: true,
          isActive: true,
        },
      });
    } else if (student.role !== Role.STUDENT) {
      return NextResponse.json(
        { error: `This email is already registered as ${student.role}. Please use a Student email.` },
        { status: 409 }
      );
    } else {
      student = await prisma.user.update({
        where: { id: student.id },
        data: {
          passwordHash: hashPassword(plainPassword),
          grade: grade ? String(grade).trim() : student.grade,
          parentNic: cleanParentNic || student.parentNic,
        },
      });
    }

    const enrollment = await prisma.enrollment.upsert({
      where: {
        studentId_courseId: {
          studentId: student.id,
          courseId: course.id,
        },
      },
      update: {
        status: EnrollmentStatus.PENDING,
      },
      create: {
        studentId: student.id,
        courseId: course.id,
        status: EnrollmentStatus.PENDING,
      },
    });

    const deliveryStatus = await sendCredentialsNotification({
      email: normalizedEmail,
      phone: String(phone).trim(),
      name: student.name,
      courseTitle: course.title,
      password: plainPassword,
      preference: String(deliveryPreference),
    });

    const channelLabel =
      deliveryPreference === "EMAIL"
        ? `Email (${normalizedEmail})`
        : deliveryPreference === "SMS"
          ? `SMS (${phone})`
          : `Email (${normalizedEmail}) & SMS (${phone})`;

    return NextResponse.json({
      success: true,
      message: `Your enrollment request for "${course.title}" has been sent to Admin for approval, and your student login password has been dispatched.`,
      studentEmail: normalizedEmail,
      generatedPassword: plainPassword,
      deliveryChannel: channelLabel,
      deliveryStatus,
      enrollmentStatus: enrollment.status,
    });
  } catch (err) {
    console.error("POST /api/public/enroll error:", err);
    return NextResponse.json(
      { error: "Failed to process enrollment request." },
      { status: 500 }
    );
  }
}