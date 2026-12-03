import {
  Card,
  Grid,
  Stack,
  Typography,
  type CardVariant,
  type CardDensity,
} from "@plugmatica/ui-kit";

const variants: { variant: CardVariant; title: string; body: string }[] = [
  {
    variant: "default",
    title: "Default Variant",
    body: "Default card styling.",
  },
  {
    variant: "outline",
    title: "Outline Variant",
    body: "Card with a clear border.",
  },
  {
    variant: "subtle",
    title: "Subtle Variant",
    body: "Subtle background, no border.",
  },
  {
    variant: "ghost",
    title: "Ghost Variant",
    body: "No background or border until hover (if applicable).",
  },
  {
    variant: "elevated",
    title: "Elevated Variant",
    body: "Card with a shadow for depth.",
  },
  { variant: "panel", title: "Panel Variant", body: "Special panel styling." },
];
const densities: { density: CardDensity; title: string; body: string }[] = [
  {
    density: "compact",
    title: "Compact Card",
    body: "Tighter spacing for dense plugin panels.",
  },
  {
    density: "default",
    title: "Default Card",
    body: "Standard spacing for most platform surfaces.",
  },
  {
    density: "relaxed",
    title: "Relaxed Card",
    body: "Generous spacing for content-heavy panels.",
  },
];

export default function CardVariantsDemo() {
  return (
    <Stack gap="xl">
      <Stack gap="md">
        <Typography.Text as="h3" size="lg" weight="semibold">
          Variants
        </Typography.Text>
        <Grid layout="auto-fit" minItemWidth={220} gap="md">
          {variants.map(({ variant, title, body }) => (
            <Card key={variant} variant={variant} title={title}>
              <Typography.Text size="sm">{body}</Typography.Text>
            </Card>
          ))}
        </Grid>
      </Stack>
      <Stack gap="md">
        <Typography.Text as="h3" size="lg" weight="semibold">
          Density
        </Typography.Text>
        {densities.map(({ density, title, body }) => (
          <Card key={density} density={density} title={title}>
            <Typography.Text size="sm">{body}</Typography.Text>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
