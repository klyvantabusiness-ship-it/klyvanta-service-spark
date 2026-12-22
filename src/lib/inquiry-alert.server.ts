/** Inquiry alerts go to the owner's business inbox through the connected Gmail account. */
export const INQUIRY_ALERT_TO = "klyvanta.business@gmail.com";
const GMAIL_SEND_URL =
  "https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send";

export type InquiryAlert = {
  business: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  appointmentDate?: string | null | undefined;
};

const b64 = (s: string) =>
  btoa(Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join(""));
// Header values must stay on one line, or a visitor could add recipients of their own.
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
const header = (v: string) => {
  const s = oneLine(v);
  return /^[\x20-\x7E]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`;
};
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The alert as an email message; the recipient is always the fixed business inbox. */
export function buildInquiryAlertMessage(alert: InquiryAlert, boundary: string) {
  const text = `Business: ${alert.business}\nName: ${alert.name}\nEmail: ${alert.email}\nPhone: ${alert.phone}\nRequested date: ${alert.appointmentDate ?? "Not specified"}\n\n${alert.message}`;
  const replyTo = oneLine(alert.email);
  const lines = [`To: ${INQUIRY_ALERT_TO}`, "Subject: New ChatBuddy customer inquiry"];
  if (/^[^\s<>,;:"]+@[^\s<>,;:"]+$/.test(replyTo)) lines.push(`Reply-To: ${replyTo}`);
  lines.push(
    `X-Inquiry-From: ${header(alert.name)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    text,
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "",
    escapeHtml(text).replace(/\r?\n/g, "<br>\r\n"),
    `--${boundary}--`,
  );
  return lines.join("\r\n");
}

export async function sendInquiryAlert(alert: InquiryAlert) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!apiKey || !connectionKey) {
    console.error("Inquiry alert not sent: the business inbox is not connected.");
    return { ok: false };
  }
  const raw = b64(buildInquiryAlertMessage(alert, crypto.randomUUID()))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const response = await fetch(GMAIL_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "X-Connection-Api-Key": connectionKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
  });
  if (!response.ok) {
    console.error(`Inquiry alert request failed [${response.status}]: ${await response.text()}`);
    return { ok: false };
  }
  return { ok: true };
}
