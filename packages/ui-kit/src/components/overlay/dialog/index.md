---
title: Dialog
category: Overlays
description: Centered modal confirmations and compact blocking decisions.
sidebar_position: 1
---

Dialogs are modal windows used to focus the user's attention on a specific task or information.

### When to use

- To request confirmation for a destructive or irreversible action.
- For compact one-shot decisions that intentionally block the current task.
- For short security-sensitive acknowledgement flows where focus must remain on one decision.

Do **not** use a centered Dialog for persistent entity create/edit forms. Use a right-hand `Sheet` so authoring has one consistent Plugmatica interaction model and can scale without changing container.

### Examples

{{ src: "overlay/dialog/demo/basic" title: "Basic Dialog" description: "A minimal blocking decision with a working, locally simulated publish result." }}
{{ src: "overlay/dialog/demo/sizes" title: "Dialog sizes" description: "Compare sm, md, lg and xl widths with narrow-screen constraints and observable completion feedback." }}
{{ src: "overlay/dialog/demo/select-in-dialog" title: "Select inside dialog" description: "Change a controlled Select in a Dialog and observe the recorded local reason; verify nested portal focus and stacking." }}
{{ src: "overlay/dialog/demo/destructive" title: "Destructive Action" description: "Distinguish cancel from a destructive confirmation, with an explicitly local, observable result." }}
{{ src: "overlay/dialog/demo/controlled" title: "Controlled dialog" description: "Compare a non-dismissive Preview action with a controlled Confirm transition and visible result." }}
{{ src: "overlay/dialog/demo/long-content" title: "Long content and zoom" description: "Scroll many review rows and reach the footer on narrow or short viewports and at high zoom." }}

### Ordered footer actions

Declare footer actions as one explicit array. **Array order is the visible and keyboard order**, including when extra actions are placed between standard actions. Dialog never inserts an implicit Save, Cancel, or Delete button. The standard keys `cancel`, `save`, `close`, and `delete` supply their common translation and semantic appearance; other keys require `label`.

```tsx
<Dialog
  extension="users-access.roles-dialog"
  open={open}
  onOpenChange={setOpen}
  title="Edit roles"
  actions={[
    { key: "cancel", disabled: saving },
    { key: "preview", label: "Preview", variant: "outlined" },
    { key: "save", loading: saving, disabled: !valid },
    { key: "audit", label: "View audit", variant: "text" },
  ]}
  onAction={({ key }) => {
    if (key === "preview") return preview();
    if (key === "save") return save();
    if (key === "audit") return showAudit();
  }}
/>
```

Cancel and Close request `onOpenChange(false)` by default; custom actions run through the UI kit's semantic `action.click` lifecycle and never close automatically. Use `dismiss: false` if a standard key needs domain-specific handling. Async `onAction` promises and an external `busy` prop guard repeated actions and Escape/outside/close-button dismissal. Use `onActionError` for owner-level error feedback. When custom action content needs refs, form submission, or complex non-button UI, use `footer` instead of `actions` (not both).

When `extension` is set, action keys inherit its stable namespace (`users-access.roles-dialog.save`). The dialog provides a standard ordered `actions` extension collection: contributors may place actions before or after stable owner action keys, without depending on their visual index. Plugin-build requires statically inspectable owner action keys so the Current Extension Contract can record them.

### Responsive behavior and styling

The content width respects `size="sm" | "md" | "lg" | "xl"` and is capped to the viewport. Long content scrolls **inside the dialog** so the footer remains reachable at mobile widths, short viewport heights and high browser zoom. The scroll container is the Dialog content surface; do not add a second fixed-height scroll wrapper around your action footer. The footer wraps actions to the actual dialog width, including on wide screens with a small dialog preset. Long action labels may wrap within a button; ordinary labels retain their size preset. Header title and description margins are owned by Dialog, including when using `components.css` without preflight. The `accessibleTitle` remains visually hidden without relying on a generated utility class.

Component defaults inherit foundation tokens. Override only the relevant surface; for example, `--pm-dialog-viewport-inset`, `--pm-dialog-header-action-gap`, `--pm-dialog-footer-gap`, `--pm-dialog-close-inset` and `--pm-dialog-description-gap` can be set on an ancestor or a scoped dialog class. These keep existing defaults unchanged. A nested Select uses its own portal layer above the modal; do not set custom z-index values in your demo.

When `closeButton` is enabled, a visible header reserves the close control's row; a headerless dialog (with `accessibleTitle`) reserves space above its body or footer. Even a short visible heading cannot cause the close control to overlap subsequent content.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Focus is trapped within the dialog while open.
- Screen readers will announce the dialog title and description.
- Escape, outside interaction and the close control dismiss an idle dialog; while `busy` or an owner action is pending, dismissal is guarded.
- Focus stays within the modal and returns to the trigger on normal dismissal; test this with the real Radix implementation and keyboard in your host.
- Supply a visible `title` or `accessibleTitle`; no visible title means a screen-reader-only title is rendered.
- `onAction` does not automatically close custom actions. Set controlled `open` to false after successful confirmation, and show success or error feedback outside the dismissed modal.
- For destructive decisions, use an explicitly labelled destructive action; keep persistent data entry in Sheet.
