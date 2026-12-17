import { afterEach, describe, expect, it, vi } from "vitest";
import { ActiveDay, PopupPosition, PopupSize, Settings, TrackingMode } from "../state/types";
import { calculateReminderMinutes, isReminderTime } from "./utils";

describe("Check schedules", () => {
  it("Should create a schedule", () => {
    const settings: Settings = {
      frequency: 15,
      maxSuggestions: 6,
      ranges: [
        {
          start: "10:00",
          end: "13:00",
        },
      ],
      activeDays: [],
      popupPosition: PopupPosition.TopLeft,
      popupSize: PopupSize.Small,
      popupWidth: 300,
      popupHeight: 400,
      mode: TrackingMode.Active,
      language: "en",
    };

    const minutes = calculateReminderMinutes(settings);

    expect(minutes.includes("10:00")).toBeFalsy();
    expect(minutes.includes("10:15")).toBeTruthy();
    expect(minutes.includes("10:30")).toBeTruthy();
    expect(minutes.includes("10:45")).toBeTruthy();
    expect(minutes.includes("13:00")).toBeTruthy();
    expect(minutes.includes("13:15")).toBeFalsy();
    expect(minutes.length).toBe(12);
  });

  it("Should create a composed schedule", () => {
    const settings: Settings = {
      frequency: 30,
      maxSuggestions: 6,
      ranges: [
        {
          start: "09:00",
          end: "13:00",
        },
        {
          start: "14:00",
          end: "18:00",
        },
      ],
      activeDays: [],
      popupPosition: PopupPosition.TopLeft,
      popupSize: PopupSize.Small,
      popupWidth: 300,
      popupHeight: 400,
      mode: TrackingMode.Active,
      language: "en",
    };

    const minutes = calculateReminderMinutes(settings);

    expect(minutes.includes("08:00")).toBeFalsy();
    expect(minutes.includes("09:00")).toBeFalsy();
    expect(minutes.includes("09:30")).toBeTruthy();
    expect(minutes.includes("13:00")).toBeTruthy();
    expect(minutes.includes("13:30")).toBeFalsy();
    expect(minutes.includes("14:00")).toBeFalsy();
    expect(minutes.includes("14:30")).toBeTruthy();
    expect(minutes.includes("18:00")).toBeTruthy();
    expect(minutes.includes("18:30")).toBeFalsy();
    expect(minutes.length).toBe(16);
  });
});

const reminderSettings = (overrides: Partial<Settings> = {}): Settings => {
  return {
    frequency: 30,
    maxSuggestions: 6,
    ranges: [{ start: "09:00", end: "18:00" }],
    activeDays: [ActiveDay.Thursday],
    popupPosition: PopupPosition.TopLeft,
    popupSize: PopupSize.Small,
    popupWidth: 300,
    popupHeight: 400,
    mode: TrackingMode.Active,
    language: "en",
    ...overrides,
  };
};

describe("isReminderTime", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("asks on an active day inside the schedule", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 10, 30, 0));

    expect(isReminderTime(reminderSettings())).toBe(true);
  });

  it("stays quiet outside the active hours", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 8, 30, 0));

    expect(isReminderTime(reminderSettings())).toBe(false);
  });

  it("stays quiet on a day that is not active", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 19, 10, 30, 0));

    expect(isReminderTime(reminderSettings())).toBe(false);
  });

  it("does not ask while vacation mode is on", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 10, 30, 0));

    expect(isReminderTime(reminderSettings({ mode: TrackingMode.Vacation }))).toBe(false);
  });

  it("does not ask when an older pause flag is still the only signal", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 17, 10, 30, 0));

    const legacy = {
      ...reminderSettings(),
      mode: undefined,
      temporaryDisabled: true,
    };

    expect(isReminderTime(legacy as unknown as Settings)).toBe(false);
  });
});
