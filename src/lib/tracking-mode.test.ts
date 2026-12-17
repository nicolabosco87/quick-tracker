import { describe, expect, it } from "vitest";
import { ActiveDay, AppLanguage, PopupPosition, PopupSize, Settings, TrackingMode } from "../state/types";
import { mergeTrackingSettings, resolveTrackingMode } from "./tracking-mode";

const baseSettings: Settings = {
  frequency: 30,
  maxSuggestions: 6,
  ranges: [{ start: "09:00", end: "18:00" }],
  popupPosition: PopupPosition.TopLeft,
  popupSize: PopupSize.Small,
  popupWidth: 300,
  popupHeight: 400,
  activeDays: [ActiveDay.Monday, ActiveDay.Tuesday, ActiveDay.Wednesday, ActiveDay.Thursday, ActiveDay.Friday],
  mode: TrackingMode.Active,
  language: "en",
};

describe("resolveTrackingMode", () => {
  it("stays active when nothing was saved", () => {
    expect(resolveTrackingMode(undefined)).toBe(TrackingMode.Active);
    expect(resolveTrackingMode(null)).toBe(TrackingMode.Active);
  });

  it("treats a paused install as vacation", () => {
    expect(resolveTrackingMode({ temporaryDisabled: true })).toBe(TrackingMode.Vacation);
  });

  it("keeps an explicit mode when a legacy pause flag is also present", () => {
    expect(resolveTrackingMode({ mode: TrackingMode.Active, temporaryDisabled: true })).toBe(TrackingMode.Active);
    expect(resolveTrackingMode({ mode: TrackingMode.Vacation, temporaryDisabled: false })).toBe(TrackingMode.Vacation);
  });
});

describe("mergeTrackingSettings", () => {
  it("drops the legacy pause flag and stores vacation", () => {
    const merged = mergeTrackingSettings(baseSettings, {
      temporaryDisabled: true,
      frequency: 15,
    });

    expect(merged.mode).toBe(TrackingMode.Vacation);
    expect(merged.frequency).toBe(15);
    expect(Object.hasOwn(merged, "temporaryDisabled")).toBe(false);
  });

  it("keeps the default schedule when the file has no settings", () => {
    expect(mergeTrackingSettings(baseSettings, undefined)).toEqual(baseSettings);
  });

  it("keeps a known language and falls back to English", () => {
    expect(mergeTrackingSettings(baseSettings, { language: "de" }).language).toBe("de");
    expect(mergeTrackingSettings(baseSettings, {}).language).toBe("en");
    expect(mergeTrackingSettings(baseSettings, { language: "pt" as AppLanguage }).language).toBe("en");
  });

  it("keeps vacation when a later patch does not mention mode", () => {
    const merged = mergeTrackingSettings({ ...baseSettings, mode: TrackingMode.Vacation }, { frequency: 15 });

    expect(merged.mode).toBe(TrackingMode.Vacation);
    expect(merged.frequency).toBe(15);
  });
});
