/** Controlled and uncontrolled disclosure at three navigation levels. */
import {
  Stack,
  Typography,
  Card,
  Icons,
  NavMenu,
  type NavMenuItemData,
} from "@plugmatica/ui-kit";
import * as React from "react";

export default function NestedNavMenuDemo() {
  const [projectsOpen, setProjectsOpen] = React.useState(true);
  const [active, setActive] = React.useState("projects/active/tasks");
  const [selected, setSelected] = React.useState("Tasks");
  const leaf = (id: string, label: string): NavMenuItemData => ({
    id,
    label,
    isActive: active === id,
    onClick: () => {
      setActive(id);
      setSelected(label);
    },
  });
  const items: NavMenuItemData[] = [
    leaf("home", "Home"),
    {
      id: "projects",
      label: "Projects",
      icon: <Icons.Folder aria-hidden="true" />,
      open: projectsOpen,
      onOpenChange: setProjectsOpen,
      children: [
        {
          id: "projects/active",
          label: "Active",
          defaultOpen: true,
          children: [
            { ...leaf("projects/active/tasks", "Tasks"), badge: 12 },
            leaf(
              "projects/active/milestones",
              "Milestones and upcoming release checkpoints",
            ),
          ],
        },
        leaf("projects/archived", "Archived"),
      ],
    },
    {
      id: "system",
      label: "System",
      icon: <Icons.Settings aria-hidden="true" />,
      children: [
        leaf("system/permissions", "Permissions"),
        leaf("system/integrations", "Integrations"),
      ],
    },
  ];

  return (
    <Stack width={320}>
      <Card variant="outline">
        <Stack gap="md">
          <Stack role="navigation" aria-label="Project navigation">
            <NavMenu items={items} />
          </Stack>
          <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
            Selected:{" "}
            <Typography.Text weight="semibold" size="sm">
              {selected}
            </Typography.Text>
            {" · "}Projects: {projectsOpen ? "expanded" : "collapsed"}
          </Typography.Text>
        </Stack>
      </Card>
    </Stack>
  );
}
