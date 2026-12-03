import type {
  ExtensionContractDefinition,
  ExtensionContractRequirement,
  PluginExtensionSurface,
  PluginExtensionSurfacePoint,
} from "../entities/extension";
import type { ExtensionSurface } from "../enums/extension";

/**
 * Developer-facing importance levels for standard extension points.
 * @category Standard extension surfaces
 */
export type StandardExtensionPointImportance = "primary" | "advanced";

/**
 * Runtime-checkable field vocabulary for canonical structured contributions.
 * @category Standard extension surfaces
 */
export type StandardContributionFieldType =
  | "string"
  | "number"
  | "boolean"
  | "function"
  | "object"
  | "string[]"
  | "unknown";

/**
 * Canonical schema for points resolved through `contribute(context)` rather
 * than a renderable component module. `unknown` means the field must exist but
 * its value is deliberately owned by the consuming semantic component (for
 * example a ReactNode header).
 * @category Standard extension surfaces
 */
export type StandardContributionSchema = {
  /** Discriminator identifying this as a structured contribution schema. */
  readonly kind: "object";
  /** Required contribution fields and their portable types. */
  readonly required: Readonly<Record<string, StandardContributionFieldType>>;
  /** Optional contribution fields and their portable types. */
  readonly optional?: Readonly<Record<string, StandardContributionFieldType>>;
  /** Whether fields absent from the schema are accepted. */
  readonly allowUnknownFields?: boolean;
};

/**
 * Human-readable point metadata used by UI-kit, plugin-build and devtools.
 *
 * Only `key` and `multiple` are emitted as first-class manifest point fields.
 * Descriptive fields live in `surface.metadata.pointDefinitions` for runtime
 * tooling such as the developer surface inspector.
 * @category Standard extension surfaces
 */
export type StandardExtensionPointDefinition = PluginExtensionSurfacePoint & {
  /** Human-readable label displayed for this standard extension point definition. */
  label: string;
  /** Optional human-readable description of this standard extension point definition. */
  description: string;
  /** Optional documentation group used to organize this contribution point in developer tooling. */
  group: string;
  /** Whether the contribution point belongs to the primary or advanced developer surface. */
  importance: StandardExtensionPointImportance;
  /** Present only for points that consume structured contributions. */
  contributionSchema?: StandardContributionSchema;
};

/**
 * Canonical contract definition for one standard Plugmatica extension surface.
 * @category Standard extension surfaces
 */
export type StandardExtensionSurfaceContract = {
  /** Semantic surface family implemented by the contract. */
  surface: Exclude<ExtensionSurface, "custom">;
  /** Canonical UI Kit component associated with the surface. */
  component: string;
  /** Protocol identity for the standard surface. */
  contract: ExtensionContractDefinition;
  /** Canonical contribution points exposed by the surface. */
  points: readonly StandardExtensionPointDefinition[];
  /** Canonical operations exposed by the surface. */
  operations: readonly string[];
};

function point<
  const TKey extends string,
  const TSchema extends StandardContributionSchema | undefined = undefined,
>(
  key: TKey,
  label: string,
  description: string,
  group: string,
  importance: StandardExtensionPointImportance = "primary",
  multiple = true,
  contributionSchema?: TSchema,
): StandardExtensionPointDefinition & {
  key: TKey;
} & (TSchema extends StandardContributionSchema
    ? { contributionSchema: TSchema }
    : { contributionSchema?: undefined }) {
  return {
    key,
    label,
    description,
    group,
    importance,
    multiple,
    ...(contributionSchema ? { contributionSchema } : {}),
  } as unknown as StandardExtensionPointDefinition & {
    key: TKey;
  } & (TSchema extends StandardContributionSchema
      ? { contributionSchema: TSchema }
      : { contributionSchema?: undefined });
}

const orderedRenderContribution = {
  kind: "object",
  required: { key: "string", render: "function" },
  optional: { order: "number", placement: "object" },
} as const satisfies StandardContributionSchema;

const orderedItemContribution = {
  kind: "object",
  required: { key: "string", item: "object" },
  optional: { order: "number", placement: "object" },
} as const satisfies StandardContributionSchema;

