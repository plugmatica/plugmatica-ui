/** External ownership via PopoverAnchor, not a second redundant trigger. */
import * as React from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Form,
  Popover,
  PopoverAnchor,
  PopoverContent,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

const App = () => {
  const [open, setOpen] = React.useState(false);
  const anchorRef = React.useRef<HTMLButtonElement>(null);
  const form = useForm<{ preference: string }>({
    defaultValues: { preference: "Receive notifications" },
  });
  const [applied, setApplied] = React.useState("None yet");
  return (
    <Stack direction="row" wrap align="center" gap="md">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <Button
            ref={anchorRef}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="preferences-popover"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "Hide preferences" : "Edit preferences"}
          </Button>
        </PopoverAnchor>
        <PopoverContent
          id="preferences-popover"
          align="start"
          onCloseAutoFocus={(event) => {
            // An Anchor is not a Radix Trigger; restore focus explicitly.
            event.preventDefault();
            anchorRef.current?.focus();
          }}
        >
          <Form
            form={form}
            onSubmit={({ preference }) => {
              setApplied(preference);
              setOpen(false);
            }}
          >
            <Form.Fields>
              <Form.Select
                name="preference"
                label="Notification preference"
                options={[
                  {
                    label: "Receive notifications",
                    value: "Receive notifications",
                  },
                  { label: "Do not disturb", value: "Do not disturb" },
                ]}
              />
            </Form.Fields>
            <Form.Actions>
              <Button type="submit" size="sm">
                Apply preference
              </Button>
            </Form.Actions>
          </Form>
        </PopoverContent>
      </Popover>
      <Typography.Text as="p" role="status" size="sm" color="muted">
        Saved locally: {applied}; open: {String(open)}
      </Typography.Text>
    </Stack>
  );
};
export default App;
