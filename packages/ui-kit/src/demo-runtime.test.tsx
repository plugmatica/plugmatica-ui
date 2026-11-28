/// <reference types="vite/client" />
import * as React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

// Every shipping demo is exercised. Import modules during test collection so
// the first (heavier) DataTable demo is not charged for Vite's cold transform
// as part of its individual mount timeout under parallel Turbo load.
const demos = import.meta.glob<{ default: React.ComponentType }>(
  "./components/**/demo/*.tsx",
  { eager: true },
);
afterEach(cleanup);

class MountBoundary extends React.Component<
  React.PropsWithChildren<{ onError: (error: Error) => void }>,
  { error: Error | null }
> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error);
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}

describe("shipping demo runtime mounts", () => {
  for (const [path, { default: Demo }] of Object.entries(demos)) {
    it(path, async () => {
      let failure: Error | null = null;
      let commits = 0;
      await act(async () => {
        render(
          <MountBoundary
            onError={(error) => {
              failure = error;
            }}
          >
            <React.Profiler
              id={path}
              onRender={() => {
                if (++commits > 50)
                  throw new Error(`Demo did not settle: ${path}`);
              }}
            >
              <Demo />
            </React.Profiler>
          </MountBoundary>,
        );
      });
      expect(failure).toBeNull();
      expect(commits).toBeLessThan(50);
    });
  }
});