/** The same nine canonical regions are published by Card and Panel. */
function spatialPoints(surface: "card" | "panel") {
  return [
    point(
      "top.left",
      "Top left",
      `Adds content to the ${surface}'s top-left zone.`,
      "Spatial",
    ),
    point(
      "top.center",
      "Top center",
      `Adds content to the ${surface}'s top-center/title zone.`,
      "Spatial",
    ),
    point(
      "top.right",
      "Top right",
      `Adds content to the ${surface}'s top-right/action zone.`,
      "Spatial",
    ),
    point(
      "middle.left",
      "Middle left",
      `Adds content to the ${surface}'s middle-left zone.`,
      "Spatial",
    ),
    point(
      "middle.center",
      "Middle center",
      `Adds content to the ${surface}'s main content zone.`,
      "Spatial",
    ),
    point(
      "middle.right",
      "Middle right",
      `Adds content to the ${surface}'s middle-right zone.`,
      "Spatial",
    ),
    point(
      "bottom.left",
      "Bottom left",
      `Adds content to the ${surface}'s bottom-left zone.`,
      "Spatial",
    ),
    point(
      "bottom.center",
      "Bottom center",
      `Adds content to the ${surface}'s footer zone.`,
      "Spatial",
    ),
    point(
      "bottom.right",
      "Bottom right",
      `Adds content to the ${surface}'s bottom-right zone.`,
      "Spatial",
    ),
  ] as const;
}

/**
 * Canonical vocabulary for every Plugmatica-owned semantic UI surface.
 *
 * Instance identity is deliberately absent from this catalog. For example,
 * `customer.detail.tabs` is an instance key while `plugmatica.ui.tabs` is the
 * reusable contract identity shared by every standard Tabs instance.
 * @category Standard extension surfaces
 */
