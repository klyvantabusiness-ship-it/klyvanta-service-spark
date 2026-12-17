import { afterEach, describe, expect, it, vi } from "vitest";
import { saveExternalInquiry, saveInquiry } from "@/lib/inquiries.server";

const insert = vi.fn();
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert }) },
}));
import { DEMO_ID } from "@/lib/chatbuddy";

const inquiry = {
  businessId: DEMO_ID,
  name: "Alex",
  email: "alex@example.com",
  phone: "5551234567",
  message: "Please contact me.",
  trap: "",
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});
function mockConnection() {
  vi.stubEnv("LOVABLE_API_KEY", "test-only-gateway-key");
  vi.stubEnv("UDC_CHATBUDDY_EXTERNAL_SUPABASE_INQUIRIES_API_KEY", "test-only-connection-key");
}
describe("External inquiry submissions", () => {
  it("saves the four contact fields to the existing Klyvanta table only", async () => {
    mockConnection();
    const request = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", request);
    expect(await saveExternalInquiry(inquiry)).toEqual({ ok: true });
    expect(request).toHaveBeenCalledTimes(1);
    const [url, options] = request.mock.calls[0]!;
    expect(url).toBe("https://connector-gateway.lovable.dev/udc_chatbuddy_external_supabase_inquiries/rest/v1/Klyvanta");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      customer_name: "Alex",
      customer_email: "alex@example.com",
      customer_phone: "5551234567",
      customer_message: "Please contact me.",
      created_at: expect.any(String),
    });
  });
  it("retains appointment dates in the existing message field", async () => {
    mockConnection();
    const request = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", request);
    await saveExternalInquiry({ ...inquiry, appointmentDate: "2026-12-20" });
    expect(JSON.parse(request.mock.calls[0]![1].body).customer_message).toBe(
      "Please contact me.\n\nPreferred appointment date: 2026-12-20",
    );
  });
  it("does not report success when the provider rejects the insert", async () => {
    mockConnection();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Denied", { status: 403 })));
    expect(await saveExternalInquiry(inquiry)).toEqual({ ok: false });
  });
});
describe("Inquiries the owner sees in the app", () => {
  it("still registers the inquiry when the external table rejects it", async () => {
    mockConnection();
    vi.spyOn(console, "error").mockImplementation(() => {});
    insert.mockResolvedValue({ error: null });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Denied", { status: 403 })));
    expect(await saveInquiry("id-1", inquiry)).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({
      id: "id-1",
      business_id: DEMO_ID,
      name: "Alex",
      email: "alex@example.com",
      phone: "5551234567",
      message: "Please contact me.",
      appointment_date: null,
    });
  });
  it("reports failure when the inquiry cannot be stored", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    insert.mockResolvedValue({ error: { message: "down" } });
    expect(await saveInquiry("id-2", inquiry)).toEqual({ ok: false });
  });
});
