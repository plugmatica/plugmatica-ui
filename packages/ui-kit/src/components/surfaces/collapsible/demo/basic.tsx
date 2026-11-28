import * as React from "react";
import { Button, Collapsible } from "@plugmatica/ui-kit";
import { ChevronsUpDown } from "lucide-react";

export default function CollapsibleControlledDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="w-full max-w-md space-y-2">
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        trigger={
          <Button variant="text" size="sm" trailing={<ChevronsUpDown aria-hidden="true" />}>
            {open ? "Hide starred repositories" : "Show starred repositories"}
          </Button>
        }
      >
        <ul className="space-y-2 pt-2 text-sm">
          <li className="rounded-md border px-3 py-2">@radix-ui/primitives</li>
          <li className="rounded-md border px-3 py-2">@radix-ui/react-collapsible</li>
          <li className="rounded-md border px-3 py-2">@stitches/react</li>
        </ul>
      </Collapsible>
      <p role="status" className="text-sm text-muted-foreground">
        {open ? "Three repositories are visible." : "Repository details are hidden."}
      </p>
    </div>
  );
}
