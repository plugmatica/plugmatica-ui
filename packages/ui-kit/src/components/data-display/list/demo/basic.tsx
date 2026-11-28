import { Avatar, Badge, Icons, List } from "@plugmatica/ui-kit";
import * as React from "react";

export default function ListBasicDemo() {
  const [selected, setSelected] = React.useState("None yet");
  return (
    <div className="space-y-2">
      <List
        aria-label="Applications"
        density="compact"
        items={[
          { id: "customers", title: "Customer Management", description: "Customer master and relationship management",
            leading: <Avatar alt="" size="sm" shape="square" fallback={<Icons.Users />} />,
            metadata: <Badge variant="secondary">Operations</Badge>,
            trailing: <Icons.ChevronRight aria-hidden="true" />, href: "#pm-list-customers" },
          { id: "documents", title: "Documents", description: "Document management",
            leading: <Avatar alt="" size="sm" shape="square" fallback={<Icons.Files />} />,
            metadata: <Badge variant="secondary">Operations</Badge>,
            trailing: <Icons.ChevronRight aria-hidden="true" />, href: "#pm-list-documents" },
        ]}
        onItemSelect={(item) => setSelected(String(item.title))}
      />
      <p role="status" className="text-sm text-muted-foreground">Selected: {selected}</p>
      <div id="pm-list-customers" className="text-xs text-muted-foreground">Customer Management destination (local demo anchor)</div>
      <div id="pm-list-documents" className="text-xs text-muted-foreground">Documents destination (local demo anchor)</div>
    </div>
  );
}
