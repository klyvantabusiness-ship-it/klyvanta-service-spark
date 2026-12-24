import { z } from "zod";

export const DEFAULT_WIDGET_COLOR = "#7c3aed";
export const widgetColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex color, such as #2563eb.").transform((color) => color.toLowerCase());

/** Pick the higher-contrast label color for any business-selected background. */
export function widgetForeground(color: string) {
  const normalized = widgetColorSchema.parse(color);
  const channels = [1, 3, 5].map((start) => {
    const channel = parseInt(normalized.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = (channels[0] ?? 0) * 0.2126 + (channels[1] ?? 0) * 0.7152 + (channels[2] ?? 0) * 0.0722;
  return luminance > 0.179 ? "#000000" : "#ffffff";
}