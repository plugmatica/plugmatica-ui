import { Button, Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const channels = [
  { key: "email", title: "Email" },
  { key: "sms", title: "SMS" },
  { key: "push", title: "Push notifications" },
];

export default function TransferControlledDemo() {
  const [enabled, setEnabled] = React.useState<string[]>(["email"]);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outlined" onClick={() => setEnabled([])}>Clear all</Button>
        <Button size="sm" variant="outlined" onClick={() => setEnabled(channels.map((channel) => channel.key))}>Select all</Button>
      </div>
      <Transfer dataSource={channels} value={enabled} onValueChange={setEnabled}
        titles={["Available channels", "Subscribed channels"]} />
      <output className="text-sm text-muted-foreground" aria-live="polite">
        Controlled value: {JSON.stringify(enabled)}
      </output>
    </div>
  );
}