export const standardExtensionSurfaces = {
  page: {
    surface: "page",
    component: "Page",
    contract: { id: "plugmatica.ui.page", version: "1.0.0" },
    points: [
      point(
        "before",
        "Before page",
        "Renders before owner page items.",
        "Page",
        "advanced",
      ),
      point(
        "items",
        "Page items",
        "Adds ordered top-level page sections.",
        "Page",
        "primary",
        true,
        orderedRenderContribution,
      ),
      point(
        "after",
        "After page",
        "Renders after owner page items.",
        "Page",
        "advanced",
      ),
    ],
    operations: [],
  },

  page_header: {
    surface: "page_header",
    component: "PageHeader",
    contract: { id: "plugmatica.ui.page-header", version: "1.0.0" },
    points: [
      point(
        "title.before",
        "Before title",
        "Renders before the page title block.",
        "Title",
        "advanced",
      ),
      point(
        "title.after",
        "After title",
        "Renders after the page title block.",
        "Title",
        "advanced",
      ),
      point(
        "actions",
        "Header actions",
        "Adds ordered actions to the page header.",
        "Actions",
        "primary",
        true,
        orderedRenderContribution,
      ),
    ],
    operations: [],
  },

  dialog: {
    surface: "dialog",
    component: "Dialog",
    contract: { id: "plugmatica.ui.dialog", version: "1.0.0" },
    points: [
      point(
        "actions",
        "Dialog actions",
        "Adds ordered footer actions relative to the dialog owner’s stable action keys.",
        "Actions",
        "primary",
        true,
        orderedRenderContribution,
      ),
    ],
    operations: [],
  },

  grid: {
    surface: "grid",
    component: "Grid",
    contract: { id: "plugmatica.ui.grid", version: "1.0.0" },
    points: [
      point(
        "items",
        "Grid items",
        "Adds ordered grid items relative to stable owner item keys.",
        "Items",
        "primary",
        true,
        {
          ...orderedRenderContribution,
          optional: {
            ...orderedRenderContribution.optional,
            span: "unknown",
            className: "string",
          },
        },
      ),
    ],
    operations: [],
  },

  nav_menu: {
    surface: "nav_menu",
    component: "NavMenu",
    contract: { id: "plugmatica.ui.nav-menu", version: "1.0.0" },
    points: [
      point(
        "items",
        "Navigation items",
        "Adds ordered navigation items.",
        "Navigation",
        "primary",
        true,
        orderedItemContribution,
      ),
      point(
        "footer.items",
        "Footer navigation items",
        "Adds ordered footer navigation items.",
        "Navigation",
        "advanced",
        true,
        orderedItemContribution,
      ),
    ],
    operations: ["select"],
  },
  form: {
    surface: "form",
    component: "Form",
    contract: { id: "plugmatica.ui.form", version: "1.0.0" },
    points: [
      point(
        "header.before",
        "Before header",
        "Renders immediately before the form header.",
        "Header",
        "advanced",
      ),
      point(
        "header.after",
        "After header",
        "Renders immediately after the form header.",
        "Header",
        "advanced",
      ),
      point(
        "fields.before",
        "Before fields",
        "Renders above the form field collection.",
        "Fields",
      ),
      point(
        "fields",
        "Form fields",
        "Adds fields to the form field collection.",
        "Fields",
        "primary",
        true,
        orderedRenderContribution,
      ),
      point(
        "fields.after",
        "After fields",
        "Renders below the form field collection.",
        "Fields",
      ),
      point(
        "actions.before",
        "Before actions",
        "Renders immediately before the form actions.",
        "Actions",
        "advanced",
      ),
      point(
        "actions",
        "Form actions",
        "Adds actions to the form action area.",
        "Actions",
        "primary",
        true,
        orderedRenderContribution,
      ),
      point(
        "actions.after",
        "After actions",
        "Renders immediately after the form actions.",
        "Actions",
        "advanced",
      ),
      point(
        "footer.before",
        "Before footer",
        "Renders immediately before the form footer.",
        "Footer",
        "advanced",
      ),
      point(
        "footer.after",
        "After footer",
        "Renders immediately after the form footer.",
        "Footer",
        "advanced",
      ),
    ],
    operations: ["submit", "reset"],
  },

  field: {
    surface: "field",
    component: "FormField",
    contract: { id: "plugmatica.ui.form-field", version: "1.0.0" },
    points: [
      point(
        "label.before",
        "Before label",
        "Renders before the field label.",
        "Label",
        "advanced",
      ),
      point(
        "label.after",
        "After label",
        "Renders after the field label.",
        "Label",
      ),
      point(
        "control.before",
        "Before control",
        "Renders before the input control.",
        "Control",
      ),
      point(
        "control.after",
        "After control",
        "Renders after the input control.",
        "Control",
      ),
      point(
        "description.before",
        "Before description",
        "Renders before help or description text.",
        "Description",
        "advanced",
      ),
      point(
        "description.after",
        "After description",
        "Renders after help or description text.",
        "Description",
      ),
      point(
        "message.before",
        "Before validation message",
        "Renders before validation feedback.",
        "Validation",
        "advanced",
      ),
      point(
        "message.after",
        "After validation message",
        "Renders after validation feedback.",
        "Validation",
      ),
    ],
    operations: ["change", "blur"],
  },

  card: {
    surface: "card",
    component: "Card",
    contract: { id: "plugmatica.ui.card", version: "1.0.0" },
    points: spatialPoints("card"),
    operations: [],
  },

  action: {
    surface: "action",
    component: "Button",
    contract: { id: "plugmatica.ui.action", version: "1.0.0" },
    points: [
      point(
        "content.before",
        "Before button content",
        "Renders before the button label or icon.",
        "Content",
      ),
      point(
        "content.after",
        "After button content",
        "Renders after the button label or icon.",
        "Content",
      ),
    ],
    operations: ["click"],
  },

  table: {
    surface: "table",
    component: "DataTable",
    contract: { id: "plugmatica.ui.table", version: "1.0.0" },
    points: [
      point(
        "toolbar.before",
        "Before toolbar",
        "Renders before the table toolbar.",
        "Toolbar",
        "advanced",
      ),
      point(
        "toolbar.actions",
        "Toolbar actions",
        "Adds actions to the table toolbar.",
        "Toolbar",
      ),
      point(
        "toolbar.after",
        "After toolbar",
        "Renders after the table toolbar.",
        "Toolbar",
        "advanced",
      ),
      point(
        "columns",
        "Table columns",
        "Adds columns to the table.",
        "Table",
        "primary",
        true,
        {
          kind: "object",
          required: {
            key: "string",
            header: "unknown",
            renderCell: "function",
          },
          optional: { order: "number", placement: "object" },
        },
      ),
      point(
        "row.actions",
        "Row actions",
        "Adds actions to each table row.",
        "Rows",
      ),
      point(
        "selection.actions",
        "Selection actions",
        "Adds actions for the current selected-row set.",
        "Selection",
      ),
      point(
        "empty.before",
        "Before empty state",
        "Renders before the empty-state content.",
        "Empty state",
        "advanced",
      ),
      point(
        "empty.after",
        "After empty state",
        "Renders after the empty-state content.",
        "Empty state",
        "advanced",
      ),
      point(
        "footer.before",
        "Before footer",
        "Renders before the table footer.",
        "Footer",
        "advanced",
      ),
      point(
        "footer.after",
        "After footer",
        "Renders after the table footer.",
        "Footer",
        "advanced",
      ),
    ],
    // Loading remains owner/query state rather than an operation. Semantic
    // table state transitions are operations because extensions may validate,
    // cancel or rewrite sorting/filter/pagination requests before owner state
    // is mutated.
    operations: [
      "refresh",
      "export",
      "row.select",
      "sort.change",
      "filter.change",
      "pagination.change",
    ],
  },

  chart: {
    surface: "chart",
    component: "Chart",
    contract: { id: "plugmatica.ui.chart", version: "1.0.0" },
    // V1 permits contextual content around the visualization, but deliberately
    // does not allow cross-plugin mutation of datasets, axes, series or raw
    // renderer options. Those require a future declarative contribution model.
    points: [
      point(
        "before",
        "Before visualization",
        "Renders contextual content immediately before the chart.",
        "Context",
      ),
      point(
        "after",
        "After visualization",
        "Renders contextual content immediately after the chart.",
        "Context",
      ),
    ],
    operations: [],
  },

  metric: {
    surface: "metric",
    component: "Stat",
    contract: { id: "plugmatica.ui.metric", version: "1.0.0" },
    points: [
      point(
        "before",
        "Before metric",
        "Renders contextual content immediately before the metric.",
        "Context",
      ),
      point(
        "after",
        "After metric",
        "Renders contextual content immediately after the metric.",
        "Context",
      ),
    ],
    operations: [],
  },

  tabs: {
    surface: "tabs",
    component: "Tabs",
    contract: { id: "plugmatica.ui.tabs", version: "1.0.0" },
    points: [
      point("items", "Tabs", "Adds selectable tabs.", "Tabs", "primary", true, {
        ...orderedRenderContribution,
        optional: {
          ...orderedRenderContribution.optional,
          label: "unknown",
          disabled: "boolean",
        },
      }),
      point(
        "content.before",
        "Above tab content",
        "Renders above the selected tab content.",
        "Content",
      ),
      point(
        "content.after",
        "Below tab content",
        "Renders below the selected tab content.",
        "Content",
      ),
      point(
        "actions",
        "Tab actions",
        "Adds actions beside the tab list.",
        "Actions",
      ),
    ],
    operations: ["change"],
  },

  panel: {
    surface: "panel",
    component: "Panel",
    contract: { id: "plugmatica.ui.panel", version: "1.0.0" },
    points: spatialPoints("panel"),
    operations: ["open", "close"],
  },

  settings_section: {
    surface: "settings_section",
    component: "SettingsSection",
    contract: { id: "plugmatica.ui.settings-section", version: "1.0.0" },
    points: [
      point(
        "items.before",
        "Before settings",
        "Renders before the setting items.",
        "Settings",
      ),
      point(
        "items",
        "Setting items",
        "Adds settings to the section.",
        "Settings",
      ),
      point(
        "items.after",
        "After settings",
        "Renders after the setting items.",
        "Settings",
      ),
      point(
        "actions",
        "Section actions",
        "Adds actions to the settings section.",
        "Actions",
      ),
    ],
    operations: ["save", "reset"],
  },

  wizard: {
    surface: "wizard",
    component: "Wizard",
    contract: { id: "plugmatica.ui.wizard", version: "1.0.0" },
    points: [
      point(
        "steps",
        "Wizard steps",
        "Adds steps to the wizard.",
        "Steps",
        "primary",
        true,
        {
          ...orderedRenderContribution,
          required: { ...orderedRenderContribution.required, title: "string" },
          optional: {
            ...orderedRenderContribution.optional,
            validationFields: "string[]",
          },
        },
      ),
      point(
        "header.before",
        "Before header",
        "Renders before the wizard header.",
        "Header",
        "advanced",
      ),
      point(
        "content.before",
        "Above step content",
        "Renders above the active step.",
        "Content",
      ),
      point(
        "content.after",
        "Below step content",
        "Renders below the active step.",
        "Content",
      ),
      point(
        "footer.before",
        "Before footer",
        "Renders before wizard navigation.",
        "Footer",
        "advanced",
      ),
      point(
        "footer.actions",
        "Footer actions",
        "Adds actions to wizard navigation.",
        "Footer",
      ),
      point(
        "footer.after",
        "After footer",
        "Renders after wizard navigation.",
        "Footer",
        "advanced",
      ),
    ],
    operations: ["next", "previous", "finish", "cancel"],
  },

  slot: {
    surface: "slot",
    component: "ExtensionSlot",
    contract: { id: "plugmatica.ui.slot", version: "1.0.0" },
    points: [
      point("content", "Content", "Adds content to the slot.", "Content"),
    ],
    operations: [],
  },

  slot_frame: {
    surface: "slot_frame",
    component: "SlotFrame",
    contract: { id: "plugmatica.ui.slot-frame", version: "1.0.0" },
    points: [
      point(
        "header.before",
        "Before header",
        "Renders immediately before the frame header.",
        "Header",
        "advanced",
      ),
      point(
        "header.actions",
        "Header actions",
        "Adds actions to the right side of the frame header.",
        "Header",
      ),
      point(
        "content.before",
        "Above content",
        "Renders between the header and the main frame content.",
        "Content",
      ),
      point(
        "content",
        "Main content",
        "Adds content inside the main frame body.",
        "Content",
      ),
      point(
        "content.after",
        "Below content",
        "Renders after the main content and before the footer.",
        "Content",
      ),
      point(
        "footer.before",
        "Before footer",
        "Renders immediately before the frame footer.",
        "Footer",
        "advanced",
      ),
      point(
        "footer.actions",
        "Footer actions",
        "Adds actions to the frame footer.",
        "Footer",
      ),
      point(
        "footer.after",
        "After footer",
        "Renders immediately after the frame footer.",
        "Footer",
        "advanced",
      ),
    ],
    operations: [],
  },

  slot_container: {
    surface: "slot_container",
    component: "ExtensionSlotContainer",
    contract: { id: "plugmatica.ui.slot-container", version: "1.0.0" },
    points: [
      point("content", "Content", "Adds content to the container.", "Content"),
    ],
    operations: [],
  },
} as const satisfies Record<
  Exclude<ExtensionSurface, "custom">,
  StandardExtensionSurfaceContract
