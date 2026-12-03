/** Compare three visual variants with independent, working selection. */
import {
  Stack,
  Typography,
  Grid,
  Card,
  Icons,
  NavMenu,
  type NavMenuVariant,
} from "@plugmatica/ui-kit";
import * as React from "react";

const variants: NavMenuVariant[] = ["default", "soft", "pill"];

export default function NavMenuVariantsDemo() {
  const [selected, setSelected] = React.useState<
    Record<NavMenuVariant, string>
  >({
    default: "overview",
    soft: "overview",
    pill: "overview",
  });

  return (
    <Grid layout="auto-fit" minItemWidth={200} gap="lg">
      {variants.map((variant) => (
        <Card key={variant} variant="outline">
          <Stack gap="md">
            <Typography.Text as="h4" size="xs" weight="semibold" color="muted">
              {variant} variant
            </Typography.Text>
            <Stack
              role="navigation"
              aria-label={`${variant} navigation variant`}
            >
              <NavMenu
                variant={variant}
                items={[
                  {
                    id: `${variant}-overview`,
                    label: "Overview",
                    icon: <Icons.Home aria-hidden="true" />,
                    isActive: selected[variant] === "overview",
                    onClick: () =>
                      setSelected((current) => ({
                        ...current,
                        [variant]: "overview",
                      })),
                  },
                  {
                    id: `${variant}-dashboard`,
                    label: "Dashboard",
                    icon: <Icons.LayoutDashboard aria-hidden="true" />,
                    isActive: selected[variant] === "dashboard",
                    onClick: () =>
                      setSelected((current) => ({
                        ...current,
                        [variant]: "dashboard",
                      })),
                  },
                  {
                    id: `${variant}-settings`,
                    label: "Settings",
                    icon: <Icons.Settings aria-hidden="true" />,
                    isActive: selected[variant] === "settings",
                    onClick: () =>
                      setSelected((current) => ({
                        ...current,
                        [variant]: "settings",
                      })),
                  },
                ]}
              />
            </Stack>
            <Typography.Text as="p" aria-live="polite" size="sm" color="muted">
              Active: {selected[variant]}
            </Typography.Text>
          </Stack>
        </Card>
      ))}
    </Grid>
  );
}
