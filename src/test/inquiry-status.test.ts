import { describe, expect, it } from "vitest";
import { inquiryStatusSchema } from "@/lib/chatbuddy";

describe("Inquiry status", () => {
  it("allows only new, contacted or completed", () => {
    for (const s of ["new", "contacted", "completed"])
      expect(inquiryStatusSchema.safeParse(s).success).toBe(true);
    for (const s of ["", "done", "New", "archived"])
      expect(inquiryStatusSchema.safeParse(s).success).toBe(false);
  });
});
