import { describe, it, expect } from "vitest";
import { businessSchema, inquirySchema, DEMO_ID } from "@/lib/chatbuddy";
describe("AVXRO One customer information", () => {
  it("captures name, phone, email and inquiry", () => {
    expect(
      inquirySchema.safeParse({
        businessId: DEMO_ID,
        name: "Alex",
        phone: "+1 555 123 4567",
        email: "alex@example.com",
        message: "I would like a consultation.",
      }).success,
    ).toBe(true);
  });
  it("rejects invalid customer contact details", () => {
    expect(
      inquirySchema.safeParse({
        businessId: DEMO_ID,
        name: "",
        phone: "abc",
        email: "not an email",
        message: "Hello",
      }).success,
    ).toBe(false);
  });
  it("requires business information for grounded answers", () => {
    expect(businessSchema.safeParse({ name: "Example business", information: "" }).success).toBe(
      false,
    );
  });
  it("captures an appointment request with customer details", () => {
    expect(
      inquirySchema.parse({
        businessId: DEMO_ID,
        name: "Alex",
        phone: "5551234567",
        email: "alex@example.com",
        message: "Massage appointment request",
        appointmentDate: "2026-12-20",
      }).appointmentDate,
    ).toBe("2026-12-20");
  });
});
