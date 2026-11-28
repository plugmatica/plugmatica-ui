"use client";

import * as React from "react";
import {
  Button,
  SkeletonAvatar,
  SkeletonButton,
  SkeletonText,
  SkeletonTitle,
} from "@plugmatica/ui-kit";

/** Compare the four semantic presets with consumer className sizing overrides. */
export default function App() {
  const [larger, setLarger] = React.useState(false);

  return (
    <div className="max-w-lg space-y-3">
      <Button
        size="sm"
        variant="outlined"
        aria-pressed={larger}
        onClick={() => setLarger((value) => !value)}
      >
        {larger ? "Restore preset sizes" : "Show larger overrides"}
      </Button>
      <div className="grid grid-cols-2 gap-4 rounded-lg border border-border p-4">
        <section className="space-y-2" aria-label="Avatar placeholder">
          <p className="text-sm font-medium">Avatar</p>
          <SkeletonAvatar className={larger ? "h-12 w-12" : undefined} />
        </section>
        <section className="space-y-2" aria-label="Title placeholder">
          <p className="text-sm font-medium">Title</p>
          <SkeletonTitle className={larger ? "h-8 w-full" : undefined} />
        </section>
        <section className="space-y-2" aria-label="Text placeholder">
          <p className="text-sm font-medium">Text</p>
          <SkeletonText className={larger ? "h-4" : undefined} />
        </section>
        <section className="space-y-2" aria-label="Button placeholder">
          <p className="text-sm font-medium">Button</p>
          <SkeletonButton className={larger ? "h-10 w-full" : undefined} />
        </section>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {larger
          ? "ClassName overrides enlarge the placeholders without changing shared token defaults."
          : "Each placeholder uses its default component tokens."}
      </p>
    </div>
  );
}
