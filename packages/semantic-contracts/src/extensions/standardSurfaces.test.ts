import { test as vitestTest } from "vitest";
import type { PluginExtensionSurface } from "../entities/extension";
import {
  isStandardExtensionContractId,
  standardExtensionSurfaces,
  standardSurfaceContract,
  standardSurfaceContractRequirement,
  standardSurfaceDefinition,
  standardSurfaceForContractId,
  validateStandardContribution,
  validateStandardSurfaceDefinition,
  type StandardExtensionSurfaceName,
} from "./standardSurfaces";

vitestTest("standardSurfaces contract behavior", () => {
  function assert(condition: unknown, message: string): asserts condition {
    if (!condition) throw new Error(message);
  }

  function equal(actual: unknown, expected: unknown, message: string): void {
    if (actual !== expected) {
      throw new Error(
        `${message}: expected ${String(expected)}, received ${String(actual)}`,
      );
    }
  }

  type ExpectedSurfaceContract = readonly [
    contractId: string,
    operations: readonly string[],
  ];

  const expected = {
    page: ["plugmatica.ui.page", []],
    page_header: ["plugmatica.ui.page-header", []],
    dialog: ["plugmatica.ui.dialog", []],
    grid: ["plugmatica.ui.grid", []],
    nav_menu: ["plugmatica.ui.nav-menu", ["select"]],
    form: ["plugmatica.ui.form", ["submit", "reset"]],
    field: ["plugmatica.ui.form-field", ["change", "blur"]],
    card: ["plugmatica.ui.card", []],
    action: ["plugmatica.ui.action", ["click"]],
    table: [
      "plugmatica.ui.table",
      [
        "refresh",
        "export",
        "row.select",
        "sort.change",
        "filter.change",
        "pagination.change",
      ],
    ],
    chart: ["plugmatica.ui.chart", []],
    metric: ["plugmatica.ui.metric", []],
    tabs: ["plugmatica.ui.tabs", ["change"]],
    panel: ["plugmatica.ui.panel", ["open", "close"]],
    settings_section: ["plugmatica.ui.settings-section", ["save", "reset"]],
    wizard: ["plugmatica.ui.wizard", ["next", "previous", "finish", "cancel"]],
    slot: ["plugmatica.ui.slot", []],
    slot_frame: ["plugmatica.ui.slot-frame", []],
    slot_container: ["plugmatica.ui.slot-container", []],
  } as const satisfies Record<
    StandardExtensionSurfaceName,
    ExpectedSurfaceContract
  >;

  const contractIds = new Set<string>();
  for (const surface of Object.keys(
    expected,
  ) as StandardExtensionSurfaceName[]) {
    const definition = standardExtensionSurfaces[surface];
    const [contractId, operations] = expected[surface];

    equal(definition.contract.id, contractId, `${surface} contract id`);
    equal(definition.contract.version, "1.0.0", `${surface} contract version`);
    assert(
      definition.points.length > 0,
      `${surface} must expose at least one canonical point`,
    );
    equal(
      JSON.stringify(definition.operations),
      JSON.stringify(operations),
      `${surface} operations`,
    );
    assert(
      !contractIds.has(definition.contract.id),
      `duplicate standard contract id ${definition.contract.id}`,
    );
    contractIds.add(definition.contract.id);

    const instanceA = standardSurfaceDefinition(
      surface,
      `customer.detail.${surface}`,
    );
    const instanceB = standardSurfaceDefinition(
      surface,
      `orders.detail.${surface}`,
    );
    assert(
      instanceA.key !== instanceB.key,
      `${surface} instance keys should vary`,
    );
    equal(
      instanceA.contract.id,
      instanceB.contract.id,
      `${surface} contract is instance-independent`,
    );
    equal(
      instanceA.contract.id,
      definition.contract.id,
      `${surface} definition contract`,
    );
    equal(
      validateStandardSurfaceDefinition(instanceA).length,
      0,
      `${surface} canonical definition validates`,
    );

    const requirement = standardSurfaceContractRequirement(surface);
    equal(
      requirement.id,
      definition.contract.id,
      `${surface} target requirement id`,
    );
    equal(
      requirement.version,
      `^${definition.contract.version}`,
      `${surface} target requirement version`,
    );
    equal(
      standardSurfaceContract(surface).id,
      definition.contract.id,
      `${surface} contract helper`,
    );
    equal(
      standardSurfaceForContractId(definition.contract.id),
      surface,
      `${surface} reverse lookup`,
    );
    assert(
      isStandardExtensionContractId(definition.contract.id),
      `${surface} contract id is reserved`,
    );
  }

  // Card and Panel share one spatial vocabulary, but keep their own descriptions.
  const spatialKeys = [
    "top.left",
    "top.center",
    "top.right",
    "middle.left",
    "middle.center",
    "middle.right",
    "bottom.left",
    "bottom.center",
    "bottom.right",
  ];
  for (const surface of ["card", "panel"] as const) {
    const actual = standardExtensionSurfaces[surface].points;
    equal(
      JSON.stringify(actual.map((p) => p.key)),
      JSON.stringify(spatialKeys),
      `${surface} spatial order`,
    );
    assert(
      actual.every((p) => p.group === "Spatial" && p.multiple),
      `${surface} spatial metadata`,
    );
    equal(
      actual[4].description,
      `Adds content to the ${surface}'s main content zone.`,
      `${surface} center description`,
    );
  }

  const invalidTabs: PluginExtensionSurface = {
    key: "customer.detail.tabs",
    surface: "tabs",
    contract: { id: "plugmatica.customer.detail.tabs", version: "1.0.0" },
    points: [{ key: "items", multiple: true }],
    operations: ["change"],
  };
  assert(
    validateStandardSurfaceDefinition(invalidTabs).some(
      (issue) => issue.field === "contract",
    ),
    "plugin-specific copy of standard Tabs contract must be rejected",
  );

  const customSurface: PluginExtensionSurface = {
    key: "customer.detail.timeline",
    surface: "custom",
    contract: { id: "acme.customer.timeline", version: "1.0.0" },
    points: [{ key: "items", multiple: true }],
    operations: ["reload"],
  };
  equal(
    validateStandardSurfaceDefinition(customSurface).length,
    0,
    "custom contract escape hatch",
  );

  const reservedCustomContract: PluginExtensionSurface = {
    ...customSurface,
    contract: { id: "plugmatica.ui.tabs", version: "1.0.0" },
  };
  assert(
    validateStandardSurfaceDefinition(reservedCustomContract).some(
      (issue) => issue.field === "contract",
    ),
    "custom surfaces must not masquerade as a canonical standard contract",
  );

  // Compile-time contract vocabulary: callers cannot invent standard point/operation names.
  const typedSpatialPoint: import("./standardSurfaces").StandardExtensionPointKey<"card"> =
    "top.left";
  // @ts-expect-error Card does not expose arbitrary spatial point keys.
  const invalidSpatialPoint: import("./standardSurfaces").StandardExtensionPointKey<"card"> =
    "top.unknown";
  void typedSpatialPoint;
  void invalidSpatialPoint;

  const typedTabPoint: import("./standardSurfaces").StandardExtensionPointKey<"tabs"> =
    "items";
  const typedTabOperation: import("./standardSurfaces").StandardExtensionOperationKey<"tabs"> =
    "change";
  void typedTabPoint;
  void typedTabOperation;
  // @ts-expect-error standard Tabs does not expose an arbitrary point.
  const invalidTypedTabPoint: import("./standardSurfaces").StandardExtensionPointKey<"tabs"> =
    "customer.items";
  // @ts-expect-error standard Tabs does not expose an arbitrary operation.
  const invalidTypedTabOperation: import("./standardSurfaces").StandardExtensionOperationKey<"tabs"> =
    "switch";
  void invalidTypedTabPoint;
  void invalidTypedTabOperation;

  equal(
    validateStandardContribution("tabs", "items", {
      key: "analytics",
      render: () => null,
      placement: { after: "overview" },
    }).length,
    0,
    "valid structured tab contribution",
  );
  assert(
    validateStandardContribution("tabs", "items", {
      key: "analytics",
      render: "not-a-function",
    }).some((issue) => issue.includes("render")),
    "structured contribution validator rejects wrong field types",
  );
  assert(
    validateStandardContribution("table", "columns", {
      key: "status",
      renderCell: () => null,
    }).some((issue) => issue.includes("header")),
    "structured contribution validator rejects missing required fields",
  );
  equal(
    validateStandardContribution("card", "top.right", { arbitrary: true })
      .length,
    0,
    "renderable points do not apply structured contribution validation",
  );

  const typedContribution: import("./targets").StandardContributionFor<
    "wizard",
    "steps"
  > = {
    key: "review",
    title: "Review",
    render: () => null,
  };
  void typedContribution;
  // @ts-expect-error wizard step contributions require a title.
  const invalidTypedContribution: import("./targets").StandardContributionFor<
    "wizard",
    "steps"
  > = {
    key: "review",
    render: () => null,
  };
  void invalidTypedContribution;
});
