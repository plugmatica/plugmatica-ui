import { Button } from "@plugmatica/ui-kit";
import { Pencil, Settings, Trash2 } from "lucide-react";
import { useState } from "react";

export default function ButtonIconOnlyDemo() {
  const [action, setAction] = useState("Use Tab to focus each named icon button");
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="md"
          shape="circle"
          variant="text"
          leading={<Settings aria-hidden="true" />}
          aria-label="Open settings"
          onClick={() => setAction("Settings requested (local demo)")}
        />
        <Button
          size="md"
          variant="outlined"
          leading={<Pencil aria-hidden="true" />}
          aria-label="Edit item"
          onClick={() => setAction("Edit requested (local demo)")}
        />
        <Button
          size="md"
          shape="circle"
          variant="solid"
          leading={<Trash2 aria-hidden="true" />}
          aria-label="Request item deletion"
          color="destructive"
          onClick={() => setAction("Deletion confirmation requested; nothing was deleted")}
        />
      </div>
      <p role="status" aria-live="polite">{action}</p>
    </div>
  );
}
