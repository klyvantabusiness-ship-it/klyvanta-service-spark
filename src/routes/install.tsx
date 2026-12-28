import { LOGO_URL } from "@/lib/logo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { embedSnippet } from "@/lib/site";

const title = "Install ChatBuddy on your website | AVXRO ChatBuddy";
const description =
  "Step-by-step instructions for adding your AVXRO ChatBuddy chatbot to a WordPress, Wix, Squarespace, or Shopify website.";
export const Route = createFileRoute("/install")({
  staticData: { sitemap: true },
  head: () => ({
    links: [{ rel: "canonical", href: "https://avxro.com/install" }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://avxro.com/install" },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Install,
});

const platforms: { name: string; needs: string; steps: string[] }[] = [
  {
    name: "WordPress",
    needs:
      "Works on self-hosted WordPress. On WordPress.com you need a plan that allows plugins.",
    steps: [
      "In your WordPress admin, go to Plugins → Add New and install a header-and-footer code plugin such as WPCode.",
      "Open the plugin’s Header & Footer settings.",
      "Paste your install code into the Footer box.",
      "Save, then open your website in a new tab.",
    ],
  },
  {
    name: "Wix",
    needs: "Your Wix site must be published and have its own connected domain.",
    steps: [
      "In your site’s dashboard, go to Settings → Custom Code.",
      "Click + Add Custom Code and paste your install code.",
      "Give it a name such as “ChatBuddy”, and choose All pages.",
      "Under Place Code in, choose Body – end, then click Apply.",
    ],
  },
  {
    name: "Squarespace",
    needs: "Code injection is available on Squarespace’s Core, Plus, and Advanced plans.",
    steps: [
      "Open the Code Injection panel: Website → Pages → Custom Code → Code Injection.",
      "Paste your install code into the Footer box.",
      "Click Save, then open your website in a new tab.",
    ],
  },
  {
    name: "Shopify",
    needs: "Editing theme code changes your live store, so duplicate your theme first as a backup.",
    steps: [
      "In your Shopify admin, go to Online Store → Themes.",
      "Next to your current theme, click the … menu and choose Edit code.",
      "Open the file named theme.liquid.",
      "Paste your install code on its own line just above </body> near the bottom, then click Save.",
    ],
  },
];

function Install() {
  return (
    <div className="mx-auto max-w-3xl p-5 sm:p-8">
      <div className="flex items-center justify-between">
        <Link to="/" className="brand">
          <img src={LOGO_URL} alt="" width={40} height={40} className="size-10 shrink-0 object-contain" />
          <div className="text-sm font-semibold">
            AVXRO <span className="text-primary">ChatBuddy</span>
          </div>
        </Link>
        <Link to="/" search={{ section: "embed" }} className="text-xs text-muted-foreground">
          <ArrowLeft size={12} className="mr-1 inline" />
          Website widget
        </Link>
      </div>
      <h1 className="section-heading mt-10">Install ChatBuddy on your website</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your chatbot is added with one line of code. Once it’s in place, a chat button in
        your chosen color appears in the bottom corner of every page, and customers can ask questions, leave an
        inquiry, or request an appointment.
      </p>

      <section className="panel mt-8 p-6">
        <h2 className="text-lg font-bold">Before you start</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">
          <li>
            Sign in to your AVXRO workspace and add your services, prices, hours and common
            questions under <strong>Business knowledge</strong>.
          </li>
          <li>
            Make sure your Growth or Professional plan (or your Whop membership) is active. The
            chatbot only appears on your website while it is.
          </li>
          <li>
            Open <strong>Website widget</strong> and copy your install code. It looks like this, with your business’s own ID:
          </li>
        </ol>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-muted p-3 text-xs">
          <code>{embedSnippet("YOUR-BUSINESS-ID")}</code>
        </pre>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Each business has its own code. Use only the one from your workspace.
        </p>
      </section>

      {platforms.map((p) => (
        <section key={p.name} className="panel mt-5 p-6" aria-labelledby={`install-${p.name}`}>
          <h2 id={`install-${p.name}`} className="text-lg font-bold">
            {p.name}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{p.needs}</p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6">
            {p.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>
      ))}

      <section className="panel mt-5 p-6">
        <h2 className="text-lg font-bold">Any other website</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Paste your install code just before the closing <code>&lt;/body&gt;</code> tag on every
          page where the chat should appear.
        </p>
        <h2 className="mt-7 text-lg font-bold">If the chat button doesn’t appear</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>Check that your plan is active on the Pricing page.</li>
          <li>Check that the whole code was pasted, including your business ID.</li>
          <li>Publish or save your website, then refresh the page.</li>
          <li>Menu names on these platforms change from time to time; look for “custom code” or “code injection” in your site’s settings.</li>
        </ul>
        <Button asChild className="mt-6">
          <Link to="/pricing">View plans</Link>
        </Button>
      </section>
    </div>
  );
}
