import * as React from "react";
import { Typography, Breadcrumb, Button, Stack } from "@plugmatica/ui-kit";

export default function BreadcrumbCollapsedDemo() {
  const [collapsed, setCollapsed] = React.useState(true);
  const breadcrumbId = React.useId();
  const items = collapsed
    ? [
        { label: "Home", href: "/" },
        { label: "Omitted path", isEllipsis: true },
        { label: "Components", href: "/components" },
        { label: "Breadcrumb", isCurrent: true },
      ]
    : [
        { label: "Home", href: "/" },
        { label: "Workspace", href: "/workspace" },
        { label: "Design system", href: "/workspace/design-system" },
        { label: "Components", href: "/components" },
        { label: "Breadcrumb", isCurrent: true },
      ];

  return (
    <Stack gap="sm" align="start">
      <Breadcrumb id={breadcrumbId} items={items} />
      <Button
        type="button"
        variant="outlined"
        size="sm"
        aria-expanded={!collapsed}
        aria-controls={breadcrumbId}
        onClick={() => setCollapsed((value) => !value)}
      >
        {collapsed ? "Reveal omitted levels" : "Collapse levels"}
      </Button>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {collapsed
          ? "The ellipsis is an intentionally non-interactive placeholder; use the button to reveal the path."
          : "The complete path is restored. Narrow containers may still show responsive overflow. Collapse levels to restore the explicit placeholder."}
      </Typography.Text>
    </Stack>
  );
}
