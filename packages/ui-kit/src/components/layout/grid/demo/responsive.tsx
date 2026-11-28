import * as React from "react";
import { Card, Grid, Stack, Text } from "@plugmatica/ui-kit";

export default function GridResponsiveDemo() {
  const [requestedWidth, setRequestedWidth] = React.useState(740);
  const [actualWidth, setActualWidth] = React.useState<number | null>(null);
  const controlId = React.useId();
  const previewId = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const measure = () => setActualWidth(Math.round(root.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack gap="md" align="stretch" className="w-full min-w-0">
      <label htmlFor={controlId} className="grid gap-1 text-sm">
        <span>Requested preview width: {requestedWidth}px</span>
        <input
          id={controlId}
          type="range"
          min={320}
          max={1080}
          step={20}
          value={requestedWidth}
          onChange={(event) => setRequestedWidth(Number(event.currentTarget.value))}
          aria-controls={previewId}
        />
      </label>
      <Text color="muted">Actual available width: {actualWidth === null ? "measuring" : `${actualWidth}px`}. Fluid columns use the Grid’s container width, not the page width.</Text>
      <div
        id={previewId}
        ref={containerRef}
        className="min-w-0 max-w-full rounded border bg-muted/20 p-2"
        style={{ width: `${requestedWidth}px` }}
      >
        <Stack gap="lg" align="stretch" className="w-full min-w-0">
          <section className="grid gap-2" aria-label="Auto-fit grid preview">
            <Text weight="semibold">Auto-fit: equal-width, equal-row cards</Text>
            <Grid layout="auto-fit" minItemWidth={220} gap="sm">
              {Array.from({ length: 4 }, (_, index) => (
                <Card key={index} className="min-w-0 p-3">Tile {index + 1}</Card>
              ))}
            </Grid>
          </section>
          <section className="grid gap-2" aria-label="Fluid grid preview">
            <Text weight="semibold">Fluid: independent heights and responsive spans</Text>
            <Grid layout="fluid" columns={{ sm: 1, md: 2, lg: 3 }} gap="sm">
              <Grid.Item>
                <Card title="Customer Defaults" className="p-3">
                  <Text>Long form summary</Text>
                  <Text>Additional configuration detail</Text>
                  <Text>One more line</Text>
                </Card>
              </Grid.Item>
              <Grid.Item><Card title="Segment Rules" className="p-3">Short summary</Card></Grid.Item>
              <Grid.Item><Card title="Health Score" className="p-3">Latest score</Card></Grid.Item>
              <Grid.Item span={{ sm: 1, md: 2, lg: 2 }}>
                <Card title="Renewal Alerts" className="p-3">Span two columns at the medium and large tiers</Card>
              </Grid.Item>
              <Grid.Item><Card title="Support SLA" className="p-3">Response summary</Card></Grid.Item>
            </Grid>
          </section>
        </Stack>
      </div>
    </Stack>
  );
}
