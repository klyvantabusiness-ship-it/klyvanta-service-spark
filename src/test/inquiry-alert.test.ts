import { describe, expect, it } from "vitest";
import { INQUIRY_ALERT_TO, buildInquiryAlertMessage } from "@/lib/inquiry-alert.server";

const base = {
  business: "Klyvanta",
  name: "Dana Reyes",
  email: "dana@example.com",
  phone: "555-0100",
  message: "Do you offer setup help?",
};

describe("inquiry alert email", () => {
  it("goes to the owner's business inbox with the customer as the reply address", () => {
    const headers = buildInquiryAlertMessage(base, "b").split("\r\n\r\n")[0];
    expect(INQUIRY_ALERT_TO).toBe("klyvanta.business@gmail.com");
    expect(headers).toContain("To: klyvanta.business@gmail.com");
    expect(headers).toContain("Reply-To: dana@example.com");
  });

  it("never lets a visitor add recipients through the form", () => {
    const headers = buildInquiryAlertMessage(
      { ...base, name: "Dana\r\nBcc: thief@example.com", email: "a@b.co\r\nCc: thief@example.com" },
      "b",
    ).split("\r\n\r\n")[0] ?? "";
    expect(headers.split("\r\n").filter((l) => /^(To|Cc|Bcc):/i.test(l))).toEqual([
      "To: klyvanta.business@gmail.com",
    ]);
  });
});
