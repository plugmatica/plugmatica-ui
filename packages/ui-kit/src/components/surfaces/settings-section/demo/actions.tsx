import { Checkbox, Form, SettingsSection } from "@plugmatica/ui-kit";
import * as React from "react";
import { useForm } from "react-hook-form";
type Connection = { endpoint: string; enabled: boolean };
type Notifications = { email: string; digest: boolean };

export default function IntegrationSettingsDemo() {
  const connection = useForm<Connection>({
    defaultValues: { endpoint: "https://api.example.com", enabled: true },
  });
  const notifications = useForm<Notifications>({
    defaultValues: { email: "ops@example.com", digest: true },
  });
  const [savedConnection, setSavedConnection] = React.useState(
    connection.getValues(),
  );
  const [savedNotifications, setSavedNotifications] = React.useState(
    notifications.getValues(),
  );
  const [fail, setFail] = React.useState(false);
  const [status, setStatus] = React.useState("No changes saved.");
  const saveConnection = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (fail)
      throw new Error(
        "Integration service unavailable. Your changes are retained; retry when ready.",
      );
    const values = connection.getValues();
    setSavedConnection(values);
    connection.reset(values);
    setStatus("Connection saved. Notification draft is unchanged.");
  };
  const saveNotifications = async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const values = notifications.getValues();
    setSavedNotifications(values);
    notifications.reset(values);
    setStatus("Notifications saved independently.");
  };
  return (
    <div className="space-y-5 max-w-3xl">
      <p>
        Each SettingsSection is an independent save boundary. Edit both groups,
        save one, then reset the other. The first footer puts two custom actions between and after its standard operations. Form owns values and validation;
        SettingsSection owns the save/reset operation and pending/error display.
      </p>
      <Checkbox
        checked={fail}
        onCheckedChange={(checked) => setFail(checked === true)}
        label="Simulate connection save failure"
      />
      <Form form={connection} onSubmit={saveConnection}>
        <SettingsSection
          title="Integration connection"
          description="Configure where this plugin sends requests."
          dirty={connection.formState.isDirty}
          pending={connection.formState.isSubmitting}
          validate={() => connection.trigger(undefined, { shouldFocus: true })}
          onSave={saveConnection}
          onReset={() => connection.reset(savedConnection)}
          actions={[
            { key: "reset" },
            { key: "test-connection", label: "Test connection", variant: "outlined" },
            { key: "save" },
            { key: "review", label: "Review saved", variant: "text" },
          ]}
          onAction={async ({ key }) => {
            if (key === "test-connection") {
              if (await connection.trigger("endpoint"))
                setStatus(`Preview connection check passed for ${connection.getValues("endpoint")}. No network request was sent.`);
            } else if (key === "review") {
              setStatus(`Saved connection: ${savedConnection.endpoint}`);
            }
          }}
        >
          <Form.Fields>
            <Form.Input
              name="endpoint"
              label="API endpoint"
              required
              rules={{
                validate: (value) =>
                  /^https:\/\//.test(String(value)) || "Use an HTTPS endpoint.",
              }}
            />
            <Form.Switch name="enabled" label="Integration enabled" />
          </Form.Fields>
        </SettingsSection>
      </Form>
      <Form form={notifications} onSubmit={saveNotifications}>
        <SettingsSection
          title="Notifications"
          description="These values are saved separately from the connection."
          dirty={notifications.formState.isDirty}
          pending={notifications.formState.isSubmitting}
          validate={() =>
            notifications.trigger(undefined, { shouldFocus: true })
          }
          onSave={saveNotifications}
          onReset={() => notifications.reset(savedNotifications)}
          actions={[{ key: "reset" }, { key: "save" }]}
        >
          <Form.Fields>
            <Form.Input
              name="email"
              label="Notification email"
              required
              rules={{
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              }}
            />
            <Form.Switch name="digest" label="Daily digest" />
          </Form.Fields>
        </SettingsSection>
      </Form>
      <p role="status">{status}</p>
      <details>
        <summary>Saved values</summary>
        <pre>
          {JSON.stringify(
            { connection: savedConnection, notifications: savedNotifications },
            null,
            2,
          )}
        </pre>
      </details>
    </div>
  );
}
