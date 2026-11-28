"use client";

import * as React from "react";
import { Button, Skeleton } from "@plugmatica/ui-kit";

/** Replace a composed loading skeleton with local example content on demand. */
export default function App() {
  const [loading, setLoading] = React.useState(true);

  return (
    <div className="max-w-md space-y-3">
      <Button size="sm" variant="outlined" onClick={() => setLoading((current) => !current)}>
        {loading ? "Show loaded profile" : "Reload preview"}
      </Button>
      <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
        {loading ? "Profile preview is loading." : "Profile preview is ready."}
      </p>
      <section
        aria-label="Profile card preview"
        aria-busy={loading}
        className="space-y-4 rounded-lg border border-border p-4"
      >
        {loading ? (
          <>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                AC
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold">Alex Chen</h4>
                <p className="text-sm text-muted-foreground">Product design</p>
              </div>
            </div>
            <p className="text-sm">
              Alex works with the team on reusable interface patterns and accessible loading states.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
