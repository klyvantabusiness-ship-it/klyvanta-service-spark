import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { whopGrantsAccess, type WhopMembershipState } from "./plans";

/** The connected Whop account in the connector gateway. */
export const WHOP_CONNECTOR_ID = "udc_whop";
const WHOP_CONNECTION_KEY_ENV = "UDC_WHOP_API_KEY";
/** The Whop product ("Klyvanta ChatBuddy", $99/month) whose members get the AVXRO One plan. */
export const WHOP_PRODUCT_ID = "prod_gmyXhNwZPRq0Z";

const STALE_AFTER_MS = 6 * 60 * 60 * 1000;

type WhopMembership = {
  id: string;
  status: string;
  product_id?: string | null;
  variant_id?: string | null;
  user_id?: string | null;
  member_id?: string | null;
  cancel_at_period_end?: boolean | null;
  current_period_end?: string | null;
};
type WhopMember = { id: string; email?: string | null };

export function whopConfigured(): boolean {
  return (
    !!WHOP_CONNECTOR_ID &&
    !!WHOP_PRODUCT_ID &&
    !!process.env["LOVABLE_API_KEY"] &&
    !!process.env[WHOP_CONNECTION_KEY_ENV]
  );
}

export class WhopRequestError extends Error {
  constructor(readonly status: number) {
    super(`Whop request failed [${status}]`);
  }
}

/** Every Whop read goes through the connector gateway, which holds the real API key. */
async function whopGet<T>(path: string, query?: Record<string, string>): Promise<T> {
  const apiKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env[WHOP_CONNECTION_KEY_ENV];
  if (!WHOP_CONNECTOR_ID || !apiKey || !connectionKey) throw new Error("Whop is not connected");
  const search = query ? `?${new URLSearchParams(query).toString()}` : "";
  const response = await fetch(
    `https://connector-gateway.lovable.dev/${WHOP_CONNECTOR_ID}${path}${search}`,
    { headers: { Authorization: `Bearer ${apiKey}`, "X-Connection-Api-Key": connectionKey } },
  );
  if (!response.ok) {
    const body = await response.text();
    console.error(`Whop request failed [${response.status}]: ${body}`);
    throw new WhopRequestError(response.status);
  }
  return (await response.json()) as T;
}

