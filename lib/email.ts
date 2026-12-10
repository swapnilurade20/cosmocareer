import nodemailer from "nodemailer";

export type EmailMessage = { to: string | string[]; subject: string; text: string; html?: string; replyTo?: string };

function smtpConfig() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM_EMAIL || user;
  const port = Number(process.env.SMTP_PORT || 465);
  if (!host || !user || !pass || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Hostinger SMTP is not fully configured. Check SMTP_HOST, SMTP_USER, SMTP_PASS and SMTP_FROM_EMAIL.");
  }
  return { host, user, pass, from, port, secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465 };
}

export function escapeEmailHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] ?? char));
}

export async function sendEmail(message: EmailMessage) {
  const config = smtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host, port: config.port, secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 20000,
  });
  try {
    const result = await transporter.sendMail({
      from: config.from, to: message.to, subject: message.subject,
      text: message.text, html: message.html, replyTo: message.replyTo,
    });
    return { messageId: result.messageId };
  } finally {
    transporter.close();
  }
}

export async function sendCosmoEmail(input: { to: string; name?: string; subject: string; heading: string; message: string; actionUrl?: string; actionLabel?: string }) {
  const name = input.name ? `Hello ${input.name},` : "Hello,";
  const safeHeading = escapeEmailHtml(input.heading);
  const safeMessage = escapeEmailHtml(input.message).replace(/\r?\n/g, "<br>");
  const safeName = escapeEmailHtml(name);
  const safeUrl = input.actionUrl && /^https:\/\//i.test(input.actionUrl) ? input.actionUrl : "";
  const button = safeUrl ? `<p style="margin:28px 0"><a href="${escapeEmailHtml(safeUrl)}" style="background:#5145cd;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">${escapeEmailHtml(input.actionLabel || "Open CosmoCareer")}</a></p>` : "";
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033;line-height:1.6"><h2 style="color:#5145cd">CosmoCareer</h2><p>${safeName}</p><h3>${safeHeading}</h3><p>${safeMessage}</p>${button}<p style="font-size:12px;color:#667085">If you did not request this message, you can ignore it.</p></div>`;
  await sendEmail({ to: input.to, subject: input.subject, text: `${name}\n\n${input.heading}\n\n${input.message}${safeUrl ? `\n\n${input.actionLabel || "Open CosmoCareer"}: ${safeUrl}` : ""}`, html });
}

export function appUrl(path: string) {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (!base || !/^https:\/\//i.test(base)) throw new Error("NEXT_PUBLIC_APP_URL must be set to the HTTPS production URL.");
  return new URL(path.startsWith("/") ? path : `/${path}`, base).toString();
}
