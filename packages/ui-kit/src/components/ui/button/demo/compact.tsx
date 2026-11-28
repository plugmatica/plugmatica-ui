import { Button } from "@plugmatica/ui-kit";
import { Bell, Command, Settings } from "lucide-react";
import { useState } from "react";

export default function ButtonCompactDemo() {
  const [message, setMessage] = useState("Choose a compact toolbar action");
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-2 rounded-md border p-2">
        <Button
          variant="text"
          size="sm"
          density="compact"
          shape="circle"
          iconSize="lg"
          leading={<Command aria-hidden="true" />}
          aria-label="Open command menu (demo)"
          onClick={() => setMessage("Command menu requested (local demo)")}
        />
        <Button
          variant="text"
          size="sm"
          density="compact"
          shape="circle"
          iconSize="lg"
          leading={<Bell aria-hidden="true" />}
          aria-label="Check notifications"
          onClick={() => setMessage("No new notifications (local demo)")}
        />
        <Button
          variant="outlined"
          size="sm"
          density="compact"
          iconSize="md"
          leading={<Settings aria-hidden="true" />}
          onClick={() => setMessage("Plugin settings requested (local demo)")}
        >
          Plugin settings
        </Button>
      </div>
      <p role="status" aria-live="polite">{message}</p>
    </div>
  );
}
