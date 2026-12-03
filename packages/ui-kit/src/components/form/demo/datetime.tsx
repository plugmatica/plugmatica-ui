import { useState } from "react";
import { Button, Form, Stack, Typography } from "@plugmatica/ui-kit";
import { useForm } from "react-hook-form";

type ScheduleValues = {
  date?: Date;
  window?: [Date, Date];
  time?: string;
};

export default function FormDateTimeDemo() {
  const [submitted, setSubmitted] = useState<ScheduleValues | null>(null);
  const form = useForm<ScheduleValues>({
    defaultValues: { date: undefined, window: undefined, time: undefined },
  });

  return (
    <Stack width={576} shrink>
      <Form
        form={form}
        extension="schedule"
        onSubmit={(values) => setSubmitted(values)}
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
          <Typography.Text as="div" size="xs" role="status">
            {JSON.stringify(submitted, null, 2)}
          </Typography.Text>
        ) : null}
      </Form>
    </Stack>
  );
}
