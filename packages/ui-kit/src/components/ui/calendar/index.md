---
title: Calendar
category: Data Display
description: Beta calendar for controlled local-time plugin schedules.
sidebar_position: 1
---

Calendar is a **beta** controlled event view for Plugmatica schedules. It provides month, week, day and read-only agenda presentation. The plugin owns records, validation and persistence; Calendar reports user intent.

Use DatePicker for choosing a field value. Choose Calendar only when the plugin needs to display or manipulate a schedule. This is not a recurrence, resource-booking or timezone scheduling engine.

Events require valid `Date` values with `end > start`; the end is exclusive. Month and time-grid views display an event on each intersecting day, clipping its time-grid segment at day boundaries. Times use the browser's local timezone. `allDay` and `color` are optional event metadata for custom renderers; there is no separate all-day lane. Week/day grids use 24 hourly rows and are not suitable for enforcing timezone/DST booking rules.

The default height is 40rem with internal scrolling; use a bounded parent or `className` to control layout. A narrow week view keeps a minimum readable width for each of seven columns and scrolls horizontally inside the calendar; month-view cells still compress to seven columns. Calendar's header, time axis and agenda rows respond to the Calendar's own inline size rather than the browser viewport, so a schedule embedded in a narrow panel compacts correctly on a wide screen. Multiple instances may coexist, and mount or external date changes do not steal focus. Header controls are disabled when their corresponding controlled-state callback is absent.

Month and week/day events use the shared extra-small text token; Agenda events and times use the small token. Calendar sets its own font family and base size rather than inheriting host button typography.

### Design Tokens

The Calendar uses component-level tokens for styling:

- `--pm-calendar-bg`: Background color of the calendar container.
- `--pm-calendar-border`: Color of the borders.
- `--pm-calendar-height` / `--pm-calendar-radius`: Outer geometry of the schedule surface.
- `--pm-calendar-cell-min-height`: Minimum height of day cells (default: 100px).
- `--pm-calendar-header-bg`: Background of the internal header.
- `--pm-calendar-day-bg-hover`: Background of a day cell when hovered.
- `--pm-calendar-event-bg`: Default background color for events.
- `--pm-calendar-event-fg`: Default text color for events.
- `--pm-calendar-event-radius`: Border radius for events.
- `--pm-calendar-event-padding-x` / `--pm-calendar-event-padding-y`: Event-chip spacing.
- `--pm-calendar-time-axis-width`: Width of the time labels.
- `--pm-calendar-time-column-min-width`: Minimum readable week-column width when the calendar container is narrow (default 80px).
- `--pm-calendar-drag-opacity`: Semi-transparent appearance of an event while it is being dragged. The runtime still owns pointer coordinates.
- `--pm-calendar-agenda-time-width`: Reserved time column in agenda rows.

### When to use

- For schedule, booking, planning, and resource views that need day, week, month, or agenda presentation.
- When calendar events need controlled navigation, custom rendering, selection, or drag-and-drop movement.
- For dense scheduling interfaces where a date picker alone is not sufficient.

### API Highlights

- **View**: Controls the selected view (`month`, `week`, `day`, `agenda`).
- **Events**: Array of calendar events to display.
- **Controlled State**: Both `date` and `view` are controlled via `onDateChange` and `onViewChange`.
- **Interactions**: Supports `onEventClick`, `onDateSelect`, `onSlotActivate`, and `onEventMove`. Date/day actions have keyboard equivalents; event movement can be performed without dragging.
- **Time-grid density**: `hourHeight` controls the pixel height of one hour and therefore scales both slots and event geometry. It is runtime geometry rather than a theme token because event positioning must use the same numeric value.

### Examples

{{ src: "ui/calendar/demo/basic" title: "Create, edit, move and delete schedule events" description: "A local event store keeps edits across calendar views. Dialog fields validate the time interval; pointer and keyboard moves update stored events." }}
{{ src: "ui/calendar/demo/views" title: "Two independent resource calendars" description: "Navigate and focus one calendar without changing the other or stealing focus. Both can remain mounted together." }}
{{ src: "ui/calendar/demo/custom-events" title: "Read-only event inspection" description: "Render plugin-owned event details and click to inspect a selected event locally without mutation or drag handling." }}
{{ src: "ui/calendar/demo/keyboard" title: "Keyboard navigation and RTL" description: "Exercise roving date focus, date/owner selection and an RTL direction toggle." }}
{{ src: "ui/calendar/demo/density" title: "Adjustable time-grid geometry" description: "Change the hour height live and see slot heights and event positions scale together without changing density tokens." }}

### API reference

<!-- AUTO_PROPS -->

### Accessibility

- Interactive month dates use a roving grid focus model. Arrow keys move by day/week, Home/End move within the week, and Page Up/Page Down move between months while preserving focused date. Left/right movements follow visual direction in RTL hosts.
- `Enter` selects the focused date through `onDateSelect`; `Space` runs the day-level owner action through `onSlotActivate` (falling back to date selection when no separate owner action exists).
- Day cells remain containers rather than buttons, so event controls can remain valid nested buttons/links. The visible day-number drill-down is an explicit button.
- Week/day time slots are keyboard reachable and use arrow-key movement; `Enter` selects and `Space` activates the slot owner action. In RTL, left/right traverse visually adjacent days, while up/down continue moving through hours.
- Event activation is a real button. In month/week/day views, when `onEventMove` is supplied, `Alt+Arrow` provides a non-drag movement path in addition to pointer drag-and-drop. Horizontal `Alt+Arrow` day movement follows RTL visual direction. Overlapping week/day events use logical inline offsets, preserving their columns in RTL.
- Give event content concise, descriptive titles and preserve visible focus styles. Use `renderEvent` carefully so custom content does not remove the event's accessible name.

Agenda groups records by start date; each full-width event row is the activation target. Wide layouts align times to a shared column; narrow layouts stack time and title. Moving events is available in month/week/day views.
