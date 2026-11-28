import {
  Button,
  type ButtonColor,
  type ButtonVariant,
} from "@plugmatica/ui-kit";
import { useState } from "react";

const colors: ButtonColor[] = [
  "default", "primary", "secondary", "destructive", "success", "warning", "info",
];
const variants: ButtonVariant[] = [
  "solid", "outlined", "dashed", "filled", "text", "link",
];

export default function ButtonBasicDemo() {
  const [chosen, setChosen] = useState("Choose a variant to inspect its intent");
  return (
    <div className="flex flex-col gap-6">
      {colors.map((color) => (
        <div key={color} className="flex flex-col gap-3">
          <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Color: {color}
          </h4>
          <div className="flex flex-wrap items-center gap-3">
            {variants.map((variant) => (
              <Button key={variant} color={color} variant={variant} size="sm" onClick={() => setChosen(`${color} / ${variant} selected (local demo)`)}>
                {variant.charAt(0).toUpperCase() + variant.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      ))}
      <p role="status" aria-live="polite">{chosen}</p>
    </div>
  );
}
