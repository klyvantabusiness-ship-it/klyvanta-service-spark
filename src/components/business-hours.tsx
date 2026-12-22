export function BusinessHours() {
  return (
    <div className="space-y-2">
      <p className="font-medium text-foreground">Business hours · Eastern Time (ET)</p>
      <dl className="grid max-w-sm grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
        <dt>Monday–Friday</dt><dd>9:00 AM – 6:00 PM</dd>
        <dt>Saturday</dt><dd>10:00 AM – 2:00 PM</dd>
        <dt>Sunday</dt><dd>Closed</dd>
      </dl>
      <p className="leading-5">Klyvanta ChatBuddy is available 24/7, even outside regular business hours.</p>
    </div>
  );
}