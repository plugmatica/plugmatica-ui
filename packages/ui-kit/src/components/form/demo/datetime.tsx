import { useState } from "react";
import { Button, Form } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type ScheduleValues = {
  date?: Date;
  window?: [Date, Date];
  time?: string;
};

export default function FormDateTimeDemo() {
  const [submitted, setSubmitted] = useState<unknown>(null);
  const form = useForm<ScheduleValues>({
    defaultValues: { date: undefined, window: undefined, time: undefined },
  });

  return (
    <Form
      form={form}
      extension="schedule"
      onSubmit={(values) => setSubmitted(values)}
      className="max-w-xl"
    >
      <Form.Fields>
        <Form.DatePicker name="date" label="Delivery date" />
        <Form.RangePicker name="window" label="Availability window" />
        <Form.TimePicker name="time" label="Preferred time" minuteStep={15} />
      </Form.Fields>
      <Form.Actions>
        <Button type="submit">Save schedule</Button>
        <Button type="reset" variant="outlined">
          Clear schedule
        </Button>
      </Form.Actions>
      {submitted ? (
        <pre role="status">{JSON.stringify(submitted, null, 2)}</pre>
      ) : null}
    </Form>
  );
}
