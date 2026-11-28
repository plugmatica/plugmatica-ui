/** Compare three visual variants with independent, working selection. */
import { Icons, NavMenu, type NavMenuVariant } from "@plugmatica/ui-kit";
import * as React from "react";

const variants: NavMenuVariant[] = ["default", "soft", "pill"];

export default function NavMenuVariantsDemo() {
  const [selected, setSelected] = React.useState<Record<NavMenuVariant, string>>({
    default: "overview", soft: "overview", pill: "overview",
  });

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {variants.map((variant) => (
        <section key={variant} className="min-w-0 rounded-lg border border-border bg-card p-3 text-card-foreground">
          <h4 className="mb-3 text-xs font-semibold uppercase text-muted-foreground">{variant} variant</h4>
          <nav aria-label={`${variant} navigation variant`}>
            <NavMenu
              variant={variant}
              items={[
                { id: `${variant}-overview`, label: "Overview", icon: <Icons.Home aria-hidden="true" />, isActive: selected[variant] === "overview", onClick: () => setSelected((current) => ({ ...current, [variant]: "overview" })) },
                { id: `${variant}-dashboard`, label: "Dashboard", icon: <Icons.LayoutDashboard aria-hidden="true" />, isActive: selected[variant] === "dashboard", onClick: () => setSelected((current) => ({ ...current, [variant]: "dashboard" })) },
                { id: `${variant}-settings`, label: "Settings", icon: <Icons.Settings aria-hidden="true" />, isActive: selected[variant] === "settings", onClick: () => setSelected((current) => ({ ...current, [variant]: "settings" })) },
              ]}
            />
          </nav>
          <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">Active: {selected[variant]}</p>
        </section>
      ))}
    </div>
  );
}
