---
title: Tooltip
category: Overlays
description: A small, concise informative message that appears on hover or focus.
sidebar_position: 1
---

`Tooltip` adds a brief, **non-interactive** hint to a focusable trigger. Use it for icon-only actions and specialist terminology, not for validation errors or information a user must discover before taking action. A tooltip does **not** replace an accessible name: icon-only buttons still require `aria-label` or `aria-labelledby`.

### Usage

Wrap your app or UI section **once** in `TooltipProvider`, then give each `Tooltip` a single ref-forwarding, focusable React element as its child. `Tooltip` uses Radix `Trigger asChild` and does not accept plain text/fragments as triggers.

```tsx
import { Button, Tooltip, TooltipProvider } from "@plugmatica/ui-kit";

export function Help() {
  return (
    <TooltipProvider delayDuration={300} skipDelayDuration={300}>
      <Tooltip content="Review the settings documentation" side="top">
        <Button variant="outlined" aria-label="Settings help">
          Help
        </Button>
      </Tooltip>
    </TooltipProvider>
  );
}
```

The provider controls hover/focus timing, `side`/`align` control preferred placement, and Radix may reposition the content when the viewport is constrained. The high-level `Tooltip` passes Content props to the Radix content primitive; it does **not** expose controlled `open` or other Root props. Set `disabled` to unmount the tooltip wrapper while retaining the child trigger. Empty, null and false `content` values also omit the tooltip, while numeric `0` is valid content.

### Examples

{{ src: "ui/tooltip/demo/basic" title: "Icon actions and keyboard focus" description: "Icon-only library action with an accessible name, a contextual tooltip and visible local state." }}
{{ src: "ui/tooltip/demo/placements" title: "Placement and collision" description: "Try all four requested placements; viewport collision can change the final side." }}
{{ src: "ui/tooltip/demo/disabled" title: "Optional hints and zero content" description: "Toggle tooltip availability without disabling the button; show that numeric zero is meaningful content." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Hover **or keyboard focus** opens the tooltip; pointer exit, blur and Escape dismiss it according to Radix. Test in a mounted React app before release.
- Radix supplies the trigger/tooltip relationship. Never put focusable controls, links, or essential instructions inside `content`; use a Popover/Dialog instead when interaction is required.
- A `disabled` _trigger button_ cannot receive focus; wrap a nearby enabled information button rather than relying on a disabled control to show a message. The `Tooltip` `disabled` prop is unrelated to the child button's disabled state.
- Overlay width is capped by `--pm-tooltip-max-width` and Radix's available width. Long unbroken text wraps; animations are disabled for users requesting reduced motion. The tooltip surface uses the shared UI Kit font independently of host typography.
- Theme roles are mapped through `--pm-tooltip-bg`, `--pm-tooltip-fg`, `--pm-tooltip-border`, `--pm-tooltip-shadow`, `--pm-tooltip-radius`, `--pm-tooltip-padding`, and `--pm-tooltip-z`. Local overrides may be applied to the portal content with `className`; portal content does not inherit custom properties from an arbitrary trigger ancestor.
