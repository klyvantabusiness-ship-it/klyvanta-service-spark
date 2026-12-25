import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
import { handleWhopEvent, verifyWhopWebhook, whopSignature } from "@/lib/whop.server";

// The worked example from Whop's webhook guide.
const secret = "ws_0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const id = "msg_bQPHmO2eBnHYtWWuxAN9K3Xd";
const timestamp = "1786381404";
const body = '{"id":"msg_bQPHmO2eBnHYtWWuxAN9K3Xd","type":"payment.succeeded","api_version":"v1"}';
const signature = "v1,046B11XXOpx7zrQSTM+XYW8FwYZ+NqHCuvMDAF5Wr/A=";
const at = Number(timestamp) * 1000;
const headers = (over: Record<string, string> = {}) =>
  new Headers({
    "webhook-id": id,
    "webhook-timestamp": timestamp,
    "webhook-signature": signature,
    ...over,
  });

describe("Whop notifications", () => {
  it("accepts only notifications signed by Whop", async () => {
    expect(`v1,${await whopSignature(secret, id, timestamp, body)}`).toBe(signature);
    await expect(verifyWhopWebhook(headers(), body, secret, at)).resolves.toMatchObject({
      type: "payment.succeeded",
    });
    await expect(
      verifyWhopWebhook(headers(), body.replace("succeeded", "refunded"), secret, at),
    ).rejects.toThrow();
    await expect(
      verifyWhopWebhook(headers({ "webhook-signature": "v1,AAAA" }), body, secret, at),
    ).rejects.toThrow();
    await expect(verifyWhopWebhook(headers(), body, "ws_wrong", at)).rejects.toThrow();
    await expect(verifyWhopWebhook(headers(), body, "", at)).rejects.toThrow();
  });

  it("refuses a notification replayed more than 5 minutes later", async () => {
    await expect(verifyWhopWebhook(headers(), body, secret, at + 6 * 60 * 1000)).rejects.toThrow();
  });

  it("accepts a notification about a membership Whop does not have, and retries other failures", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "test");
    vi.stubEnv("UDC_WHOP_API_KEY", "test");
    const event = { type: "membership.activated", data: { id: "mem_test123" } };
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));
    await expect(handleWhopEvent(event)).resolves.toBeUndefined();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    await expect(handleWhopEvent(event)).rejects.toThrow();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });
});
