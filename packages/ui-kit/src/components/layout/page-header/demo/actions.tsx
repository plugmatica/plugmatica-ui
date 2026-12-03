import * as React from "react";
import {
  Typography,
  List,
  Select,
  PageHeader,
  Stack,
} from "@plugmatica/ui-kit";

const startingCustomers = [
  { id: 1, name: "Northwind", active: true },
  { id: 2, name: "Ridgeway", active: false },
];

/** Owner actions update local sample records; no backend or external plugin is involved. */
export default function PageHeaderActionsDemo() {
  const [customers, setCustomers] = React.useState(startingCustomers);
  const [filter, setFilter] = React.useState("all");
  const [message, setMessage] = React.useState(
    "Two sample customer records loaded.",
  );
  const visible = customers.filter(
    (customer) => filter === "all" || customer.active,
  );

  return (
    <Stack align="stretch" gap="sm">
      <PageHeader
        title="Customers"
        description="Try the ordered owner actions and the extra local filter control."
        actions={[
          {
            key: "reset",
            label: "Reset sample",
            variant: "outlined",
            order: 10,
          },
          {
            key: "create",
            label: "Add sample customer",
            color: "primary",
            order: 20,
          },
        ]}
        onAction={(action) => {
          if (action.key === "reset") {
            setCustomers(startingCustomers);
            setMessage("Local sample records restored.");
          } else if (action.key === "create") {
            setCustomers((current) => [
              ...current,
              {
                id: current.length + 1,
                name: `Sample customer ${current.length + 1}`,
                active: true,
              },
            ]);
            setMessage("A local sample customer was added.");
          }
        }}
        actionContent={
          <Stack width={200} shrink>
            <Select
              value={filter}
              onValueChange={setFilter}
              triggerProps={{ "aria-label": "Show customers" }}
              options={[
                { value: "all", label: "All customers" },
                { value: "active", label: "Active customers" },
              ]}
            />
          </Stack>
        }
      />
      <Typography.Text as="p" role="status">
        {message} Showing {visible.length} of {customers.length}.
      </Typography.Text>
      <List
        aria-label="Local sample customers"
        items={visible.map((customer) => ({
          id: String(customer.id),
          title: `${customer.name} — ${customer.active ? "Active" : "Inactive"}`,
        }))}
      />
    </Stack>
  );
}