/** Whop signs `{id}.{timestamp}.{raw body}` with HMAC-SHA256, keyed by the whole `ws_` secret as text. */
export async function whopSignature(
  secret: string,
  id: string,
  timestamp: string,
  body: string,
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${id}.${timestamp}.${body}`),
  );
  return Buffer.from(new Uint8Array(signed)).toString("base64");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export type WhopEvent = { type?: unknown; data?: { id?: unknown } };

/** Returns the event only when the signature is valid and the notification is under 5 minutes old. */
export async function verifyWhopWebhook(
  headers: Headers,
  body: string,
  secret: string,
  now = Date.now(),
): Promise<WhopEvent> {
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signature = headers.get("webhook-signature");
  if (!secret || !id || !timestamp || !signature || !body) throw new Error("Missing signature");
  const age = Math.abs(now / 1000 - Number(timestamp));
  if (!(age <= 300)) throw new Error("Notification too old");
  const expected = await whopSignature(secret, id, timestamp, body);
  const valid = signature
    .split(" ")
    .some((part) => part.startsWith("v1,") && sameText(part.slice(3), expected));
  if (!valid) throw new Error("Invalid signature");
  return JSON.parse(body) as WhopEvent;
}

async function saveMembership(m: WhopMembership, link: { email?: string; userId?: string }) {
  // user_id and email are only written when known, so a later notification never unlinks a customer.
  const { error } = await supabaseAdmin.from("whop_memberships").upsert(
    {
      whop_membership_id: m.id,
      whop_user_id: m.user_id ?? null,
      whop_member_id: m.member_id ?? null,
      product_id: m.product_id ?? "",
      variant_id: m.variant_id ?? null,
      status: m.status,
      cancel_at_period_end: m.cancel_at_period_end ?? false,
      current_period_end: m.current_period_end ?? null,
      updated_at: new Date().toISOString(),
      ...(link.email && { email: link.email }),
      ...(link.userId && { user_id: link.userId }),
    },
    { onConflict: "whop_membership_id" },
  );
  if (error) throw new Error(`Could not save Whop membership: ${error.message}`);
}

/**
 * A notification only says which membership changed. Its state is read back from Whop,
 * so events arriving late or out of order still leave the current status.
 */
export async function handleWhopEvent(event: WhopEvent) {
  const membershipId = event.data?.id;
  if (typeof event.type !== "string" || !event.type.startsWith("membership.")) return;
  if (typeof membershipId !== "string" || !/^mem_[A-Za-z0-9]+$/.test(membershipId)) return;
  if (!whopConfigured()) return;
  let membership: WhopMembership;
  try {
    membership = await whopGet<WhopMembership>(`/memberships/${membershipId}`);
  } catch (e) {
    // A membership Whop does not have (its test notification sends one) grants nothing: accept it
    // so Whop does not keep retrying. Any other failure still asks Whop to deliver again.
    if (e instanceof WhopRequestError && e.status === 404) return;
    throw e;
  }
  if (membership.product_id !== WHOP_PRODUCT_ID) return;
  let email: string | undefined;
  if (membership.member_id && /^mber_[A-Za-z0-9]+$/.test(membership.member_id)) {
    const member = await whopGet<WhopMember>(`/members/${membership.member_id}`);
    email = member.email?.trim().toLowerCase() || undefined;
  }
  await saveMembership(membership, { ...(email && { email }) });
}

/** Looks the customer up on Whop by email and saves their memberships of the product. */
async function findOnWhop(email: string, userId: string) {
  const members = await whopGet<{ data: WhopMember[] }>("/members", { query: email, first: "20" });
  for (const member of members.data) {
    // The search also matches names, so only an exact email match counts.
    if (member.email?.trim().toLowerCase() !== email) continue;
    const list = await whopGet<{ data: WhopMembership[] }>("/memberships", {
      member_id: member.id,
      product_id: WHOP_PRODUCT_ID,
      first: "20",
    });
    for (const m of list.data)
      if (m.product_id === WHOP_PRODUCT_ID) await saveMembership(m, { email, userId });
  }
}

export type WhopAccess = (WhopMembershipState & { cancel_at_period_end: boolean }) | null;

/**
 * Links Whop memberships bought with the caller's confirmed email to their account,
 * re-checks them with Whop when the saved copy is old, and returns the one that grants access.
 */
export async function syncWhopAccess(userId: string): Promise<WhopAccess> {
  const account = await supabaseAdmin.auth.admin.getUserById(userId);
  const user = account.data.user;
  // An unconfirmed email proves nothing about who bought the membership.
  const email = user?.email_confirmed_at ? user.email?.trim().toLowerCase() : undefined;
  const read = () =>
    supabaseAdmin
      .from("whop_memberships")
      .select("whop_membership_id, status, cancel_at_period_end, current_period_end, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(20);
  if (email) {
    await supabaseAdmin
      .from("whop_memberships")
      .update({ user_id: userId })
      .eq("email", email)
      .is("user_id", null);
  }
  let rows = (await read()).data ?? [];
  if (whopConfigured()) {
    try {
      const stale = rows.filter(
        (r) => Date.now() - new Date(r.updated_at).getTime() > STALE_AFTER_MS,
      );
      if (rows.length === 0) {
        if (email) await findOnWhop(email, userId);
      } else {
        for (const row of stale) {
          const m = await whopGet<WhopMembership>(`/memberships/${row.whop_membership_id}`);
          await saveMembership(m, {});
        }
      }
      if (rows.length === 0 || stale.length > 0) rows = (await read()).data ?? [];
    } catch (e) {
      // Whop being unreachable must not lock out a customer whose saved membership is current.
      console.error("Whop refresh failed:", e instanceof Error ? e.message : e);
    }
  }
  const granting = rows.find((r) => whopGrantsAccess(r));
  return granting
    ? {
        status: granting.status,
        current_period_end: granting.current_period_end,
        cancel_at_period_end: granting.cancel_at_period_end,
      }
    : null;
}
