import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { LOGO_URL } from "@/lib/logo";
import { BusinessHours } from "@/components/business-hours";

const title = "Privacy Policy | Klyvanta ChatBuddy";
const description = "How Klyvanta handles ChatBuddy messages, contact details, inquiries, appointment requests, accounts, and payments.";

export const Route = createFileRoute("/privacy-policy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPolicy,
});

const sections = [
  {
    id: "scope", title: "1. Introduction",
    content: <><p>Klyvanta respects your privacy. This policy explains how we collect, use, store, and share information when you visit our website or use Klyvanta ChatBuddy, including ChatBuddy widgets installed on business websites.</p><p>When you use a chatbot on another business’s website, that business receives the messages and requests associated with its chatbot. Its own privacy notice also applies to how it uses that information. Klyvanta provides the chatbot platform; the business handles its customer relationship.</p><p>[To be confirmed: Klyvanta’s legal business name, address, and applicable controller/processor arrangements.]</p></>,
  },
  {
    id: "collection", title: "2. Information collected",
    content: <><ul><li><strong>Messages:</strong> questions you type, conversation history, and ChatBuddy’s responses.</li><li><strong>Contact details:</strong> names, email addresses, and phone numbers submitted through inquiry or appointment forms.</li><li><strong>Inquiries and appointment requests:</strong> your message, preferred appointment date when provided, submission date, associated business, and request status. An appointment request is not a confirmed booking.</li><li><strong>Business accounts:</strong> sign-in information, business name, services, FAQs, business information, and chatbot settings supplied by account holders.</li><li><strong>Subscription information:</strong> customer and subscription identifiers, selected plan, membership status, and relevant billing-period information received from payment services.</li><li><strong>Visit and technical information:</strong> the usage statistics described below.</li></ul><p>Please do not send passwords, payment-card numbers, government identifiers, or sensitive medical, financial, or other confidential information in chat or inquiry forms.</p></>,
  },
  {
    id: "use", title: "3. How information is used",
    content: <p>We use information to operate Klyvanta ChatBuddy, answer customer questions using the relevant business’s information, help businesses collect potential leads, process appointment requests, maintain saved conversations, provide customer support, improve our services, maintain platform security, operate business accounts, and verify subscriptions. The recipient business determines how to respond to your request.</p>,
  },
  {
    id: "storage", title: "4. Storage and protection",
    content: <><p>Business accounts, saved conversations, website-widget messages, inquiries, appointment requests, and subscription records are stored through Lovable Cloud, which uses Supabase technology. Klyvanta’s own inquiries may also be copied to a separate connected Supabase service. That extra copy does not apply to other businesses’ inquiries.</p><p>Account-based access controls and database row-level access rules are used to restrict access to records. Businesses are intended to access their own records, and Klyvanta administrators can access inquiries for platform administration. These controls are not a guarantee that information can never be accessed without authorization.</p><p>[To be confirmed by Klyvanta: approved security disclosures, storage locations, backup handling, and any additional safeguards. No certification or absolute security guarantee is made by this policy.]</p></>,
  },
  {
    id: "ai", title: "5. Third-party AI processing",
    content: <><p>ChatBuddy sends chat messages, relevant conversation history, and the business reference information needed to answer questions through Lovable’s AI Gateway. The current integration requests an OpenAI model. Any personal information you include in those messages may therefore be processed by Lovable and the AI provider to generate a response.</p><p>AI responses may be inaccurate. Do not rely on ChatBuddy to make important legal, medical, financial, or insurance decisions.</p><p>[To be confirmed: the AI services’ retention settings, processing locations, and contractual data-use arrangements applicable to Klyvanta. This policy does not promise zero retention or that submitted information is never used for model improvement.] See <a href="https://lovable.dev/privacy">Lovable’s privacy policy</a> and <a href="https://developers.openai.com/api/docs/guides/your-data?popup=false">OpenAI’s API data controls</a>.</p></>,
  },
  {
    id: "payments", title: "6. Stripe and Whop payments",
    content: <><p><strong>Stripe:</strong> Klyvanta’s website subscription checkout uses Stripe through Lovable Payments. Payment details entered into the Stripe checkout are handled by Stripe. Klyvanta receives subscription and customer identifiers, plan and status information, and billing-period details to manage access; its application subscription records do not store full payment-card numbers.</p><p><strong>Whop:</strong> customers may separately purchase Klyvanta ChatBuddy through Whop’s checkout and membership service. Whop handles payment information for that checkout. Klyvanta checks membership information, including the purchase email and membership status, to link qualifying access to a website account. Whop and the website’s Stripe checkout are separate sales channels; a Whop purchase is not processed by Klyvanta’s website Stripe integration.</p><p>Each service’s own policies govern its processing, payment credentials, and records. See <a href="https://stripe.com/privacy">Stripe’s privacy policy</a>, <a href="https://whop.com/privacy/">Whop’s privacy policy</a>, and <a href="https://whop.com/buyer-terms/">Whop’s buyer terms</a>.</p></>,
  },
  {
    id: "sharing", title: "7. Information sharing and other services",
    content: <><p>We do not sell personal information. Information may be shared with service providers, when legally required, or when necessary to operate and protect our services.</p><p>Messages and requests are made available to the relevant business. Klyvanta uses hosting, account, storage, AI, payment, and notification services to operate ChatBuddy. Klyvanta’s own inquiry notifications may include submitted contact details, messages, and requested appointment dates, delivered through its connected Gmail account or Lovable’s owner-notification service. Other businesses currently receive inquiries in their workspace rather than through that Gmail notification path.</p><p>Google and Lovable are offered as sign-in services. Sign-in providers process the information needed to authenticate you and provide account information to the site. The site also loads fonts from Google Fonts, which involves your browser contacting Google. See <a href="https://policies.google.com/privacy?hl=en-US">Google’s privacy policy</a> and <a href="https://lovable.dev/privacy">Lovable’s privacy policy</a>.</p><p>Information may need to be disclosed when required by applicable law. [To be confirmed: Klyvanta’s policies on other disclosures, business transfers, other sharing of personal information, and international transfer arrangements.]</p></>,
  },
  {
    id: "analytics", title: "8. Visitor analytics and browser storage",
    content: <><p>Lovable’s visitor analytics uses no cookies, stores nothing on your device, does not keep IP addresses, and does not identify visitors. It records pages visited, where visitors came from, country, browser, operating system and device type, time on page, page-loading performance, errors, and clicks on buttons and links.</p><p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal. We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn’t identify you.</p><p>Detailed analytics data is kept for 90 days and daily summaries for a year. Lovable collects this data for us. <a href="https://lovable.dev/privacy">Lovable’s privacy policy</a> explains how it handles it.</p><p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p><p>Separate from analytics, the site uses browser storage to maintain account sessions. Website widgets use session storage for the conversation identifier and chat history so the conversation can continue during the browser session. Clearing browser storage does not delete saved server records. Payment and sign-in services may use their own cookies or storage under their policies.</p></>,
  },
  {
    id: "retention", title: "9. Retention and deletion requests",
    content: <><p>We retain information for as long as reasonably necessary for business operations, service delivery, and legal obligations.</p><p>Saved conversations, widget messages, inquiries, account information, subscription records, and notification copies may remain in their respective services after you close the page or stop using ChatBuddy. The public sample preview does not save a customer conversation to the platform’s conversation tables, but messages still go through AI processing, and submitted inquiries are saved.</p><p>[To be confirmed: retention periods and deletion procedures for conversations, inquiries, appointment requests, accounts, payment records, email copies, external storage, and backups.] The analytics periods above apply only to Lovable’s visitor analytics, not to customer records.</p><p>To request access or deletion, use the contact details below and identify the business chatbot involved and the information you want reviewed. Do not send sensitive identification documents in chat. Requests may require identity verification and may be subject to applicable legal recordkeeping requirements. Deletion from Klyvanta does not automatically delete records separately held by a recipient business, Stripe, Whop, or other services; contact those organizations as appropriate.</p></>,
  },
  {
    id: "rights", title: "10. Your privacy rights",
    content: <><p>Depending on where you live and the laws applicable to the processing, you may have rights to access, correct, delete, or obtain a copy of personal information; restrict or object to certain processing; withdraw consent where processing relies on it; or opt out of certain sale, sharing, or targeted advertising practices. Some laws also provide complaint or appeal rights, including contacting a relevant privacy regulator. These rights are subject to applicable conditions and exceptions.</p><p>For information submitted to another business’s chatbot, you can also contact that business directly. [To be confirmed: applicable jurisdictions, legal bases where required, rights-request procedures, and any required representative or appeal contact.]</p></>,
  },
  {
    id: "children", title: "11. Children’s privacy and policy updates",
    content: <><p>Our services are not intended to knowingly collect personal information from children under 13. ChatBuddy is a business customer-service platform. Parents or guardians who believe a child has submitted personal information should contact Klyvanta and identify the relevant chatbot so the information can be reviewed. [To be confirmed: Klyvanta’s procedure for reviewing and deleting children’s information.]</p><p>Klyvanta may update this policy as its services or practices change. Revisions will be posted on this page with an updated date. Additional notice will be provided where required by applicable law.</p></>,
  },
  {
    id: "contact", title: "12. Contact Klyvanta",
    content: <><p>Business: Klyvanta</p><p>Website: <a href="https://klyvanta.work">klyvanta.work</a></p><p>For general questions, use “Leave an inquiry” in Klyvanta’s ChatBuddy on the <Link to="/">home page</Link>.</p><p>Privacy and deletion contact: <a href="mailto:klyvanta.business@gmail.com">klyvanta.business@gmail.com</a></p><p>Mailing address: [Business mailing address to be confirmed.]</p></>,
  },
];

