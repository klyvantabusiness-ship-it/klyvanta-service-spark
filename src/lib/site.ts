/** The public address customers' websites load the chatbot from. Change it here if the site moves. */
export const SITE_ORIGIN = "https://klyvanta.work";

/** The one-line install code for a business; the id says which business's chatbot to load. */
export function embedSnippet(businessId: string, origin: string = SITE_ORIGIN): string {
  return `<script src="${origin}/widget.js" data-chatbuddy-id="${businessId}" async></script>`;
}
