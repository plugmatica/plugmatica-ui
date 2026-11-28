import { Tooltip, TooltipProvider, Button } from "@plugmatica/ui-kit";

export default function TooltipPlacementDemo() {
  return (
    <TooltipProvider delayDuration={0}>
      <div className="flex flex-wrap items-center gap-4 p-12">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip key={side} content={`Requested ${side} placement; Radix may flip to stay visible`} side={side}>
            <Button variant="outlined" color="secondary">{side}</Button>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
