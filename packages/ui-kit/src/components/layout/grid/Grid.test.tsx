import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Grid,
  GridItem,
  GridPrimitive,
  balancedRowSizes,
  balancedTrackPlan,
  type GridItemContribution,
} from "./Grid";

describe("GridPrimitive", () => {
  it("keeps fixed columns as the default layout", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive cols={3}>content</GridPrimitive>,
    );
    expect(markup).toContain('data-layout="fixed"');
    expect(markup).toContain('data-cols="3"');
    expect(markup).toContain('data-align="stretch"');
  });

  it("exposes a stable minimum width for auto-fit layouts", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive layout="auto-fit" minItemWidth={260}>
        content
      </GridPrimitive>,
    );
    expect(markup).toContain('data-layout="auto-fit"');
    expect(markup).toContain("--pm-grid-min-item-width:260px");
  });

  it("preserves CSS lengths for auto-fit minimum widths", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive layout="auto-fit" minItemWidth="22rem">
        content
      </GridPrimitive>,
    );
    expect(markup).toContain("--pm-grid-min-item-width:22rem");
  });

  it("exposes balanced sizing hints while retaining an SSR-safe layout", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive layout="balanced" minItemWidth={240} maxItemWidth={480}>
        content
      </GridPrimitive>,
    );
    expect(markup).toContain('data-layout="balanced"');
    expect(markup).toContain("--pm-grid-min-item-width:240px");
    expect(markup).toContain("--pm-grid-max-item-width:480px");
    expect(markup).not.toContain("data-pm-grid-balanced-ready");
  });

  it("starts fluid layouts from their smallest container tier", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive layout="fluid" columns={{ sm: 1, md: 2, lg: 3, xl: 4 }}>
        content
      </GridPrimitive>,
    );
    expect(markup).toContain('data-layout="fluid"');
    expect(markup).toContain('data-packing="ordered"');
    expect(markup).toContain("--pm-grid-fluid-columns:1");
    // The 4px default now comes from --pm-grid-fluid-row-unit in the
    // shared token sheet. Do not shadow scoped tokens with an inline default.
    expect(markup).not.toContain("--pm-grid-fluid-row-unit");
  });

  it("keeps owner-supplied fluid row-unit overrides", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive
        layout="fluid"
        style={{ "--pm-grid-fluid-row-unit": "8px" } as React.CSSProperties}
      />,
    );
    expect(markup).toContain("--pm-grid-fluid-row-unit:8px");
  });

  it("supports dense packing as an explicit fluid-grid policy", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive layout="fluid" packing="dense" />,
    );
    expect(markup).toContain('data-packing="dense"');
  });
});

describe("balanced row composition", () => {
  it.each([
    [4, 3, [2, 2]],
    [5, 3, [3, 2]],
    [6, 3, [3, 3]],
    [7, 3, [3, 2, 2]],
    [8, 3, [3, 3, 2]],
    [9, 3, [3, 3, 3]],
    [10, 3, [3, 3, 2, 2]],
    [11, 3, [3, 3, 3, 2]],
    [12, 3, [3, 3, 3, 3]],
    [13, 3, [3, 3, 3, 2, 2]],
    [7, 4, [4, 3]],
    [9, 4, [3, 3, 3]],
    [10, 4, [4, 3, 3]],
    [13, 4, [4, 3, 3, 3]],
  ])(
    "balances %i items within capacity %i as %j",
    (items, capacity, expected) => {
      expect(balancedRowSizes(items, capacity)).toEqual(expected);
    },
  );

  it("keeps the minimum possible row count while removing avoidable one-item tails", () => {
    expect(balancedRowSizes(7, 3)).toHaveLength(3);
    expect(balancedRowSizes(10, 3)).toHaveLength(4);
    expect(balancedRowSizes(13, 3)).toHaveLength(5);
  });

  it("creates virtual tracks that let mixed row sizes fill the same width", () => {
    expect(balancedTrackPlan(7, 3)).toEqual({
      rowSizes: [3, 2, 2],
      trackCount: 6,
      itemSpans: [2, 2, 2, 3, 3, 3, 3],
      mixedRows: true,
    });

    expect(balancedTrackPlan(7, 4)).toEqual({
      rowSizes: [4, 3],
      trackCount: 12,
      itemSpans: [3, 3, 3, 3, 4, 4, 4],
      mixedRows: true,
    });
  });

  it("keeps a simple one-span track model for uniform rows", () => {
    expect(balancedTrackPlan(6, 3)).toEqual({
      rowSizes: [3, 3],
      trackCount: 3,
      itemSpans: [1, 1, 1, 1, 1, 1],
      mixedRows: false,
    });
  });
});

describe("GridItem", () => {
  it("serializes responsive spans for container-driven placement", () => {
    const markup = renderToStaticMarkup(
      <GridItem span={{ sm: 1, md: 2, lg: 2 }}>content</GridItem>,
    );
    expect(markup).toContain('data-pm-grid-span-sm="1"');
    expect(markup).toContain('data-pm-grid-span-md="2"');
    expect(markup).toContain('data-pm-grid-span-lg="2"');
  });

  it("uses the same structured span contract for extension contributions", () => {
    const contribution: GridItemContribution = {
      key: "renewal-alerts",
      span: { sm: 1, md: 2, lg: 2 },
      render: () => <div>Renewal alerts</div>,
    };

    expect(contribution.span).toEqual({ sm: 1, md: 2, lg: 2 });
  });

  it("is available through the Grid.Item composition API", () => {
    const markup = renderToStaticMarkup(
      <Grid>
        <Grid.Item span="full">content</Grid.Item>
      </Grid>,
    );
    expect(markup).toContain('data-pm-grid-span="full"');
  });
});

describe("Grid", () => {
  it("collapses an empty semantic collection without removing its component contract", () => {
    const markup = renderToStaticMarkup(<Grid collapseWhenEmpty />);
    expect(markup).toContain('data-collapsed="true"');
  });
});

describe("fixed structured tracks", () => {
  it("accepts positive fractional weights and a content-sized action track", () => {
    const markup = renderToStaticMarkup(
      <GridPrimitive tracks={[0.4, 1, "auto"]}>
        <GridItem start={2}>Helper</GridItem>
        <GridItem span="full">Diagnostics</GridItem>
      </GridPrimitive>,
    );
    expect(markup).toContain('data-tracks=""');
    expect(markup).toContain(
      "--pm-grid-tracks:minmax(0, 0.4fr) minmax(0, 1fr) auto",
    );
    expect(markup).toContain('data-start="2"');
    expect(markup).toContain('data-pm-grid-span="full"');
  });

  it("falls back to cols for invalid/empty weights and ignores tracks in adaptive layouts", () => {
    for (const tracks of [
      [],
      [0],
      [-1, 1],
      [Number.NaN],
      [Number.POSITIVE_INFINITY],
    ]) {
      const markup = renderToStaticMarkup(
        <GridPrimitive cols={3} tracks={tracks} />,
      );
      expect(markup).toContain('data-cols="3"');
      expect(markup).not.toContain("data-tracks");
      expect(markup).not.toContain("--pm-grid-tracks");
    }
    for (const layout of ["auto-fit", "balanced", "fluid"] as const) {
      const markup = renderToStaticMarkup(
        <GridPrimitive layout={layout} tracks={[1, "auto"]} />,
      );
      expect(markup).not.toContain("data-tracks");
      expect(markup).not.toContain("--pm-grid-tracks");
    }
  });
});
