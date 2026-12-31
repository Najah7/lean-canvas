import { describe, expect, it } from "vitest";
import { date2period } from "./datePeriod";

describe("date2period", () => {
  it.each([
    {
      name: "just after midnight",
      input: [new Date(2026, 11, 30, 0, 0), new Date(2026, 11, 30, 0, 1)],
      output: "today",
    },
    {
      name: "just before midnight",
      input: [new Date(2026, 11, 29, 23, 59), new Date(2026, 11, 30, 0, 1)],
      output: "yesterday",
    },
    { name: "six days ago", input: [new Date(2026, 11, 24), new Date(2026, 11, 30)], output: "weekday" },
    { name: "a week ago", input: [new Date(2026, 11, 23), new Date(2026, 11, 30)], output: "month" },
    { name: "yesterday across years", input: [new Date(2026, 11, 31), new Date(2027, 0, 1)], output: "yesterday" },
    { name: "a week ago across years", input: [new Date(2026, 11, 25), new Date(2027, 0, 1)], output: "pastMonth" },
    { name: "in the future", input: [new Date(2027, 0, 1), new Date(2026, 11, 31)], output: "today" },
  ])("$name", ({ input: [at, now], output }) => {
    // Act
    const period = date2period(at, now);

    // Assert
    expect(period).toBe(output);
  });
});
