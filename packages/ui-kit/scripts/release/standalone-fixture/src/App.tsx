import * as React from "react";
import { useForm, useFormContext } from "react-hook-form";
import {
  Button,
  Card,
  DataTable,
  Dialog,
  Form,
  Page,
  Panel,
  Tabs,
  TooltipProvider,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  useUiI18n,
} from "@plugmatica/ui-kit";
import {
  I18nProvider,
  RuntimeI18nRegistry,
  useI18n,
  useI18nContext,
} from "@plugmatica/i18n";
import commonEnGb from "@plugmatica/i18n/catalogs/common/en-GB.json" with { type: "json" };
import { Sparkline, Stat } from "@plugmatica/data-viz";
import {
  applyNodeChanges,
  GraphCanvas,
  type Node,
  type Edge,
} from "@plugmatica/graph";

import { data } from "./data";

const Charts = React.lazy(() => import("./Charts"));

export function createRegistry() {
  return new RuntimeI18nRegistry({
    locale: "en-GB",
    defaultLocale: "en-GB",
    supportedLocales: ["en-GB", "de-DE"],
    embeddedCatalogs: {
      "en-GB": {
        common: commonEnGb,
        demo: { greeting: "Hello", fallback: "English fallback" },
      },
      "de-DE": {
        common: { ...commonEnGb, "actions.save": "Speichern" },
        demo: { greeting: "Hallo" },
      },
    },
  });
}
export function FallbackLabel() {
  return (
    <output data-testid="fallback-label">
      {useUiI18n().t("actions.close")}
    </output>
  );
}
export function LocaleProbe() {
  const { t } = useI18n("demo");
  const common = useUiI18n();
  const { setLocale } = useI18nContext();
  return (
    <section aria-label="Locale controls">
      <Button onClick={() => void setLocale("de-DE")}>Use German</Button>
      <Button onClick={() => void setLocale("en-GB")}>Use English</Button>
      <output data-testid="greeting">{t("greeting")}</output>
      <output data-testid="catalogue-fallback">{t("fallback")}</output>
      <output data-testid="ui-locale">{common.t("actions.save")}</output>
    </section>
  );
}
function FormContextProbe() {
  const context = useFormContext<{ email: string }>();
  return (
    <output data-testid="rhf-context">{context ? "shared" : "missing"}</output>
  );
}
export function LocalForm() {
  const form = useForm<{ email: string }>({ defaultValues: { email: "" } });
  const [submitted, setSubmitted] = React.useState("");
  return (
    <Form
      form={form}
      onSubmit={(values) => {
        if (!values.email.includes("@")) {
          form.setError("email", { message: "Enter an email address" });
          return;
        }
        setSubmitted(values.email);
      }}
    >
      <Form.Fields>
        <Form.Input name="email" label="Email" />
      </Form.Fields>
      <FormContextProbe />
      <Form.Actions>
        <Button type="submit">Submit form</Button>
      </Form.Actions>
      <output data-testid="submitted">{submitted}</output>
    </Form>
  );
}
export function LocalActions() {
  const [count, setCount] = React.useState(0);
  const [failure, setFailure] = React.useState("");
  return (
    <Card extension="local.card" title="Local operations">
      <Button
        extension="save"
        action={async () => {
          setCount((value) => value + 1);
        }}
      >
        Run local action
      </Button>
      <Button
        extension="fail"
        action={async () => {
          throw new Error("Expected local failure");
        }}
        onActionError={(error) => setFailure(error.message)}
      >
        Fail local action
      </Button>
      <output data-testid="action-count">{count}</output>
      <output data-testid="action-error">{failure}</output>
    </Card>
  );
}
export function LocalTable() {
  const [selected, setSelected] = React.useState("");
  const [opened, setOpened] = React.useState("");
  return (
    <section aria-label="Local records">
      <DataTable
        data={[
          { id: "2", name: "Beta" },
          { id: "1", name: "Alpha" },
        ]}
        columns={[{ accessorKey: "name", header: "Name" }]}
        getRowId={(row) => row.id}
        showSelection
        hidePagination
        onRowSelect={(row, value) => {
          setSelected(value ? row.name : "");
        }}
        renderRowActions={(row) => (
          <Button onClick={() => setOpened(row.name)}>Open {row.name}</Button>
        )}
      />
      <output data-testid="selected-row">{selected}</output>
      <output data-testid="opened-row">{opened}</output>
    </section>
  );
}
export function LocalMenu() {
  const [selected, setSelected] = React.useState("none");
  return (
    <section aria-label="Local menu">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>Record commands</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent aria-label="Record commands" align="start">
          <DropdownMenuItem onSelect={() => setSelected("view")}>
            View record
          </DropdownMenuItem>
          <DropdownMenuItem disabled onSelect={() => setSelected("forbidden")}>
            Unavailable command
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setSelected("edit")}>
            Edit record
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <output data-testid="menu-command">{selected}</output>
    </section>
  );
}
export function LocalGraph() {
  const [nodes, setNodes] = React.useState<Node[]>([
    { id: "start", position: { x: 30, y: 40 }, data: { label: "Start" } },
    { id: "end", position: { x: 280, y: 80 }, data: { label: "End" } },
  ]);
  const [readOnly, setReadOnly] = React.useState(false);
  const edges: Edge[] = [{ id: "link", source: "start", target: "end" }];
  return (
    <TooltipProvider>
      <Button onClick={() => setReadOnly((value) => !value)}>
        {readOnly ? "Enable graph editing" : "Make graph read-only"}
      </Button>
      <output data-testid="graph-mode">
        {readOnly ? "read-only" : "editable"}
      </output>
      <output data-testid="graph-position">
        {JSON.stringify(nodes.find((node) => node.id === "start")?.position)}
      </output>
      <div className="graph-box">
        <GraphCanvas
          ariaLabel="Standalone graph"
          nodes={nodes}
          edges={edges}
          nodesDraggable={!readOnly}
          nodesConnectable={!readOnly}
          elementsSelectable={!readOnly}
          deleteKeyCode={null}
          onNodesChange={(changes) =>
            setNodes((current) => applyNodeChanges(changes, current))
          }
          showMiniMap
          miniMapAriaLabel="Graph overview"
        />
      </div>
    </TooltipProvider>
  );
}
export default function App() {
  const [registry] = React.useState(createRegistry);
  const [charts, setCharts] = React.useState(false);
  const [theme, setTheme] = React.useState("light");
  const [custom, setCustom] = React.useState(false);
  React.useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  React.useEffect(() => {
    if (custom)
      document.documentElement.style.setProperty("--pm-btn-height-md", "44px");
    else document.documentElement.style.removeProperty("--pm-btn-height-md");
  }, [custom]);
  return (
    <main>
      <h1>Standalone UI acceptance</h1>
      <Button
        onClick={() =>
          setTheme((value) => (value === "light" ? "dark" : "light"))
        }
      >
        Toggle theme
      </Button>
      <Button onClick={() => setCustom((value) => !value)}>
        Toggle custom token
      </Button>
      <Page>
        <FallbackLabel />
        <LocalActions />
        <Panel title="Ordinary React panel">
          <Tabs
            defaultValue="overview"
            items={[
              {
                value: "overview",
                label: "Overview",
                content: <p>Overview content</p>,
              },
              {
                value: "details",
                label: "Details",
                content: <p>Details content</p>,
              },
            ]}
          />
          <LocalForm />
        </Panel>
        <LocalTable />
        <LocalMenu />
        <Dialog
          title="Standalone dialog"
          description="No plugin host is required."
          trigger={<Button>Open dialog</Button>}
        >
          <Button>Inside dialog</Button>
        </Dialog>
        <I18nProvider registry={registry}>
          <LocaleProbe />
          <section data-chart-family="Stat">
            <Stat label="Standalone total" value={12345} valueDisplay="full" />
          </section>
          <section data-chart-family="Sparkline">
            <Sparkline
              label="Standalone trend"
              data={data}
              xField="x"
              yField="value"
            />
          </section>
          <Button onClick={() => setCharts((value) => !value)}>
            {charts ? "Unload full charts" : "Load full charts"}
          </Button>
          {charts && (
            <React.Suspense fallback={<p>Loading chart module</p>}>
              <Charts />
            </React.Suspense>
          )}
        </I18nProvider>
        <LocalGraph />
      </Page>
    </main>
  );
}
