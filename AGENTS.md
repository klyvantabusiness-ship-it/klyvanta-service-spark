<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## AVXRO One architecture
- Keep Gateway inference in `src/lib/chat.server.ts`; the `/api/chat` route streams typed Gateway events as newline-delimited UI updates, keeping credentials server-only.
- Public business reads use the read-only `public_business_info` allowlist view and strip unknown fields; full `businesses` reads and edits are owner-scoped under RLS, so ownership identifiers never enter public responses. Inquiries are readable by the admin and the owning business only, and saved conversations are private under RLS.
- Use authenticated user ownership for saved threads and dedicated thread URLs; the public playground is a labeled, unsaved sample preview.
- Use AI Elements for the transcript, markdown, composer, and loading states, with semantic colors in `src/styles.css`.
- Keep external inquiry writes in `src/lib/inquiries.server.ts` using the authorized connector gateway; never expose its credentials or read external inquiries through app-owned business permissions, because the external table has no business ownership column.
- Admin access comes from `user_roles` via `has_role`; admin server functions live in `src/lib/admin.functions.ts` and check the role with the caller's client, because the `/admin` page gate is client-side only.

## Payments
- All Stripe calls go through `createStripeClient` in `src/lib/stripe.server.ts` (connector gateway); the env keys are gateway identifiers, so a direct Stripe client fails.
- The server derives the payment mode from the request host (`requestPaymentsEnv` in `src/lib/payments-env.server.ts`) and the subscriber from the session; never accept either from the browser, or a public visitor could subscribe with a test card.
- Subscription rows are written only by the signature-verified webhook at `src/routes/api/public/payments/webhook.ts` and payment server functions (service role); customers read their own row under RLS.
- Plan levels and feature locks live in `src/lib/plans.ts` and are enforced in the server function as well as the UI; the admin is exempt, and locks stay off where checkout is not available.

## Whop
- Whop reads go through the connector gateway in `src/lib/whop.server.ts`; the connector id, connection key name and product id are constants there, and nothing is granted while they are empty.
- The webhook at `src/routes/api/public/whop/webhook.ts` verifies the signature, then reads the membership back from Whop instead of trusting the payload, because deliveries can arrive out of order.
- Whop rows are linked to an account only on the server by confirmed email (`syncWhopAccess`); the plan level is the higher of the Stripe subscription and Whop (`combinedTier` in `src/lib/plans.ts`), enforced in `callerTier`.

## Inquiry alerts
- Inquiry alerts are sent by `src/lib/inquiry-alert.server.ts` through the connected Gmail account to a fixed recipient constant, with `notifyOwner` as the fallback; the recipient never comes from the browser, so the form cannot be used to mail anyone else.

## Sitemap
- `/sitemap.xml` is built from each route's required `staticData.sitemap` decision (`src/lib/sitemap.ts`); set it on every new route instead of keeping a manual URL list, so private and API routes never get listed by accident.

## Multi-business chatbots
- A business's chatbot is identified only by its business id; `businessChatAllowed` in `src/lib/widget.server.ts` decides on the server from the owner's subscription or Whop rows whether it answers, and `/api/chat`, `captureInquiry`, `/embed/$businessId` and `/api/public/widget/status` all call it, so an unpaid business cannot be used by calling one path directly.
- Outside websites load `public/widget.js`, which shows a launcher and an iframe of `/embed/$businessId`; chat and inquiries stay same-origin inside the iframe, so only the status route needs CORS.
- Widget chats are stored in `widget_conversations`/`widget_messages` by the service role and read by the owning business under RLS; inquiries are readable by the admin and the owning business. Alerts and the external Klyvanta table copy run only for Klyvanta's own (demo) business, because that table has no business column.
- The public address used in install codes is `SITE_ORIGIN` in `src/lib/site.ts`.
- A business's guided setup sections are composed into and parsed from the single `information` text by `src/lib/business-knowledge.ts`, which also builds the chat instructions (`chatInstructions`); keep the format there so the editor and the chatbot never disagree and no schema change is needed.

## Homepage
- Keep the original homepage/workspace layout for visitors and owners; enhance it additively rather than replacing it. Plan prices and feature lists are shown on Pricing only (copy in `src/lib/plan-copy.ts`); Home links there, so the two never disagree.
