import { describe, expect, it } from "vitest";
import { ActiveDay } from "../state/types";
import { summarizeWeek, WeekSummarySettings, WeekSummaryTrack } from "./week-summary";

const settings: WeekSummarySettings = {
  ranges: [{ start: "09:00", end: "18:00" }],
  activeDays: [ActiveDay.Monday, ActiveDay.Tuesday, ActiveDay.Wednesday, ActiveDay.Thursday, ActiveDay.Friday],
};

const track = (
  year: number,
  monthIndex: number,
  day: number,
  hour: number,
  minute: number,
  duration: number,
  description: string,
  archived = false
): WeekSummaryTrack => {
  return {
    startTime: new Date(year, monthIndex, day, hour, minute, 0),
    description,
    duration,
    archived,
  };
};

describe("summarizeWeek", () => {
  it("uses the Monday that contains the anchor", () => {
    const summary = summarizeWeek([], new Date(2026, 11, 17, 12, 0, 0), settings);

    expect(summary.weekStart).toBe("2026-12-14");
    expect(summary.weekEnd).toBe("2026-12-20");
  });

  it("sums minutes by description and leaves the rest of the active hours open", () => {
    const summary = summarizeWeek(
      [
        track(2026, 11, 15, 10, 0, 60, "Code"),
        track(2026, 11, 16, 11, 0, 30, "Code"),
        track(2026, 11, 16, 14, 0, 15, "Review"),
      ],
      new Date(2026, 11, 16, 9, 0, 0),
      settings
    );

    expect(summary.byDescription).toEqual([
      { description: "Code", minutes: 90 },
      { description: "Review", minutes: 15 },
    ]);
    expect(summary.trackedMinutes).toBe(105);
    expect(summary.activeMinutes).toBe(5 * 9 * 60);
    expect(summary.untrackedMinutes).toBe(summary.activeMinutes - 105);
  });

  it("does not treat time outside the ranges, weekends, or archived tracks as covering active hours", () => {
    const summary = summarizeWeek(
      [
        track(2026, 11, 14, 7, 0, 60, "Early"),
        track(2026, 11, 19, 10, 0, 60, "Saturday"),
        track(2026, 11, 14, 10, 0, 30, "Archived", true),
      ],
      "2026-12-14",
      settings
    );

    expect(summary.trackedMinutes).toBe(120);
    expect(summary.byDescription.map((row) => row.description)).toEqual(["Early", "Saturday"]);
    expect(summary.untrackedMinutes).toBe(summary.activeMinutes);
  });

  it("covers an overlapping minute once", () => {
    const summary = summarizeWeek(
      [track(2026, 11, 14, 9, 0, 60, "Code"), track(2026, 11, 14, 9, 30, 60, "Review")],
      new Date(2026, 11, 14, 8, 0, 0),
      {
        ranges: [
          { start: "09:00", end: "12:00" },
          { start: "11:00", end: "13:00" },
        ],
        activeDays: [ActiveDay.Monday],
      }
    );

    expect(summary.trackedMinutes).toBe(120);
    expect(summary.byDescription.map((row) => row.description)).toEqual(["Code", "Review"]);
    expect(summary.activeMinutes).toBe(4 * 60);
    expect(summary.untrackedMinutes).toBe(summary.activeMinutes - 90);
  });

  it("lets a track that started last week cover this week's active hours", () => {
    const summary = summarizeWeek([track(2026, 11, 13, 23, 0, 11 * 60, "Overnight")], "2026-12-14", {
      ranges: [{ start: "09:00", end: "12:00" }],
      activeDays: [ActiveDay.Monday],
    });

    expect(summary.trackedMinutes).toBe(0);
    expect(summary.byDescription).toEqual([]);
    expect(summary.activeMinutes).toBe(3 * 60);
    expect(summary.untrackedMinutes).toBe(summary.activeMinutes - 60);
  });

  it("ignores a range that ends before it starts", () => {
    const summary = summarizeWeek([], new Date(2026, 11, 14, 12, 0, 0), {
      ranges: [{ start: "18:00", end: "09:00" }],
      activeDays: [ActiveDay.Monday],
    });

    expect(summary.activeMinutes).toBe(0);
    expect(summary.untrackedMinutes).toBe(0);
  });
});
