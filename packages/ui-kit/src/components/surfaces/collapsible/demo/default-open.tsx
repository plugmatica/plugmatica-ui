import { Button, Collapsible } from "@plugmatica/ui-kit";
import { ChevronDown } from "lucide-react";

export default function CollapsibleDefaultOpenDemo() {
  return (
    <Collapsible
      defaultOpen
      className="w-full max-w-md rounded-lg border p-3"
      trigger={
        <Button variant="text" trailing={<ChevronDown aria-hidden="true" />}>
          Advanced export settings
        </Button>
      }
    >
      <div className="pt-3 text-sm text-muted-foreground">
        This disclosure starts expanded without a controlled React state. Click
        the button to collapse or reopen it. Long names wrap safely:
        customer-export-superlong-identifier-ABCDEFGHIJKLMNOPQRSTUVWXYZ.
      </div>
    </Collapsible>
  );
}
