import * as React from "react";
import { PageHeader, Stack } from "@plugmatica/ui-kit";

const startingCustomers = [
  { id: 1, name: "Northwind", active: true },
  { id: 2, name: "Ridgeway", active: false },
];

/** Owner actions update local sample records; no backend or external plugin is involved. */
export default function PageHeaderActionsDemo() {
  const [customers, setCustomers] = React.useState(startingCustomers);
  const [filter, setFilter] = React.useState("all");
  const [message, setMessage] = React.useState("Two sample customer records loaded.");
  const filterId = React.useId();
  const visible = customers.filter((customer) => filter === "all" || customer.active);

  return (
    <Stack align="stretch" gap="sm">
      <PageHeader
        title="Customers"
        description="Try the ordered owner actions and the extra local filter control."
        actions={[
          { key: "reset", label: "Reset sample", variant: "outlined", order: 10 },
          { key: "create", label: "Add sample customer", color: "primary", order: 20 },
        ]}
        onAction={(action) => {
          if (action.key === "reset") {
            setCustomers(startingCustomers);
            setMessage("Local sample records restored.");
          } else if (action.key === "create") {
            setCustomers((current) => [
              ...current,
              { id: current.length + 1, name: `Sample customer ${current.length + 1}`, active: true },
            ]);
            setMessage("A local sample customer was added.");
          }
        }}
        actionContent={
          <span>
            <label htmlFor={filterId}>Show customers</label>{" "}
            <select
              id={filterId}
              value={filter}
              onChange={(event) => setFilter(event.currentTarget.value)}
            >
              <option value="all">All</option>
              <option value="active">Active only</option>
            </select>
          </span>
        }
      />
      <p role="status">{message} Showing {visible.length} of {customers.length}.</p>
      <ul aria-label="Local sample customers">
        {visible.map((customer) => (
          <li key={customer.id}>
            {customer.name} — {customer.active ? "Active" : "Inactive"}
          </li>
        ))}
      </ul>
    </Stack>
  );
}
