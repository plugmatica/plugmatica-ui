"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetClose,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  Button,
  Form,
  Stack,
  Typography,
} from "@plugmatica/ui-kit";

type Draft = { name: string; host: string; username: string };

/** A local draft workflow: opening, editing, validating, and confirming. */
const App = () => {
  const [open, setOpen] = React.useState(false);
  const form = useForm<Draft>({
    defaultValues: { name: "", host: "", username: "" },
  });
  const [created, setCreated] = React.useState("");

  const createDraft = ({ name, host }: Draft) => {
    setCreated(`${name.trim()} (${host.trim()})`);
    setOpen(false);
  };

  return (
    <Stack gap="md" align="start">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button size="sm">Create connection</Button>
        </SheetTrigger>
        <SheetContent side="right" size="lg" closeButton>
          <SheetHeader>
            <SheetTitle>Create connection</SheetTitle>
            <SheetDescription>
              Configure a local draft. No data is sent to a server.
            </SheetDescription>
          </SheetHeader>
          <Form form={form} onSubmit={createDraft} fill>
            <SheetBody>
              <Form.Fields>
                <Form.Input<Draft, "name">
                  name="name"
                  label="Connection name"
                  required
                  rules={{
                    validate: (value) =>
                      Boolean(value.trim()) || "Connection name is required.",
                  }}
                  placeholder="Production reporting"
                />
                <Form.Input<Draft, "host">
                  name="host"
                  label="Host"
                  required
                  rules={{
                    validate: (value) =>
                      Boolean(value.trim()) || "Host is required.",
                  }}
                  placeholder="reports.example.com"
                />
                <Form.Input<Draft>
                  name="username"
                  label="Username (optional)"
                  placeholder="reporter"
                />
              </Form.Fields>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button type="button" variant="outlined" size="sm">
                  Cancel
                </Button>
              </SheetClose>
              <Button type="submit" size="sm">
                Create draft
              </Button>
            </SheetFooter>
          </Form>
        </SheetContent>
      </Sheet>
      {created && (
        <Typography.Text as="p" role="status" size="sm">
          Created local draft: {created}. This example does not persist changes.
        </Typography.Text>
      )}
    </Stack>
  );
};

export default App;
