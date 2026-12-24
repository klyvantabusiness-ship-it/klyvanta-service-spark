import { describe, expect, it } from "vitest";
import { widgetColorSchema, widgetForeground } from "@/lib/widget-colors";

describe("Business-selected chatbot colors", () => {
  it("accepts and normalizes a business's hex accent", () => {
    expect(widgetColorSchema.parse("#2563EB")).toBe("#2563eb");
  });
  it("rejects non-color styling input", () => {
    expect(widgetColorSchema.safeParse("red;background:url(x)").success).toBe(false);
  });
  it("keeps labels readable on dark accents", () => {
    expect(widgetForeground("#000000")).toBe("#ffffff");
  });
  it("keeps labels readable on light accents", () => {
    expect(widgetForeground("#ffffff")).toBe("#000000");
  });
});