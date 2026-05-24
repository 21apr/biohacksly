import { describe, it, expect } from "vitest";
import { flattenOldCategories } from "./flattenOldCategories";

describe("flattenOldCategories", () => {
  it("flattens nested categories into flat array", () => {
    const input = {
      sleep: {
        duration: "7h",
        rating: { value: 8, note: "good sleep" },
      },
      nutrition: {
        water: true,
      },
    };

    const result = flattenOldCategories(input);

    expect(result).toEqual([
      { slug: "sleep.duration", value: "7h", note: "" },
      { slug: "sleep.rating", value: 8, note: "good sleep" },
      { slug: "nutrition.water", value: true, note: "" },
    ]);
  });

  it("handles empty object", () => {
    expect(flattenOldCategories({})).toEqual([]);
  });

  it("handles primitive values", () => {
    const input = { steps: 5000, active: true };

    const result = flattenOldCategories(input);

    expect(result).toEqual([
      { slug: "steps", value: 5000, note: "" },
      { slug: "active", value: true, note: "" },
    ]);
  });

  it("handles deeply nested structures", () => {
    const input = {
      efficiency: {
        personal_projects: {
          BioHacksly: {
            dev_role: { value: 7, note: "fixed auth bug" },
          },
        },
      },
    };

    const result = flattenOldCategories(input);

    expect(result).toEqual([
      {
        slug: "efficiency.personal_projects.BioHacksly.dev_role",
        value: 7,
        note: "fixed auth bug",
      },
    ]);
  });

  it("returns empty note for value-only entries", () => {
    const input = { summary: { satisfaction: 9 } };

    const result = flattenOldCategories(input);

    expect(result).toEqual([
      { slug: "summary.satisfaction", value: 9, note: "" },
    ]);
  });
});
