import { Tooltip, TooltipProvider, Button, Stack } from "@plugmatica/ui-kit";

export default function TooltipPlacementDemo() {
  return (
    <TooltipProvider delayDuration={0}>
      <Stack
        direction="row"
        wrap
        align="center"
        justify="center"
        gap="lg"
        padding="xl"
      >
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip
            key={side}
            content={`Requested ${side} placement; Radix may flip to stay visible`}
            side={side}
          >
            <Button variant="outlined" color="secondary">
              {side}
            </Button>
          </Tooltip>
        ))}
      </Stack>
    </TooltipProvider>
  );
}
