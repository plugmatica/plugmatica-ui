import * as React from "react";
import {
  Typography,
  Breadcrumb,
  Button,
  HStack,
  Stack,
  UiNavigationProvider,
} from "@plugmatica/ui-kit";

const containerSizes = [
  { label: "Wide", width: 680 },
  { label: "Compact", width: 460 },
  { label: "Narrow", width: 300 },
] as const;

const items = [
  { label: "Home", href: "/" },
  { label: "Customer administration", href: "/customers" },
  { label: "Acme Logistics", href: "/customers/acme-logistics" },
  {
    label: "Operational configuration",
    href: "/customers/acme-logistics/configuration",
  },
  {
    label:
      "International Consolidated Refrigerated Logistics and Distribution Services Limited",
    isCurrent: true,
  },
];

export default function BreadcrumbResponsiveDemo() {
  const [width, setWidth] = React.useState<number>(460);
  const [selectedPath, setSelectedPath] = React.useState<string | null>(null);

  return (
    <Stack align="stretch" fullWidth gap="md">
      <HStack wrap gap="sm">
        {containerSizes.map((size) => (
          <Button
            key={size.label}
            type="button"
            size="sm"
            variant="outlined"
            aria-pressed={width === size.width}
            onClick={() => setWidth(size.width)}
          >
            {size.label} ({size.width}px)
          </Button>
        ))}
      </HStack>
      <Stack width={width} shrink>
        <UiNavigationProvider navigate={(path) => setSelectedPath(path)}>
          <Breadcrumb items={items} />
        </UiNavigationProvider>
      </Stack>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        {selectedPath
          ? `Local navigation preview: ${selectedPath} (the page URL has not changed).`
          : "Change the container width, then open the ellipsis to navigate to an omitted ancestor. Navigation is simulated locally."}
      </Typography.Text>
    </Stack>
  );
}
