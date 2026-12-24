import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { saveWidgetColor } from "@/lib/widget.functions";
import { DEFAULT_WIDGET_COLOR, widgetColorSchema, widgetForeground } from "@/lib/widget-colors";
import { Button } from "@/components/ui/button";

export function WidgetColorSettings({ businessId, initialColor }: { businessId: string; initialColor: string }) {
  const [color, setColor] = useState(initialColor);
  const qc = useQueryClient();
  const save = useServerFn(saveWidgetColor);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await Promise.all([qc.invalidateQueries({ queryKey: ["my-businesses"] }), qc.invalidateQueries({ queryKey: ["business", businessId] }), qc.invalidateQueries({ queryKey: ["widget-business", businessId] })]);
    },
  });
  const valid = widgetColorSchema.safeParse(color);
  const preview = valid.success ? valid.data : DEFAULT_WIDGET_COLOR;
  return (
    <form className="mt-6 rounded-xl border border-border p-5" onSubmit={(event) => { event.preventDefault(); if (valid.success) mutation.mutate({ data: { businessId, color: valid.data } }); }}>
      <h3 className="font-semibold">Match your website’s colors</h3>
      <p className="mt-2 text-sm text-muted-foreground">Choose the accent for your chat button and chatbot. Your install code stays the same; reload your website after saving.</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="grid gap-2 text-sm">Chatbot accent color<input aria-label="Chatbot accent color" type="color" value={preview} onChange={(e) => { setColor(e.target.value); mutation.reset(); }} className="h-11 w-14 cursor-pointer rounded border border-border bg-background" /></label>
        <label className="grid gap-2 text-sm">Hex color<input aria-label="Hex color" value={color} maxLength={7} onChange={(e) => { setColor(e.target.value); mutation.reset(); }} className="h-11 w-32 rounded border border-border bg-background px-3 text-foreground" /></label>
        <div aria-label="Chatbot color preview" className="flex h-11 items-center rounded-full px-5 text-sm font-medium" style={{ backgroundColor: preview, color: widgetForeground(preview) }}>Chat with us</div>
      </div>
      {!valid.success && <p role="alert" className="mt-3 text-sm text-destructive">Use a six-digit hex color, such as #2563eb.</p>}
      <Button type="submit" className="mt-4" disabled={!valid.success || mutation.isPending}>{mutation.isPending ? "Saving color…" : "Save chatbot color"}</Button>
      {mutation.isSuccess && <p role="status" className="mt-3 text-sm text-success">Chatbot color saved.</p>}
      {mutation.isError && <p role="alert" className="mt-3 text-sm text-destructive">{mutation.error.message}</p>}
    </form>
  );
}