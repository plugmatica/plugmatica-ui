/** Controlled and uncontrolled disclosure at three navigation levels. */
import { Icons, NavMenu, type NavMenuItemData } from "@plugmatica/ui-kit";
import * as React from "react";

export default function NestedNavMenuDemo() {
  const [projectsOpen, setProjectsOpen] = React.useState(true);
  const [active, setActive] = React.useState("projects/active/tasks");
  const [selected, setSelected] = React.useState("Tasks");
  const leaf = (id: string, label: string): NavMenuItemData => ({
    id, label, isActive: active === id, onClick: () => { setActive(id); setSelected(label); },
  });
  const items: NavMenuItemData[] = [
    leaf("home", "Home"),
    {
      id: "projects", label: "Projects", icon: <Icons.Folder aria-hidden="true" />,
      open: projectsOpen, onOpenChange: setProjectsOpen,
      children: [
        {
          id: "projects/active", label: "Active", defaultOpen: true,
          children: [
            { ...leaf("projects/active/tasks", "Tasks"), badge: 12 },
            leaf("projects/active/milestones", "Milestones and upcoming release checkpoints"),
          ],
        },
        leaf("projects/archived", "Archived"),
      ],
    },
    {
      id: "system", label: "System", icon: <Icons.Settings aria-hidden="true" />,
      children: [leaf("system/permissions", "Permissions"), leaf("system/integrations", "Integrations")],
    },
  ];

  return (
    <div className="w-full max-w-xs rounded-lg border border-border bg-card p-3 text-card-foreground">
      <nav aria-label="Project navigation">
        <NavMenu items={items} />
      </nav>
      <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        Selected: <strong className="text-foreground">{selected}</strong>
        {" · "}Projects: {projectsOpen ? "expanded" : "collapsed"}
      </p>
    </div>
  );
}
