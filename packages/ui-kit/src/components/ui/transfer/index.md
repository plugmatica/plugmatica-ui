---
title: Transfer
category: Data Input
description: Move a known set of items between available and selected collections.
sidebar_position: 1
---

`Transfer` displays available/source and selected/target items in two panels. Check one or more entries and use the arrow actions to move them. Use it for assignments, permissions, and known lists where seeing both sides improves comprehension; a checkbox group is simpler for very small lists.

### Usage

```tsx
import { Transfer } from "@plugmatica/ui-kit";
import * as React from "react";

const dataSource = [
  { key: "read", title: "Read" },
  { key: "write", title: "Write" },
  { key: "admin", title: "Administrator", disabled: true },
];

function Permissions() {
  const [permissions, setPermissions] = React.useState(["read"]);
  return (
    <Transfer
      dataSource={dataSource}
      value={permissions}
      onValueChange={setPermissions}
      titles={["Available", "Assigned"]}
    />
  );
}
```

### Examples

{{ src: "ui/transfer/demo/basic" title: "Basic transfer and scrolling" description: "Move entries in a scrollable 20-module list and observe the selected-count result." }}
{{ src: "ui/transfer/demo/controlled" title: "Controlled selection and external reset" description: "Parent controls target keys, including clear/select-all buttons and a live JSON value." }}
{{ src: "ui/transfer/demo/preselected" title: "Uncontrolled preselected values" description: "Start with defaultValue, let Transfer own the selection, and observe onValueChange notifications." }}
{{ src: "ui/transfer/demo/disabled" title: "Lock the entire transfer" description: "Toggle the root disabled state to compare read-only and editable behaviour." }}
{{ src: "ui/transfer/demo/disabled-items" title: "Locked individual permissions" description: "Keep administrator unavailable while still allowing ordinary permissions to move." }}
{{ src: "ui/transfer/demo/responsive" title: "Responsive container layout" description: "Switch between narrow and wide containing panels; arrows rotate for vertical stacking." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- `value` plus `onValueChange` is controlled; the parent **must** store and pass back the emitted value. An inert callback with a fixed `value` will make the transfer appear broken.
- `defaultValue` initializes the component's **uncontrolled** target list; omit `value` when using it. `onValueChange` can observe changes without taking ownership of state.
- Target keys are emitted in `dataSource` order, not click order; supply **unique, stable `key` strings**. Unknown target keys do not render a row until `dataSource` includes them. They remain in emitted values when other rows move, so a partially loaded list does not erase previously assigned keys.
- `disabled` blocks both list selection and transfer actions. Individual `item.disabled` prevents selecting or moving the item, including when checked state becomes stale after dataSource changes; previously assigned disabled items remain visible in the target, but cannot be moved from there.
- Both lists are labelled groups; each row contains a single labelled checkbox. Direction buttons have localized accessible names from UI Kit i18n or the supplied `titles`.
- With a narrow **Transfer container**, the lists stack, the arrows visually point down/up, and the action descriptions retain Source/Target meaning. RTL layouts reverse desktop horizontal arrow direction without changing semantic destination.

### Tokens and host integration

The panels use `--pm-transfer-list-width`, `--pm-transfer-list-height`, `--pm-transfer-list-height-compact`, `--pm-transfer-border`, `--pm-transfer-radius`, `--pm-transfer-bg`, `--pm-transfer-fg`, and `--pm-transfer-item-bg-hover`; control height, typography, and spacing reuse shared semantic tokens. Override these at the Transfer root or an ancestor for a local adjustment. Container query breakpoints track available _component_ space rather than browser viewport size.

Test with long labels, root and item disabled states, keyboard checkboxes/arrows, both directions, light/dark, RTL, and a narrow Sheet. The demos use local state only and do not save to a server.
