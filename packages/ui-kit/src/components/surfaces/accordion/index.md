---
title: Accordion
category: Surfaces
description: A vertically stacked set of interactive headings that each reveal a section of content.
sidebar_position: 1
---

Accordions are used to organize content into collapsible sections, allowing users to focus on specific information at a time.

### When to use

- When you have a lot of content that needs to be grouped into sections.
- To reduce vertical space on a page.
- When you want to provide a progressive disclosure of information.

### Examples

{{ src: "surfaces/accordion/demo/single" title: "Single and collapsible" description: "Start with one open section and toggle it using its heading or keyboard." }}
{{ src: "surfaces/accordion/demo/multiple" title: "Controlled multiple sections" description: "Keep multiple items open; expand and collapse them through external controls." }}
{{ src: "surfaces/accordion/demo/disabled" title: "Disabled item" description: "Keep unavailable sections visible while preventing activation and reporting changes." }}
{{ src: "surfaces/accordion/demo/long-content" title: "Long content and RTL" description: "Wrap long identifiers and align triggers correctly for RTL content in narrow layouts." }}

### Controlled vs uncontrolled

Use `type="single"` with `defaultValue` and `collapsible` for common FAQs and disclosure panels. To control the selected item from an external input, pass `value` and `onValueChange` (the value is a string in single mode). Use `type="multiple"` with a string-array value for independent sections. This component renders an item for every entry in `items` and uses Radix to manage disclosure state.

### Tokens and styling

Accordion appearance is already mapped to `--pm-accordion-*` component tokens. Override values on a local wrapper when needed, without changing the global spacing scale:

```tsx
<div style={{ "--pm-accordion-trigger-gap": "20px" } as React.CSSProperties}>
  <Accordion type="single" collapsible items={items} />
</div>
```

Expanded headings use a subtle surface highlight and semibold text, in addition to the rotated chevron. Set `chevronPosition="start"` to move the disclosure icon to the logical start (including RTL); the default is `end`. The content follows the label indentation for start-positioned chevrons. `itemClassName`, `triggerClassName` and `contentClassName` apply to their respective rendered elements. The root `className` is forwarded to Radix.

### Long content and motion

The trigger and content wrap long identifiers and use logical alignment for RTL (`dir="rtl"`). Opening and closing animations are disabled when the user requests reduced motion; disclosure remains functional. For nested interactive controls, place them inside the content, not inside the trigger heading.

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Uses Radix Accordion's button/heading structure, expanded state and item relationships.
- Use Enter or Space on a focused trigger; arrow-key navigation moves between enabled headers according to the Radix keyboard contract.
- Disabled items are not activatable, and their availability should be explained in surrounding product content.
- Keyboard interaction, focus styling, reduced-motion behavior and screen-reader announcements must be verified in the installed docs host before release. The source-only CSS probe cannot establish those behaviors.

Accordion owns its trigger font family and line height in both stylesheet entrypoints. Long headings wrap without clipping the disclosure indicator.
