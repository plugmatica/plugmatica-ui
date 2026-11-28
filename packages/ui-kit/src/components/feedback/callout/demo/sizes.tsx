import { Callout, Icons } from "@plugmatica/ui-kit";

/** Compare the same content at both published Callout sizes. */
export default function CalloutSizesDemo() {
  return (
    <div style={{ display: "grid", gap: "var(--pm-space-3)" }}>
      <Callout
        variant="info"
        size="sm"
        icon={<Icons.Info />}
        title="Compact callout (sm)"
        description="A short note beside a dense settings field."
      />
      <Callout
        variant="info"
        size="md"
        icon={<Icons.Info />}
        title="Standard callout (md)"
        description="A longer explanation in a settings page or detail view."
      />
    </div>
  );
}
