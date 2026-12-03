import * as React from "react";
import { Card, Grid, Slider, Stack, Text } from "@plugmatica/ui-kit";

export default function GridResponsiveDemo() {
  const [requestedWidth, setRequestedWidth] = React.useState(740);
  const [actualWidth, setActualWidth] = React.useState<number | null>(null);
  const controlId = React.useId();
  const previewId = React.useId();
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const measure = () =>
      setActualWidth(Math.round(root.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack gap="md" fullWidth shrink>
      <Stack gap="xs">
        <Text id={controlId} size="sm">
          Requested preview width: {requestedWidth}px
        </Text>
        <Slider
          aria-labelledby={controlId}
          aria-controls={previewId}
          min={320}
          max={1080}
          step={20}
          value={[requestedWidth]}
          onValueChange={(values) =>
            setRequestedWidth(values[0] ?? requestedWidth)
          }
        />
      </Stack>
      <Text color="muted">
        Actual available width:{" "}
        {actualWidth === null ? "measuring" : `${actualWidth}px`}. Fluid columns
        use the Grid’s container width, not the page width.
      </Text>
      <Stack
        id={previewId}
        ref={containerRef}
        width={requestedWidth}
        gap="lg"
        shrink
      >
        <Stack gap="sm" role="region" aria-label="Auto-fit grid preview">
          <Text weight="semibold">Auto-fit: equal-width, equal-row cards</Text>
          <Grid layout="auto-fit" minItemWidth={220} gap="sm">
            {Array.from({ length: 4 }, (_, index) => (
              <Card key={index} density="compact">
                Tile {index + 1}
              </Card>
            ))}
          </Grid>
        </Stack>
        <Stack gap="sm" role="region" aria-label="Fluid grid preview">
          <Text weight="semibold">
            Fluid: independent heights and responsive spans
          </Text>
          <Grid layout="fluid" columns={{ sm: 1, md: 2, lg: 3 }} gap="sm">
            <Grid.Item>
              <Card title="Customer Defaults" density="compact">
                <Stack gap="xs">
                  <Text>Long form summary</Text>
                  <Text>Additional configuration detail</Text>
                  <Text>One more line</Text>
                </Stack>
              </Card>
            </Grid.Item>
            <Grid.Item>
              <Card title="Segment Rules" density="compact">
                Short summary
              </Card>
            </Grid.Item>
            <Grid.Item>
              <Card title="Health Score" density="compact">
                Latest score
              </Card>
            </Grid.Item>
            <Grid.Item span={{ sm: 1, md: 2, lg: 2 }}>
              <Card title="Renewal Alerts" density="compact">
                Span two columns at the medium and large tiers
              </Card>
            </Grid.Item>
            <Grid.Item>
              <Card title="Support SLA" density="compact">
                Response summary
              </Card>
            </Grid.Item>
          </Grid>
        </Stack>
      </Stack>
    </Stack>
  );
}
