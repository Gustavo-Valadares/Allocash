import { describe, expect, it } from "vitest";
import { parseMoney } from "@/lib/format";

describe("parseMoney", () => {
  it.each([
    ["", 0],
    ["abc", 0],
    ["1234", 1234],
    ["1234,56", 1234.56],
    ["1.234,56", 1234.56],
    ["1.234.567,89", 1234567.89],
    ["1.234", 1234],
    ["1234.5", 1234.5],
    ["0,5", 0.5],
    ["R$ 2.500,00", 2500],
  ])("%s → %d", (input, expected) => {
    expect(parseMoney(input)).toBe(expected);
  });
});
