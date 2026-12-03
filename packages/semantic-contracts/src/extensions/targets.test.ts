import { expect, test } from "vitest";
import {
  isCapabilityResolvedExtensionTargetToken,
  isDirectExtensionTargetToken,
  isExtensionTargetToken,
} from "./targets";

test("targets contract behavior", () => {
  const base = {
    __pmTarget: "ui" as const,
    surface: "tabs" as const,
    key: "customer.detail.related",
    point: "items",
    contract: { id: "plugmatica.ui.tabs", version: "^1.0.0" },
  };
  const direct = {
    ...base,
    plugin: "plugmatica.customer",
    pluginVersion: "1.0.0",
  };
  const capability = {
    ...base,
    resolution: "capability" as const,
    required: true,
  };
  expect(isExtensionTargetToken(direct)).toBe(true);
  expect(isExtensionTargetToken(capability)).toBe(true);
  expect(isDirectExtensionTargetToken(direct)).toBe(true);
  expect(isCapabilityResolvedExtensionTargetToken(capability)).toBe(true);
  expect(isExtensionTargetToken({ ...direct, resolution: "unexpected" })).toBe(
    false,
  );
  expect(
    isExtensionTargetToken({
      ...capability,
      plugin: "plugmatica.customer",
      pluginVersion: "1.0.0",
    }),
  ).toBe(false);
  expect(isExtensionTargetToken({ ...direct, required: true })).toBe(false);
});
