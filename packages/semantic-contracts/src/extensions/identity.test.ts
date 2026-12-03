import { test as vitestTest } from "vitest";
import {
  createCurrentExtensionContract,
  derivePublicExtensionIdentity,
  deriveUniquePublicExtensionIdentities,
  dynamicExtensionIdentity,
  ExtensionIdentityError,
  staticExtensionIdentity,
} from "./identity";

vitestTest("identity contract behavior", () => {
  function equal(actual: unknown, expected: unknown, label: string): void {
    if (actual !== expected) {
      throw new Error(
        `${label}: expected ${String(expected)}, received ${String(actual)}`,
      );
    }
  }

  function deepEqual(actual: unknown, expected: unknown, label: string): void {
    const left = JSON.stringify(actual);
    const right = JSON.stringify(expected);
    if (left !== right) {
      throw new Error(`${label}: expected ${right}, received ${left}`);
    }
  }

  function throwsCode(
    execute: () => unknown,
    code: ExtensionIdentityError["code"],
    label: string,
  ): void {
    try {
      execute();
    } catch (error) {
      if (error instanceof ExtensionIdentityError && error.code === code)
        return;
      throw error;
    }
    throw new Error(`${label}: expected ${code}`);
  }

  // Explicit override precedence.
  equal(
    derivePublicExtensionIdentity({
      scope: "customer.detail",
      explicit: staticExtensionIdentity("billing"),
      semantic: staticExtensionIdentity("ignored"),
    }).key,
    "customer.detail.billing",
    "explicit override",
  );

  // Field-name identity.
  equal(
    derivePublicExtensionIdentity({
      scope: "customer.detail.form",
      semantic: staticExtensionIdentity("email"),
    }).key,
    "customer.detail.form.email",
    "field name",
  );

  // Table-column identity.
  equal(
    derivePublicExtensionIdentity({
      scope: "customer.list.table",
      semantic: staticExtensionIdentity("status"),
    }).key,
    "customer.list.table.status",
    "table column",
  );

  // Tab/step identity.
  equal(
    derivePublicExtensionIdentity({
      scope: "customer.detail.tabs",
      semantic: staticExtensionIdentity("activity"),
    }).key,
    "customer.detail.tabs.activity",
    "tab item",
  );

  // Action semantic identity.
  equal(
    derivePublicExtensionIdentity({
      scope: "customer.detail.form",
      semantic: staticExtensionIdentity("save"),
    }).key,
    "customer.detail.form.save",
    "action key",
  );

  // Nested scopes and exact-scope reuse.
  equal(
    derivePublicExtensionIdentity({
      scope: ["customer.detail", "form"],
      allowEnclosingScope: true,
    }).key,
    "customer.detail.form",
    "nested scope",
  );

  // Duplicate declarations are rejected instead of suffixing/hash generation.
  throwsCode(
    () =>
      deriveUniquePublicExtensionIdentities([
        {
          scope: "customer.detail.form",
          semantic: staticExtensionIdentity("email"),
        },
        {
          scope: "customer.detail.form",
          semantic: staticExtensionIdentity("email"),
        },
      ]),
    "duplicate_identity",
    "duplicate identity",
  );

  // Ambiguous semantic containers fail.
  throwsCode(
    () => derivePublicExtensionIdentity({ scope: "customer.detail" }),
    "ambiguous_identity",
    "ambiguous container",
  );

  // Dynamic explicit identity is invalid even when semantic fallback exists.
  throwsCode(
    () =>
      derivePublicExtensionIdentity({
        scope: "customer.detail",
        explicit: dynamicExtensionIdentity("extensionName"),
        semantic: staticExtensionIdentity("card"),
      }),
    "dynamic_explicit_identity",
    "dynamic explicit",
  );

  // The ABI-only Current Extension Contract strips diagnostics and canonically
  // sorts current-source declarations. There is intentionally no baseline input.
  const currentA = createCurrentExtensionContract({
    surfaces: [
      {
        surface: "custom",
        key: "customer.detail.custom",
        contract: { id: "example.custom", version: "1.0.0" },
        points: [{ key: "content.after", multiple: true }],
        operations: ["refresh"],
        metadata: { file: "A.tsx", line: 99, label: "Translated label" },
      },
      {
        surface: "form",
        key: "customer.detail.form",
        contract: { id: "plugmatica.ui.form", version: "1.0.0" },
        points: [{ key: "fields", multiple: true }],
        operations: ["submit", "reset"],
        metadata: { sources: [{ file: "Old.tsx", line: 1 }] },
      },
    ],
    events: [],
    providers: [],
  });

  const currentB = createCurrentExtensionContract({
    surfaces: [
      {
        surface: "form",
        key: "customer.detail.form",
        contract: { id: "plugmatica.ui.form", version: "1.0.0" },
        points: [{ key: "fields", multiple: true }],
        operations: ["reset", "submit"],
        metadata: { sources: [{ file: "Moved.tsx", line: 700 }] },
      },
      {
        surface: "custom",
        key: "customer.detail.custom",
        contract: { id: "example.custom", version: "1.0.0" },
        points: [{ key: "content.after", multiple: true }],
        operations: ["refresh"],
        metadata: { file: "B.tsx", line: 1, label: "Different translation" },
      },
    ],
    events: [],
    providers: [],
  });

  deepEqual(
    currentA,
    currentB,
    "current contract ignores diagnostics/baselines",
  );
});
