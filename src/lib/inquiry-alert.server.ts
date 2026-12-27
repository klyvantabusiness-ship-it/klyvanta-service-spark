/** Alerts are sent through the connected Klyvanta Gmail account; this is also Klyvanta's own inbox. */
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
  /** Where the owner opens this inquiry in their workspace. */
  link?: string | undefined;
};

type Mail = { to: string; subject: string; replyTo?: string; fromName?: string; text: string };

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
const ADDRESS = /^[^\s<>,;:"]+@[^\s<>,;:"]+$/;
export const isEmailAddress = (v: string) => v.length <= 255 && ADDRESS.test(v);

/**
 * Who gets a business's lead alert. Klyvanta's own chatbot and prospect demos always alert Klyvanta;
 * every other business alerts the address its owner saved in Settings, or the owner's sign-in email.
 * Nothing here comes from the visitor's browser.
 */
export function alertRecipient(input: {
  isDemo: boolean;
  isProspectDemo: boolean;
  notificationEmail: string | null | undefined;
  ownerEmail: string | null | undefined;
}): string | null {
  if (input.isDemo || input.isProspectDemo) return INQUIRY_ALERT_TO;
  const chosen = oneLine(input.notificationEmail ?? "") || oneLine(input.ownerEmail ?? "");
  return isEmailAddress(chosen) ? chosen : null;
}

function buildMessage(mail: Mail, boundary: string) {
  if (!isEmailAddress(mail.to)) throw new Error("Alert recipient is not a valid address.");
  const replyTo = oneLine(mail.replyTo ?? "");
  const lines = [`To: ${mail.to}`, `Subject: ${header(mail.subject)}`];
  if (ADDRESS.test(replyTo)) lines.push(`Reply-To: ${replyTo}`);
  if (mail.fromName) lines.push(`X-Inquiry-From: ${header(mail.fromName)}`);
  lines.push(
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    mail.text,
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "",
    escapeHtml(mail.text).replace(/\r?\n/g, "<br>\r\n"),
    `--${boundary}--`,
  );
  return lines.join("\r\n");
}

export function inquiryAlertText(alert: InquiryAlert) {
  return `Business: ${alert.business}\nName: ${alert.name}\nEmail: ${alert.email}\nPhone: ${alert.phone}\nPreferred date: ${alert.appointmentDate ?? "Not specified"}\n\n${alert.message}${alert.link ? `\n\nOpen this inquiry: ${alert.link}` : ""}`;
}

/** The alert as an email message. Without a recipient it goes to Klyvanta's own inbox. */
export function buildInquiryAlertMessage(
  alert: InquiryAlert,
  boundary: string,
  to: string = INQUIRY_ALERT_TO,
) {
  return buildMessage(
    {
      to,
      subject: alert.appointmentDate
        ? "New ChatBuddy appointment request"
        : "New ChatBuddy customer inquiry",
      replyTo: alert.email,
      fromName: alert.name,
      text: inquiryAlertText(alert),
    },
    boundary,
  );
}

async function sendRaw(message: string) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!apiKey || !connectionKey) {
    console.error("Alert not sent: the Klyvanta inbox is not connected.");
    return { ok: false };
  }
  const raw = b64(message).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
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
    console.error(`Alert request failed [${response.status}]: ${await response.text()}`);
    return { ok: false };
  }
  return { ok: true };
}

export async function sendInquiryAlert(alert: InquiryAlert, to: string = INQUIRY_ALERT_TO) {
  return sendRaw(buildInquiryAlertMessage(alert, crypto.randomUUID(), to));
}

/** A plain notice to Klyvanta's own inbox (for example a free demo request). */
export async function sendKlyvantaNotice(subject: string, text: string, replyTo?: string) {
  return sendRaw(
    buildMessage(
      { to: INQUIRY_ALERT_TO, subject, text, ...(replyTo ? { replyTo } : {}) },
      crypto.randomUUID(),
    ),
  );
}
