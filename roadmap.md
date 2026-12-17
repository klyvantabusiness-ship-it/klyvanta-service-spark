# Current tasks
- Subscriptions: payments enabled in test mode and the three monthly plans created (starter_monthly $49, growth_monthly $99, professional_monthly $199). Still to build: checkout from each pricing button, saving subscription status, purchase/cancel/plan-change rules. Waiting on the owner's answers (where to save status, what subscribing unlocks, cancellation timing, plan changes, business country).
- Publishing the approved privacy fix was requested for the existing public website; deployment completion is not yet confirmed.
- External copy to public."Klyvanta" is still rejected (403 permission denied for service_role, last seen December 17, 2026); inquiries now save in Lovable Cloud and show in the app regardless. Needs the owner to fix that table's permissions in their separate project.
- Await real business information: the playground uses clearly labeled Bloom & Balance Studio sample content.

# Verified
- Business information privacy: public lookup contains only reference fields; anonymous owner reads are refused, a signed-in customer sees no other owner records, and owner business reads remain available. Real ChatBuddy answer and inquiry-form opening passed; private dashboard accessible; 12 tests and basic security checks passed (December 17, 2026).
- Pricing page: all monthly prices, recommended Growth, navigation, and inactive-payment dialogs checked on desktop and phone; proposed features approved for review, all 11 existing tests passed (December 17, 2026).
- Separate admin sign-in design checked on desktop and phone; visitors and a signed-in customer have no inquiry/admin links, the customer sees Page unavailable at /admin, and the owner's dashboard remains accessible (December 17, 2026).
- Admin dashboard at /admin: signed-out visitors see sign-in only; admin sees all inquiries, status changes persist, filters work, mobile fits. Inquiries are admin-only: a visitor is refused, and a non-admin account reads no rows, cannot change statuses and cannot grant itself admin (checked December 17, 2026).
- Professional, mobile-friendly workspace, business information saving, and website embed code.
- Real AI business-hour and pricing answers; inquiries and appointment requests stored privately.
- Owner notification sent for the test inquiry.
- Separate customer conversation URLs, Cloud persistence across reloads, and private-history access.
- Compilation and five tests passed; lint passed with only existing component-export warnings.
