import {
  Stack,
  Typography,
  Button,
  Calendar,
  Dialog,
  Form,
  type CalendarEvent,
  type CalendarView,
} from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
import { addHours, startOfDay, setHours } from "date-fns";

type Draft = { title: string; start: Date; end: Date };
const initialDate = new Date(2026, 8, 1);
const initialEvents: CalendarEvent[] = [
  {
    id: "review",
    title: "Plugin release review",
    start: setHours(initialDate, 10),
    end: setHours(initialDate, 11),
  },
  {
    id: "support",
    title: "Support handover",
    start: setHours(initialDate, 10),
    end: setHours(initialDate, 12),
  },
];
export default function SchedulingDemo() {
  const [date, setDate] = React.useState(initialDate);
  const [view, setView] = React.useState<CalendarView>("week");
  const [events, setEvents] = React.useState(initialEvents);
  const [editing, setEditing] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const sequence = React.useRef(0);
  const form = useForm<Draft>({
    defaultValues: {
      title: "",
      start: initialDate,
      end: addHours(initialDate, 1),
    },
  });
  const create = (start: Date) => {
    setEditing(null);
    form.reset({ title: "", start, end: addHours(start, 1) });
    setOpen(true);
  };
  const edit = (event: CalendarEvent) => {
    setEditing(event.id);
    form.reset({ title: event.title, start: event.start, end: event.end });
    setOpen(true);
  };
  return (
    <Stack gap="lg">
      <Typography.Text as="p">
        Manage a local plugin schedule: add an event, open it to edit or delete,
        and move it by dragging or Alt+Arrow. Changes remain when switching
        views. This preview has no backend.
      </Typography.Text>
      <Stack direction="row" wrap>
        <Button onClick={() => create(setHours(startOfDay(date), 9))}>
          Add event
        </Button>
      </Stack>
      <Calendar
        date={date}
        view={view}
        events={events}
        onDateChange={setDate}
        onViewChange={setView}
        firstDayOfWeek={1}
        onEventClick={edit}
        onSlotActivate={create}
        onEventMove={(event, start, end) => {
          setEvents((previous) =>
            previous.map((item) =>
              item.id === event.id ? { ...item, start, end } : item,
            ),
          );
          setStatus(`Moved ${event.title}.`);
        }}
      />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={editing ? "Edit event" : "Add event"}
        description="Set a title and a valid local time interval."
      >
        <Form
          form={form}
          onSubmit={(values) => {
            const id = editing ?? `created-${++sequence.current}`;
            const event = { id, ...values };
            setEvents((previous) =>
              editing
                ? previous.map((item) => (item.id === editing ? event : item))
                : [...previous, event],
            );
            setStatus(`${editing ? "Updated" : "Created"} ${values.title}.`);
            setOpen(false);
          }}
        >
          <Form.Input name="title" label="Event title" required />
          <Form.DateTimePicker name="start" label="Start" required />
          <Form.DateTimePicker
            name="end"
            label="End"
            required
            rules={{
              validate: (value) =>
                value > form.getValues("start") || "End must be after start.",
            }}
          />
          <Form.Actions>
            <Button type="submit">Save event</Button>
            <Button variant="outlined" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            {editing ? (
              <Button
                color="destructive"
                onClick={() => {
                  setEvents((previous) =>
                    previous.filter((item) => item.id !== editing),
                  );
                  setOpen(false);
                  setStatus("Event deleted.");
                }}
              >
                Delete event
              </Button>
            ) : null}
          </Form.Actions>
        </Form>
      </Dialog>
      <Typography.Text as="p" role="status">
        {status || `${events.length} events in the local schedule.`}
      </Typography.Text>
    </Stack>
  );
}