>;

/**
 * Names of all canonical Plugmatica extension surfaces.
 * @category Standard extension surfaces
 */
export type StandardExtensionSurfaceName =
  keyof typeof standardExtensionSurfaces;
/**
 * Contract identifiers published by canonical standard extension surfaces.
 * @category Standard extension surfaces
 */
export type StandardExtensionContractId =
  (typeof standardExtensionSurfaces)[StandardExtensionSurfaceName]["contract"]["id"];
/**
 * Contribution-point keys exposed by a selected standard extension surface.
 * @category Standard extension surfaces
 */
export type StandardExtensionPointKey<
  TSurface extends StandardExtensionSurfaceName,
> = (typeof standardExtensionSurfaces)[TSurface]["points"][number]["key"];
/**
 * Operation keys exposed by a selected standard extension surface.
 * @category Standard extension surfaces
 */
export type StandardExtensionOperationKey<
  TSurface extends StandardExtensionSurfaceName,
> = (typeof standardExtensionSurfaces)[TSurface]["operations"][number];

/**
 * Validation issue found while checking a standard surface declaration.
 * @category Standard extension surfaces
 */
export type StandardSurfaceValidationIssue = {
  /** Surface declaration field that failed validation. */
  field: "surface" | "contract" | "points" | "operations";
  /** Human-readable explanation of the validation failure. */
  message: string;
};

