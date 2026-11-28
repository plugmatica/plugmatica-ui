import { describe, expect, it } from "vitest";
import {
  canAccessNamespace,
  resolveTranslationReference,
  validateLocalTranslationKey,
} from "../reference";

describe("translation references", () => {
  it("scopes local keys to the current plugin", () => {
    expect(
      resolveTranslationReference("dashboard.title", "plugmatica.home"),
    ).toEqual({
      namespace: "plugmatica.home",
      key: "dashboard.title",
      explicit: false,
      shared: false,
    });
  });

  it("parses the ergonomic shared reference syntax", () => {
    expect(
      resolveTranslationReference("$common.actions.save", "plugmatica.home"),
    ).toEqual({
      namespace: "common",
      key: "actions.save",
      explicit: true,
      shared: true,
    });
    expect(
      resolveTranslationReference("$terms.plugin", "plugmatica.home"),
    ).toEqual({
      namespace: "terms",
      key: "plugin",
      explicit: true,
      shared: true,
    });
  });

  it("keeps declared cross-plugin catalog references explicit", () => {
    expect(resolveTranslationReference("vendor.orders:title", "a")).toEqual({
      namespace: "vendor.orders",
      key: "title",
      explicit: true,
      shared: false,
    });
  });

  it("rejects legacy and confusing shared references", () => {
    expect(() =>
      resolveTranslationReference("core:actions.save", "plugmatica.home"),
    ).toThrow("$common.actions.save");
    expect(() => validateLocalTranslationKey("common.actions.save")).toThrow(
      "reserved prefix 'common'",
    );
    expect(() =>
      resolveTranslationReference("$unknown.value", "plugmatica.home"),
    ).toThrow("$common");
  });

  it("always permits public shared catalogs but gates host and cross-plugin namespaces", () => {
    expect(canAccessNamespace("a", "common", [])).toBe(true);
    expect(canAccessNamespace("a", "terms", [])).toBe(true);
    expect(canAccessNamespace("a", "runtime-shell", [])).toBe(false);
    expect(canAccessNamespace("a", "b", [])).toBe(false);
    expect(canAccessNamespace("a", "b", ["b"])).toBe(true);
  });
});
