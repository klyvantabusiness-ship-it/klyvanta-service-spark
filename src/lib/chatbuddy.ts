import { z } from "zod";
import { DEFAULT_WIDGET_COLOR, widgetColorSchema } from "./widget-colors";
export const DEMO_ID = "00000000-0000-4000-8000-000000000001";
export const businessSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(100),
  information: z.string().trim().min(1).max(20000),
});
export const inquirySchema = z.object({
  businessId: z.uuid(),
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.email("Please enter a valid email.").max(255),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30)
    .regex(/^[+\d\s().-]+$/, "Please enter a valid phone number."),
  message: z.string().trim().min(1, "Please tell us how we can help.").max(3000),
  appointmentDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  trap: z.string().max(200).default(""),
});
/** The home page "Get my free demo" form. */
export const demoRequestSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  company: z.string().trim().min(1, "Please enter your company name.").max(150),
  website: z
    .string()
    .trim()
    .min(4, "Please enter your website address.")
    .max(300)
    .regex(/^[^\s]+\.[^\s]+$/, "Please enter your website address, like yourcompany.com."),
  email: z.email("Please enter a valid email.").max(255),
  trap: z.string().max(200).default(""),
});
/** Blank clears the saved address, so alerts go back to the owner's sign-in email. */
export const notificationEmailSchema = z.union([
  z.literal(""),
  z.email("Please enter a valid email.").max(255),
]);
export const inquiryStatusSchema = z.enum(["new", "contacted", "completed"]);
export type InquiryStatus = z.infer<typeof inquiryStatusSchema>;
export const INQUIRY_STATUSES: { id: InquiryStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "completed", label: "Completed" },
];
export const ADMIN_PAGE_SIZE = 25;
// Strip all fields outside the customer-facing projection, even if a read expands later.
export const publicBusinessSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  information: z.string(),
  is_demo: z.boolean(),
  widget_accent_color: widgetColorSchema.default(DEFAULT_WIDGET_COLOR),
  is_prospect_demo: z.boolean().default(false),
});
export type Business = z.infer<typeof publicBusinessSchema>;
export const pageMeta = (title: string) => ({
  meta: [
    { title: `${title} · Klyvanta ChatBuddy` },
    {
      name: "description",
      content: "A friendly AI customer-service assistant that knows your business.",
    },
    { property: "og:title", content: `${title} · Klyvanta ChatBuddy` },
    { property: "og:description", content: "Better conversations. Happier customers." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