/**
 * Return the canonical contract definition for a standard extension surface.
 * @category Standard extension surfaces
 * @param surface Canonical standard surface whose contract is required.
 * @returns The canonical contract definition for the surface.
 */
export function standardSurfaceContract<
  TSurface extends StandardExtensionSurfaceName,
>(surface: TSurface): (typeof standardExtensionSurfaces)[TSurface]["contract"] {
  return standardExtensionSurfaces[surface].contract;
}

/**
 * Canonical requirement for targeting a standard surface from another plugin.
 * This lets authors/tooling depend on the standard family without copying its
 * contract id into plugin-specific code or manifests.
 */
/**
 * @category Standard extension surfaces
 * @param surface Canonical standard surface to target.
 * @returns The compatible contract requirement for consumers.
 */
export function standardSurfaceContractRequirement(
  surface: StandardExtensionSurfaceName,
): ExtensionContractRequirement {
  const contract = standardExtensionSurfaces[surface].contract;
  return { id: contract.id, version: `^${contract.version}` };
}

/**
 * Create a manifest surface declaration from the canonical standard-surface catalog.
 * @category Standard extension surfaces
 * @param surface Canonical standard surface to declare.
 * @param key Public identity of the concrete surface instance.
 * @param metadata Additional manifest metadata to merge into the generated declaration.
 * @returns A plugin extension-surface declaration using the canonical contract.
 */
