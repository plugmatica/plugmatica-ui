import { describe, expect, it, vi } from "vitest";
import { RuntimeI18nRegistry } from "../registry";
import type { MessageDictionary } from "../types";

const embeddedCatalogs = {
  "en-GB": {
    common: {
      "actions.save": "Save",
      "table.noResults": "No results",
    },
    terms: {
      plugin: "{count, plural, one {Plugin} other {Plugins}}",
      customer: "{count, plural, one {Customer} other {Customers}}",
    },
    "runtime-shell": {
      "bootstrap.loading": "Loading Plugmatica…",
    },
  },
};

describe("RuntimeI18nRegistry", () => {
  it("serves embedded shell and shared messages before runtime bootstrap", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
    });
    const api = registry.createScopedApi("runtime-shell");
    expect(api.isReady()).toBe(true);
    await expect(api.ensureReady()).resolves.toBeUndefined();
    expect(api.t("bootstrap.loading")).toBe("Loading Plugmatica…");
    expect(api.t("$common.actions.save")).toBe("Save");
    expect(api.t("$terms.plugin")).toBe("Plugin");
    expect(api.t("$terms.plugin", { count: 2 })).toBe("Plugins");
  });

  it("uses CLDR plural categories for multi-form languages", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "pl-PL",
      defaultLocale: "pl-PL",
      supportedLocales: ["pl-PL"],
      embeddedCatalogs: {
        "pl-PL": {
          common: {},
          terms: {
            plugin:
              "{count, plural, one {plugin} few {pluginy} many {pluginów} other {pluginu}}",
          },
          "runtime-shell": {},
        },
      },
    });
    const api = registry.createScopedApi("runtime-shell");
    expect(api.t("$terms.plugin", { count: 1 })).toBe("plugin");
    expect(api.t("$terms.plugin", { count: 2 })).toBe("pluginy");
    expect(api.t("$terms.plugin", { count: 10 })).toBe("pluginów");
    expect(api.t("$terms.plugin", { count: 22 })).toBe("pluginy");
  });

  it("hydrates the same registry after bootstrap", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
    });
    const loader = vi.fn(
      async ({
        locale,
        namespaces,
      }: {
        locale: string;
        namespaces: string[];
      }) => ({
        locale,
        fallbackChain: [locale],
        revision: "context:42",
        namespaces: Object.fromEntries(
          namespaces.map((namespace) => {
            const messages: MessageDictionary =
              namespace === "common"
                ? { "actions.save": "Save from runtime" }
                : namespace === "plugmatica.home"
                  ? { "dashboard.title": "Home" }
                  : {};
            return [namespace, { messages, revision: null }];
          }),
        ),
      }),
    );
    await registry.applyRuntimeConfig({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      eagerNamespaces: ["common", "terms", "runtime-shell"],
      runtimeRevision: "context:42",
      loader,
    });
    const home = registry.createScopedApi("plugmatica.home");
    await home.ensureReady();
    expect(home.t("dashboard.title")).toBe("Home");
    expect(home.t("$common.actions.save")).toBe("Save from runtime");
  });

  it("keeps embedded shell messages available when runtime bundle loading fails", async () => {
    const diagnostics: string[] = [];
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
      diagnosticSink: (diagnostic) => diagnostics.push(diagnostic.code),
    });
    await expect(
      registry.applyRuntimeConfig({
        locale: "en-GB",
        defaultLocale: "en-GB",
        supportedLocales: ["en-GB"],
        eagerNamespaces: ["common", "terms", "runtime-shell"],
        loader: async () => {
          throw new Error("Backend unavailable");
        },
      }),
    ).resolves.toBeUndefined();
    const shell = registry.createScopedApi("runtime-shell");
    expect(shell.t("bootstrap.loading")).toBe("Loading Plugmatica…");
    expect(diagnostics).toContain("i18n_bundle_load_failed");
  });

  it("uses embedded English as emergency fallback after a locale switch", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
    });
    await registry.applyRuntimeConfig({
      locale: "pl-PL",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB", "pl-PL"],
      eagerNamespaces: [],
      loader: async ({ locale }) => ({
        locale,
        fallbackChain: [locale, "en-GB"],
        revision: "1",
        namespaces: {},
      }),
    });
    expect(registry.locale).toBe("pl-PL");
    expect(
      registry.createScopedApi("runtime-shell").t("bootstrap.loading"),
    ).toBe("Loading Plugmatica…");
  });

  it("rejects undeclared cross-plugin and runtime-shell access", () => {
    const diagnostics: string[] = [];
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
      diagnosticSink: (diagnostic) => diagnostics.push(diagnostic.code),
    });
    const api = registry.createScopedApi("plugmatica.home");
    expect(api.t("vendor.orders:title")).toBe("vendor.orders:title");
    expect(api.t("runtime-shell:bootstrap.loading")).toBe(
      "runtime-shell:bootstrap.loading",
    );
    expect(diagnostics).toContain("i18n_namespace_forbidden");
  });

  it("notifies scoped consumers only for namespaces they depend on", async () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
    });
    await registry.applyRuntimeConfig({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      eagerNamespaces: ["common", "terms", "runtime-shell"],
      loader: async ({ locale, namespaces }) => ({
        locale,
        fallbackChain: [locale],
        revision: namespaces.join(","),
        namespaces: Object.fromEntries(
          namespaces.map((namespace) => [
            namespace,
            { messages: { value: namespace }, revision: null },
          ]),
        ),
      }),
    });
    const customer = registry.createScopedApi("plugmatica.customer");
    let notifications = 0;
    const unsubscribe = customer.subscribe(() => {
      notifications += 1;
    });
    await customer.ensureReady();
    expect(notifications).toBe(1);
    notifications = 0;
    await registry.ensureNamespaces(["plugmatica.documents"]);
    expect(notifications).toBe(0);
    unsubscribe();
  });

  it("provides one locale-aware formatting surface", () => {
    const registry = new RuntimeI18nRegistry({
      locale: "en-GB",
      defaultLocale: "en-GB",
      supportedLocales: ["en-GB"],
      embeddedCatalogs,
    });
    const { format } = registry.createScopedApi("runtime-shell");
    expect(format.number(1234.5)).toMatch(/1,234\.5/);
    // Intl uses zero fraction digits for percentages by default. Callers that
    // need a decimal must request one explicitly, not change global defaults.
    expect(format.percent(0.968)).toBe("97%");
    expect(format.percent(0.968, { maximumFractionDigits: 1 })).toBe("96.8%");
    expect(format.bytes(1024 * 1024)).toBe("1 MB");
    expect(format.list(["A", "B"])).toContain("A");
  });
});
