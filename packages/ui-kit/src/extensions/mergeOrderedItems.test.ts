import { describe, expect, it } from "vitest";

import { mergeOrderedItems } from "./mergeOrderedItems";

describe("mergeOrderedItems", () => {
  it("inserts an extension relative to an owner item", () => {
    expect(
      mergeOrderedItems(
        [
          { key: "name", order: 1000, value: "name" },
          { key: "status", order: 2000, value: "status" },
        ],
        [
          {
            key: "compliance",
            order: 9000,
            placement: { after: "status" },
            value: "compliance",
          },
        ],
      ).map((item) => item.key),
    ).toEqual(["name", "status", "compliance"]);
  });

  it("keeps an after contribution adjacent to its anchor despite a later owner item", () => {
    expect(
      mergeOrderedItems(
        [
          { key: "status", order: 1000, value: "status" },
          { key: "next-owner", order: 2000, value: "next-owner" },
        ],
        [
          {
            key: "compliance",
            order: 9000,
            placement: { after: "status" },
            value: "compliance",
          },
        ],
      ).map((item) => item.key),
    ).toEqual(["status", "compliance", "next-owner"]);
  });

  it("preserves order for multiple items placed after the same target", () => {
    expect(
      mergeOrderedItems(
        [{ key: "status", order: 1000, value: "status" }],
        [
          {
            key: "first",
            order: 2000,
            placement: { after: "status" },
            value: "first",
          },
          {
            key: "second",
            order: 3000,
            placement: { after: "status" },
            value: "second",
          },
        ],
      ).map((item) => item.key),
    ).toEqual(["status", "first", "second"]);
  });

  it("rejects duplicate identities", () => {
    expect(() =>
      mergeOrderedItems(
        [{ key: "name", order: 1000, value: "owner" }],
        [{ key: "name", order: 2000, value: "extension" }],
      ),
    ).toThrow(/conflicts with an owner item key/);
  });
});

describe("strict placement diagnostics", () => {
  it("rejects a missing placement anchor instead of falling back to order", () => {
    expect(() =>
      mergeOrderedItems(
        [{ key: "status", order: 1000, value: "status" }],
        [
          {
            key: "broken",
            order: 2000,
            placement: { after: "statsu" },
            value: "broken",
          },
        ],
      ),
    ).toThrow(/missing placement anchor 'statsu'/);
  });

  it("supports deterministic contribution-to-contribution placement", () => {
    expect(
      mergeOrderedItems(
        [{ key: "status", order: 1000, value: "status" }],
        [
          {
            key: "audit",
            order: 5000,
            placement: { after: "status" },
            value: "audit",
          },
          {
            key: "risk",
            order: 100,
            placement: { after: "audit" },
            value: "risk",
          },
        ],
      ).map((item) => item.key),
    ).toEqual(["status", "audit", "risk"]);
  });

  it("detects placement cycles", () => {
    expect(() =>
      mergeOrderedItems(
        [],
        [
          { key: "a", order: 1000, placement: { after: "b" }, value: "a" },
          { key: "b", order: 2000, placement: { after: "a" }, value: "b" },
        ],
      ),
    ).toThrow(/placement contains a cycle/i);
  });
});