export function standardSurfaceDefinition(
  surface: StandardExtensionSurfaceName,
  key: string,
  metadata: Record<string, unknown> = {},
): PluginExtensionSurface {
  const standard = standardExtensionSurfaces[surface];

  return {
    key,
    surface: standard.surface,
    contract: { ...standard.contract },
    points: standard.points.map(({ key: pointKey, multiple }) => ({
      key: pointKey,
      multiple,
    })),
    operations: [...standard.operations],
    metadata: {
      ...metadata,
      pointDefinitions: standard.points.map((definition) => ({
        ...definition,
      })),
    },
  };
}

type StandardContributionFieldValue<
  TField extends StandardContributionFieldType,
> = TField extends "string"
  ? string
  : TField extends "number"
    ? number
    : TField extends "boolean"
      ? boolean
      : TField extends "function"
        ? (...args: any[]) => unknown
        : TField extends "object"
          ? Record<string, unknown>
          : TField extends "string[]"
            ? readonly string[]
            : unknown;

type StandardContributionFromSchema<
  TSchema extends StandardContributionSchema,
> = {
  [K in keyof TSchema["required"]]: StandardContributionFieldValue<
    TSchema["required"][K]
  >;
} & (TSchema["optional"] extends Readonly<
  Record<string, StandardContributionFieldType>
>
  ? {
      [K in keyof TSchema["optional"]]?: StandardContributionFieldValue<
        TSchema["optional"][K]
      >;
    }
  : Record<never, never>);

type StandardPointDefinitionFor<
  TSurface extends StandardExtensionSurfaceName,
  TPoint extends string,
> = Extract<
  (typeof standardExtensionSurfaces)[TSurface]["points"][number],
  { readonly key: TPoint }
>;

/**
 * Structured contribution type projected directly from the canonical standard
 * surface schema. Points without a structured schema intentionally resolve to
 * `unknown`, because they are renderable-module points instead.
 * @category Standard extension surfaces
 */
export type StandardContributionFor<
  TSurface extends StandardExtensionSurfaceName,
  TPoint extends string,
> =
  StandardPointDefinitionFor<TSurface, TPoint> extends {
    readonly contributionSchema: infer TSchema extends
      StandardContributionSchema;
  }
    ? StandardContributionFromSchema<TSchema>
    : unknown;

