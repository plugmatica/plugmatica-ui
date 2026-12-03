---
title: Upload
category: Data Input
description: Select, validate, drop, and present files while leaving transport to the plugin.
sidebar_position: 1
---

The `Upload` component owns file selection, drag/drop, validation presentation, and rendering of consumer-provided file status. It deliberately does **not** upload files or own networking, retries, tickets, or transport.

### When to use

- In forms that require file attachments.
- To let users manage a set of files intended for upload.
- When desktop users benefit from a discoverable drag-and-drop target.

### API Highlights

- **Drag & Drop**: `dragAndDrop` defaults to `true` and the standard trigger is a real drop zone. Set it to `false` for a compact Select files button.
- **Multiple Files**: Toggle `multiple` to allow selecting more than one file.
- **Accepted Types**: Use `accept` for extensions or MIME types.
- **Validation**: `maxCount`, `maxSize`, and `validateFile` reject invalid selections through `onReject`.
- **Controlled State**: Use `value` / `defaultValue` / `onValueChange` for the selected file list.
- **Transport Boundary**: Plugins update `UploadFile.status` / `progress` and handle `onCancel`; the UI-kit never sends the file.
- **Custom Trigger**: Any React element can replace the default trigger; non-interactive native elements receive keyboard button semantics. For a custom non-native surface such as Card, explicitly supply `role="button"`, `tabIndex={0}` and an accessible name; Upload handles Enter/Space activation and disabled tab order. Use a real Button for ordinary actions.
- **Status Presentation**: `ready`, `uploading`, `done`, and `error` have shared UI-kit status labels/styles. Error details remain consumer content through `UploadFile.error`.

### Examples

{{ src: "ui/upload/demo/basic" title: "Basic Usage" description: "Single attachment selection, validation feedback, and local clear action." }}
{{ src: "ui/upload/demo/multiple" title: "Multiple Files" description: "Controlled multi-file state, maxCount rejection, and clear-all interaction." }}
{{ src: "ui/upload/demo/custom-trigger" title: "Custom Triggers" description: "Native icon button versus keyboard-accessible custom trigger card." }}
{{ src: "ui/upload/demo/validation-and-progress" title: "Validation and consumer progress" description: "File rejection and manually stepped local progress/cancellation simulation." }}
{{ src: "ui/upload/demo/trigger-modes" title: "Drop zone and compact trigger" description: "Standard drag/drop surface compared with the compact file-selector trigger." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- The standard drag/drop surface is a real button and the underlying native file input remains the browser selection mechanism.
- Drag state is tracked across nested enter/leave events so visual feedback does not flicker as the pointer crosses children inside the drop zone.
- The selected-file list is an `aria-live` region so externally updated status/progress can be announced.
- Progress uses the native `progress` element and errors use `role="alert"`.
- Disabled state blocks trigger, keyboard activation, drag/drop, removal, and cancellation paths.
- Give custom triggers a clear accessible name. Rejections should be surfaced through `onReject` in nearby status/alert UI when users need immediate feedback.

### Single-file drag and drop

When `multiple={false}`, dropping several files selects the **first valid file**, reports other invalid entries and overflow entries via `onReject`, and replaces an existing selection. When `multiple` is enabled, `maxCount` is evaluated against the existing items plus newly accepted files. Browsers already restrict their native single-file chooser, but drag/drop may supply more than one file.

The progress demonstration uses a **local simulation** controlled by its button: the UI Kit neither uploads data nor advances progress automatically. Custom triggers must have an accessible name; non-interactive native elements receive button semantics and Enter/Space keyboard activation.

### Token and technical geometry

Upload reuses `--pm-upload-*`, `--pm-control-*`, spacing and typography foundations. The visually hidden 1px file input is technical browser accessibility/interaction geometry rather than a design size. The dropzone sizes itself with component-scoped border-box so it remains within narrow containers in both stylesheet entrypoints.
