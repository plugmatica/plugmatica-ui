Icon-only buttons **must have an accessible name** from `aria-label` or `aria-labelledby`. The icon itself is decorative (`aria-hidden="true"`).

`Button` infers the icon-only geometry when a `leading` or `trailing` icon is provided **without children**; there is no `icon` prop. An icon character passed as a child is text, not an inferred icon-only button.

```tsx
<Button
  variant="text"
  size="md"
  shape="circle"
  leading={<Settings aria-hidden="true" />}
  aria-label="Open settings"
  onClick={openSettings}
/>
```

Tab to each icon button and activate it with Enter or Space. The live announcement below the example reports the local action without claiming a backend operation.