/**
 * Return the structured contribution schema for a standard surface point when one exists.
 * @category Standard extension surfaces
 * @param surface Canonical surface containing the contribution point.
 * @param pointKey Contribution point key to inspect.
 * @returns The structured schema, or null for renderable/unstructured points.
 */
export function standardContributionSchema(
  surface: StandardExtensionSurfaceName,
  pointKey: string,
): StandardContributionSchema | null {
  const definition = standardExtensionSurfaces[surface].points.find(
    (candidate) => candidate.key === pointKey,
  ) as StandardExtensionPointDefinition | undefined;
  return definition?.contributionSchema ?? null;
}

/**
 * Validate a structured standard-surface contribution at the runtime boundary.
 * Renderable points intentionally return no issue because their contract is a
 * React component module rather than a `contribute()` payload.
 */
/**
 * @category Standard extension surfaces
 * @param surface Canonical surface containing the contribution point.
 * @param pointKey Contribution point key to validate against.
 * @param value Contribution payload to validate.
 * @returns Validation messages; an empty array means the payload is valid or the point is unstructured.
 */
export function validateStandardContribution(
  surface: StandardExtensionSurfaceName,
  pointKey: string,
  value: unknown,
): string[] {
  const schema = standardContributionSchema(surface, pointKey);
  if (!schema) return [];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return [`${surface}:${pointKey} contribution must be an object.`];
  }

  const record = value as Record<string, unknown>;
  const issues: string[] = [];
  for (const [field, fieldType] of Object.entries(schema.required)) {
    if (!(field in record)) {
      issues.push(
        `${surface}:${pointKey} contribution is missing required field '${field}'.`,
      );
      continue;
    }
    if (!matchesContributionFieldType(record[field], fieldType)) {
      issues.push(
        `${surface}:${pointKey} contribution field '${field}' must be ${describeContributionFieldType(fieldType)}.`,
      );
    }
  }

  for (const [field, fieldType] of Object.entries(schema.optional ?? {})) {
    if (record[field] === undefined) continue;
    if (!matchesContributionFieldType(record[field], fieldType)) {
      issues.push(
        `${surface}:${pointKey} contribution field '${field}' must be ${describeContributionFieldType(fieldType)} when provided.`,
      );
    }
  }

  if (!schema.allowUnknownFields) {
    const known = new Set([
      ...Object.keys(schema.required),
      ...Object.keys(schema.optional ?? {}),
    ]);
    for (const field of Object.keys(record)) {
      if (!known.has(field)) {
        issues.push(
          `${surface}:${pointKey} contribution contains unknown field '${field}'.`,
        );
      }
    }
  }
  return issues;
}

function matchesContributionFieldType(
  value: unknown,
  fieldType: StandardContributionFieldType,
): boolean {
  switch (fieldType) {
    case "unknown":
      return true;
    case "string":
    case "number":
    case "boolean":
    case "function":
      return typeof value === fieldType;
    case "object":
      return (
        Boolean(value) && typeof value === "object" && !Array.isArray(value)
      );
    case "string[]":
      return (
        Array.isArray(value) && value.every((item) => typeof item === "string")
      );
  }
}

function describeContributionFieldType(
  fieldType: StandardContributionFieldType,
): string {
  if (fieldType === "string[]") return "an array of strings";
  if (fieldType === "unknown") return "present";
  return `a ${fieldType}`;
}

/**
 * Check whether a string names a canonical standard extension surface.
 * @category Standard extension surfaces
 * @param value Surface name to test.
 * @returns True when the value is a canonical standard surface name.
 */
export function isStandardExtensionSurface(
  value: string,
): value is StandardExtensionSurfaceName {
  return Object.prototype.hasOwnProperty.call(standardExtensionSurfaces, value);
}

/**
 * Check whether a contract id belongs to a canonical standard extension surface.
 * @category Standard extension surfaces
 * @param value Contract id to test.
 * @returns True when the value is a canonical standard-surface contract id.
 */
export function isStandardExtensionContractId(
  value: string,
): value is StandardExtensionContractId {
  return Object.values(standardExtensionSurfaces).some(
    (definition) => definition.contract.id === value,
  );
}

