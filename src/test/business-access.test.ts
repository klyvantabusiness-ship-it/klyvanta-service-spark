import { afterEach, describe, expect, it, vi } from "vitest";
import { readBusiness } from "@/lib/business.server";
import { DEMO_ID } from "@/lib/chatbuddy";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Public business information", () => {
  it("reads only customer reference fields and never returns owner identifiers", async () => {
    vi.stubEnv("SUPABASE_URL", "https://business-access.example.com");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test_only");
    const business = {
      id: DEMO_ID,
      name: "Example business",
      information: "Open Monday through Friday, 9am to 6pm.",
      is_demo: true,
      is_prospect_demo: false,
      widget_accent_color: "#7c3aed",
    };
    const request = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...business, owner_id: "private-owner-id" }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", request);

    expect(await readBusiness(DEMO_ID)).toEqual(business);
    const url = new URL(String(request.mock.calls[0]![0]));
    expect(url.pathname).toBe("/rest/v1/public_business_info");
    expect(url.searchParams.get("select")).toBe("id,name,information,is_demo,widget_accent_color,is_prospect_demo");
    expect(url.searchParams.get("id")).toBe(`eq.${DEMO_ID}`);
  });
});