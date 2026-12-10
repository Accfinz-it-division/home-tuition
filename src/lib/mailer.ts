import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendMail(to: string, subject: string, html: string) {
  if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) return;
  await transporter.sendMail({
    from: `"Home Tuition Sri Lanka" <${process.env.SMTP_EMAIL}>`,
    to,
    subject,
    html,
  });
}