/**
 * Resolve a canonical standard surface from its contract identifier.
 * @category Standard extension surfaces
 * @param contractId Canonical contract identifier to resolve.
 * @returns The matching standard surface name, or null when the id is not canonical.
 */
export function standardSurfaceForContractId(
  contractId: string,
): StandardExtensionSurfaceName | null {
  for (const [surface, definition] of Object.entries(
    standardExtensionSurfaces,
  )) {
    if (definition.contract.id === contractId) {
      return surface as StandardExtensionSurfaceName;
    }
  }
  return null;
}

/**
 * Validate a manifest/runtime declaration against the canonical standard
 * contract. Custom protocols are allowed, but canonical Plugmatica UI contract
 * identifiers are reserved for their matching standard surface families.
 */
/**
 * @category Standard extension surfaces
 * @param candidate Surface declaration to compare with the canonical catalog.
 * @returns Validation issues; an empty array means the declaration is valid.
 */
export function validateStandardSurfaceDefinition(
  candidate: Pick<
    PluginExtensionSurface,
    "surface" | "contract" | "points" | "operations"
  >,
): StandardSurfaceValidationIssue[] {
  if (candidate.surface === "custom") {
    if (isStandardExtensionContractId(candidate.contract.id)) {
      return [
        {
          field: "contract",
          message:
            `Contract id '${candidate.contract.id}' is reserved for the canonical ` +
            `Plugmatica standard surface '${standardSurfaceForContractId(candidate.contract.id)}'. ` +
            `Use a distinct contract id for a genuinely custom protocol.`,
        },
      ];
    }
    return [];
  }
  if (!isStandardExtensionSurface(candidate.surface)) {
    return [
      {
        field: "surface",
        message: `Unknown standard extension surface '${candidate.surface}'.`,
      },
    ];
  }

  const expected = standardExtensionSurfaces[candidate.surface];
  const issues: StandardSurfaceValidationIssue[] = [];

  if (
    candidate.contract.id !== expected.contract.id ||
    candidate.contract.version !== expected.contract.version
  ) {
    issues.push({
      field: "contract",
      message:
        `Standard surface '${candidate.surface}' must provide canonical contract ` +
        `'${expected.contract.id}@${expected.contract.version}', received ` +
        `'${candidate.contract.id}@${candidate.contract.version}'. Use surface ` +
        `'custom' for a genuinely custom protocol.`,
    });
  }

  const expectedPoints = expected.points.map(({ key, multiple }) => ({
    key,
    multiple,
  }));
  if (!samePoints(candidate.points, expectedPoints)) {
    issues.push({
      field: "points",
      message:
        `Standard surface '${candidate.surface}' must use canonical points [` +
        `${expectedPoints.map((item) => item.key).join(", ")}].`,
    });
  }

  if (!sameStrings(candidate.operations, expected.operations)) {
    issues.push({
      field: "operations",
      message:
        `Standard surface '${candidate.surface}' must use canonical operations [` +
        `${expected.operations.join(", ")}].`,
    });
  }

  return issues;
}

/**
 * Assert that a surface declaration matches its canonical standard-surface contract.
 * @category Standard extension surfaces
 * @param candidate Surface declaration to validate and assert.
 */
export function assertStandardSurfaceDefinition(
  candidate: Pick<
    PluginExtensionSurface,
    "surface" | "contract" | "points" | "operations"
  >,
): void {
  const issues = validateStandardSurfaceDefinition(candidate);
  if (issues.length === 0) return;
  throw new Error(issues.map((issue) => issue.message).join("\n"));
}

function samePoints(
  actual: readonly PluginExtensionSurfacePoint[],
  expected: readonly PluginExtensionSurfacePoint[],
): boolean {
  if (actual.length !== expected.length) return false;
  const actualMap = new Map(actual.map((point) => [point.key, point.multiple]));
  return expected.every((point) => actualMap.get(point.key) === point.multiple);
}

function sameStrings(
  actual: readonly string[],
  expected: readonly string[],
): boolean {
  if (actual.length !== expected.length) return false;
  const actualSet = new Set(actual);
  return expected.every((value) => actualSet.has(value));
}
