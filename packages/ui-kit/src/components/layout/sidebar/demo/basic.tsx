import {
  Stack,
  Typography,
  Page,
  Separator,
  Icons,
  Sidebar,
  SidebarInput,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@plugmatica/ui-kit";
import * as React from "react";

type DemoItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: { id: string; label: string }[];
};

const pages: DemoItem[] = [
  { id: "home", label: "Home", icon: <Icons.Home /> },
  { id: "dashboard", label: "Dashboard", icon: <Icons.LayoutDashboard /> },
  {
    id: "resources",
    label: "Resources",
    icon: <Icons.Book />,
    children: [
      { id: "docs", label: "Documentation" },
      { id: "api", label: "API Reference" },
    ],
  },
  { id: "projects", label: "Projects", icon: <Icons.Folder /> },
  { id: "settings", label: "Settings", icon: <Icons.Settings /> },
];

/** Local navigation simulation: destination clicks update the status, not the URL. */
export default function SidebarNavigationDemo() {
  const [selected, setSelected] = React.useState({ id: "home", label: "Home" });
  const [query, setQuery] = React.useState("");
  const needle = query.trim().toLocaleLowerCase();
  const visible = pages.flatMap((item) => {
    const parentMatches = item.label.toLocaleLowerCase().includes(needle);
    const children = parentMatches
      ? item.children
      : item.children?.filter((child) =>
          child.label.toLocaleLowerCase().includes(needle),
        );
    if (!parentMatches && !children?.length) return [];
    return [
      {
        ...item,
        children: children?.map((child) => ({
          ...child,
          isActive: selected.id === child.id,
          onClick: () => setSelected({ id: child.id, label: child.label }),
        })),
        isActive: item.id === selected.id,
        // Hierarchy parents remain NavMenu disclosures, not fake destinations.
        onClick: item.children?.length
          ? undefined
          : () => setSelected({ id: item.id, label: item.label }),
      },
    ];
  });

  return (
    <SidebarProvider height={400}>
      <Sidebar
        variant="inset"
        position="embedded"
        collapsible="icon"
        header={{
          label: "Plugmatica",
          icon: <Icons.PlugZap />,
          children: (
            <SidebarInput
              aria-label="Search navigation"
              placeholder="Search navigation…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          ),
        }}
        navigation={{ ariaLabel: "Demo navigation", items: visible }}
        footer={{
          action: {
            label: "Manage account",
            onClick: () => setSelected({ id: "account", label: "Account" }),
          },
        }}
      />
      <SidebarInset>
        <Stack direction="row" align="center" gap="sm" padding="sm">
          <SidebarTrigger />
          <Typography.Text as="h2" size="lg" weight="semibold">
            {selected.label}
          </Typography.Text>
        </Stack>
        <Separator />
        <Page>
          <Typography.Text as="p" role="status" aria-live="polite">
            Current destination: {selected.label}
          </Typography.Text>
          {query && (
            <Typography.Text as="p" role="status">
              {visible.length
                ? `${visible.length} matching navigation groups/items`
                : "No matching destinations"}
            </Typography.Text>
          )}
          <Typography.Text as="p">
            Select a destination (including a nested Resource), filter the tree,
            or collapse to a rail. These choices update local preview state;
            they do not navigate away from the documentation. At narrow widths
            the trigger opens a Sheet. Focus the trigger or preview, then press
            Ctrl/Cmd+B. The shortcut is scoped to this shell and does not
            interrupt text editing.
          </Typography.Text>
        </Page>
      </SidebarInset>
    </SidebarProvider>
  );
}
