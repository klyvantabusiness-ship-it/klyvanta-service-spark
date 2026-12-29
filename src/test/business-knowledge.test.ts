import { describe, it, expect } from "vitest";
import {
  chatInstructions,
  composeKnowledge,
  emptyKnowledge,
  parseKnowledge,
} from "@/lib/business-knowledge";

describe("guided business knowledge", () => {
  it("saves and reloads each section unchanged", () => {
    const sections = {
      ...emptyKnowledge(),
      services: "Roof inspection — $150",
      faqs: "Q: Free estimates?\nA: Yes.",
      guidance: "Keep answers short.",
    };
    expect(parseKnowledge(composeKnowledge(sections))).toEqual(sections);
  });
  it("keeps information saved before sections existed", () => {
    const old = "Services: haircuts $30\nHours: 9-5";
    expect(parseKnowledge(old)).toEqual({ ...emptyKnowledge(), other: old });
    expect(chatInstructions("Shop", old)).toContain(`BUSINESS INFORMATION:\n${old}`);
  });
  it("gives Avxro One the owner's response preferences separately from the facts", () => {
    const text = chatInstructions(
      "Shop",
      composeKnowledge({ ...emptyKnowledge(), services: "Haircut $30", guidance: "Sign off with Cheers!" }),
    );
    const [before, facts] = text.split("BUSINESS INFORMATION:");
    expect(before).toContain("RESPONSE PREFERENCES FROM THE BUSINESS OWNER");
    expect(before).toContain("Sign off with Cheers!");
    expect(facts).toContain("Haircut $30");
    expect(facts).not.toContain("Sign off with Cheers!");
  });
});
