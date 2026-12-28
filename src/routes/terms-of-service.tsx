import { LOGO_URL } from "@/lib/logo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { BusinessHours } from "@/components/business-hours";

const title = "Terms of Service | AVXRO ChatBuddy";
const description = "Terms for using AVXRO ChatBuddy, including subscriptions, acceptable use, AI limitations, and customer responsibilities.";

export const Route = createFileRoute("/terms-of-service")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://avxro.com/terms-of-service" }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://avxro.com/terms-of-service" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsOfService,
});

const sections = [
  { id: "acceptance", title: "1. Acceptance of Terms", content: <p>By accessing AVXRO’s website or purchasing or using AVXRO ChatBuddy, you agree to these Terms of Service.</p> },
  { id: "services", title: "2. Description of Services", content: <><p>AVXRO provides AI-powered website chatbot services designed to help businesses:</p><ul><li>Answer customer questions.</li><li>Provide automated responses 24/7.</li><li>Collect customer inquiries and potential leads.</li><li>Receive appointment requests.</li><li>Customize chatbot appearance and responses through business information and settings.</li></ul><p>Features may vary depending on the subscription plan. Appointment requests are not confirmed bookings. Availability is subject to the limitations below.</p></> },
  { id: "payments", title: "3. Subscriptions and Payments", content: <><p>AVXRO offers paid subscription plans. Pricing and included features are displayed on the website, and the amount and billing terms for a purchase are presented at checkout.</p><p>Subscriptions may renew automatically according to the billing terms presented at checkout. Customers are responsible for maintaining accurate payment information.</p><p>AVXRO’s website subscription checkout uses Stripe through Lovable Payments. Customers may also purchase a AVXRO ChatBuddy membership separately through Whop’s subscription checkout and payment services. These are separate sales channels; the billing terms presented by the applicable checkout govern that purchase.</p></> },
  { id: "cancellations", title: "4. Cancellations and Refunds", content: <><p>Customers may cancel their subscriptions through the applicable account or cancellation process. Website Stripe subscriptions can be cancelled through AVXRO’s subscription controls; Whop purchases should be managed through the applicable Whop account process.</p><p>For website Stripe subscriptions, cancellation is scheduled for the end of the current paid billing period, rather than immediately ending that paid period. For Whop purchases, cancellation timing and continued access depend on the applicable membership and checkout terms.</p><p>Refund eligibility depends on the terms presented at the applicable checkout and applicable law. These Terms do not promise a refund or a particular refund amount. Contact AVXRO with questions about your purchase.</p><p>Nothing in these Terms removes rights provided by applicable law.</p></> },
  { id: "use", title: "5. Acceptable Use", content: <><p>Customers agree not to:</p><ul><li>Use ChatBuddy for unlawful activities.</li><li>Submit fraudulent or misleading information.</li><li>Attempt to compromise the platform’s security.</li><li>Use the service to violate another person’s privacy.</li><li>Interfere with the normal operation of AVXRO.</li></ul></> },
  { id: "ai", title: "6. Artificial Intelligence Limitations", content: <><p>ChatBuddy uses artificial intelligence to generate responses. AI-generated responses may occasionally be inaccurate, incomplete, or inappropriate.</p><p>AVXRO does not guarantee that every response will be accurate or error-free. Businesses are responsible for reviewing their chatbot configurations and determining whether generated responses are appropriate for their customers.</p><p>ChatBuddy is not a substitute for professional legal, medical, or financial advice.</p></> },
  { id: "responsibilities", title: "7. Customer Responsibilities", content: <><p>Businesses using ChatBuddy are responsible for:</p><ul><li>Providing accurate business information.</li><li>Reviewing chatbot responses and configurations.</li><li>Obtaining necessary permissions to collect customer information.</li><li>Complying with applicable privacy laws.</li><li>Maintaining appropriate disclosures on their websites.</li></ul></> },
  { id: "availability", title: "8. Service Availability", content: <><p>We aim to provide reliable service but cannot guarantee uninterrupted availability.</p><p>Temporary interruptions may occur because of maintenance, technical issues, or third-party service outages.</p></> },
  { id: "property", title: "9. Intellectual Property", content: <><p>AVXRO retains ownership of its branding and original materials, and its rights in the platform and software. Third-party materials and software remain subject to their respective ownership and license terms. These Terms do not transfer ownership of customer-provided content to AVXRO.</p><p>Customers receive permission to use ChatBuddy according to their subscription and these Terms.</p></> },
  { id: "liability", title: "10. Limitation of Liability", content: <><p>To the maximum extent permitted by applicable law, AVXRO will not be responsible for indirect, incidental, special, or consequential damages arising from the use of its services.</p><p>Nothing in these Terms excludes liability that cannot legally be excluded.</p></> },
  { id: "termination", title: "11. Suspension and Termination", content: <p>AVXRO may suspend or terminate access when necessary due to violations of these Terms, unlawful activity, or misuse of the platform, subject to applicable law.</p> },
  { id: "updates", title: "12. Changes to These Terms", content: <><p>We may update these Terms as our services evolve.</p><p>Updated Terms will be published on this page with a revised effective date.</p></> },
  { id: "contact", title: "13. Contact Information", content: <><p>Business: AVXRO</p><p>Website: <a href="https://avxro.com">https://avxro.com</a></p><p>Email: <a href="mailto:klyvanta.business@gmail.com">klyvanta.business@gmail.com</a></p></> },
];

function TermsOfService() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <Link to="/" className="brand" aria-label="AVXRO ChatBuddy home">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
          <span className="text-sm font-semibold">AVXRO <span className="text-primary">ChatBuddy</span></span>
        </Link>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft size={16} />Back to home</Link>
      </header>
      <main className="py-9 sm:py-12">
        <div className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary"><FileText size={16} />AVXRO policies</div>
        <h1 className="text-4xl leading-tight sm:text-5xl">Terms of Service</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">The terms for using AVXRO ChatBuddy and your responsibilities as a customer.</p>
        <p className="mt-4 text-sm text-muted-foreground">Effective date: December 24, 2026</p>
        <nav aria-label="Terms of Service sections" className="panel mt-7 p-5 sm:p-6">
          <h2 className="text-lg">In these terms</h2>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">{sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="text-primary underline-offset-4 hover:underline">{section.title}</a></li>)}</ul>
        </nav>
        <div className="mt-8 space-y-5">{sections.map((section) => <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="panel scroll-mt-6 p-5 sm:p-8"><h2 id={`${section.id}-heading`} className="text-xl sm:text-2xl">{section.title}</h2><div className="mt-4 space-y-4 break-words text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:mb-2 [&_ul]:list-disc [&_ul]:pl-5">{section.content}</div></section>)}</div>
      </main>
      <footer role="contentinfo" className="flex flex-col gap-5 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <div className="space-y-4"><span>AVXRO ChatBuddy · Helpful conversations. Happy customers.</span><BusinessHours /></div>
        <div className="flex flex-wrap gap-4"><Link to="/" className="hover:text-primary">Home</Link><Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link><Link to="/terms-of-service" className="hover:text-primary">Terms of Service</Link></div>
      </footer>
    </div>
  );
}