function PrivacyPolicy() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <Link to="/" className="brand" aria-label="Klyvanta ChatBuddy home">
          <img src={LOGO_URL} alt="" className="h-9 w-9" />
          <span className="text-sm font-semibold">Klyvanta <span className="text-primary">ChatBuddy</span></span>
        </Link>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft size={16} />Back to home</Link>
      </header>
      <main className="py-9 sm:py-12">
        <div className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary"><FileText size={16} />Klyvanta policies</div>
        <h1 className="text-4xl leading-tight sm:text-5xl">Privacy Policy</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">A clear guide to the information shared with ChatBuddy and the services that help us operate it.</p>
        <p className="mt-4 text-sm text-muted-foreground">Effective date: December 24, 2026 · Last updated: December 25, 2026</p>
        <div className="panel mt-7 p-5 text-sm leading-6 text-muted-foreground"><strong className="text-foreground">Owner review needed.</strong> Bracketed items identify information Klyvanta has not yet confirmed. They are not finalized policies or guarantees.</div>
        <nav aria-label="Privacy Policy sections" className="panel mt-6 p-5 sm:p-6">
          <h2 className="text-lg">In this policy</h2>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">{sections.map((section) => <li key={section.id}><a href={`#${section.id}`} className="text-primary underline-offset-4 hover:underline">{section.title}</a></li>)}</ul>
        </nav>
        <div className="mt-8 space-y-5">{sections.map((section) => <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="panel scroll-mt-6 p-5 sm:p-8"><h2 id={`${section.id}-heading`} className="text-xl sm:text-2xl">{section.title}</h2><div className="mt-4 space-y-4 break-words text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_li]:mb-2 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:pl-5">{section.content}</div></section>)}</div>
      </main>
      <footer role="contentinfo" className="flex flex-col gap-5 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
        <div className="space-y-4"><span>Klyvanta ChatBuddy · Helpful conversations. Happy customers.</span><BusinessHours /></div>
        <div className="flex flex-wrap gap-4"><Link to="/" className="hover:text-primary">Home</Link><Link to="/privacy-policy" className="hover:text-primary">Privacy Policy</Link><Link to="/terms-of-service" className="hover:text-primary">Terms of Service</Link></div>
      </footer>
    </div>
  );
}