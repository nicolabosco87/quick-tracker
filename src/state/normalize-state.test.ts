import { describe, expect, it } from "vitest";
import { ActiveDay, PopupPosition, PopupSize, Settings, State, TrackingMode } from "./types";
import { LEGACY_ID_MIGRATION, normalizePersistedState } from "./normalize-state";

const settings: Settings = {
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

const defaults: State = {
  version: "0.2.4",
  trackings: [],
  settings,
};

describe("normalizePersistedState", () => {
  it("revives start times even when the file is already the current version", () => {
    const result = normalizePersistedState(
      {
        version: LEGACY_ID_MIGRATION,
        trackings: [
          {
            id: "track-1",
            description: "Writing",
            startTime: "2026-12-15T09:30:00.000Z",
            duration: 30,
            archived: false,
          },
        ],
        settings: { frequency: 15 },
      },
      defaults,
      "0.2.4"
    );

    expect(result.appliedMigrations).toEqual([]);
    expect(result.state.version).toBe("0.2.4");
    expect(result.state.settings.frequency).toBe(15);
    expect(result.state.trackings[0]?.startTime).toBeInstanceOf(Date);
    expect(result.state.trackings[0]?.startTime.toISOString()).toBe("2026-12-15T09:30:00.000Z");
  });

  it("backfills missing ids only for a file older than the migration", () => {
    const older = normalizePersistedState(
      {
        version: "0.2.3",
        trackings: [
          {
            description: "Writing",
            startTime: "2026-12-15T09:30:00.000Z",
            duration: 30,
          },
        ],
      },
      defaults,
      "0.2.4"
    );
    const current = normalizePersistedState(
      {
        version: "0.2.4",
        trackings: [
          {
            description: "Writing",
            startTime: "2026-12-15T09:30:00.000Z",
            duration: 30,
          },
        ],
      },
      defaults,
      "0.2.4"
    );

    expect(older.appliedMigrations).toEqual([LEGACY_ID_MIGRATION]);
    expect(older.state.trackings.map((track) => track.id)).toEqual(["legacy-0"]);
    expect(older.state.trackings[0]?.archived).toBe(false);
    expect(current.appliedMigrations).toEqual([]);
    expect(current.state.trackings).toEqual([]);
  });

  it("keeps an existing id and turns a legacy pause flag into vacation", () => {
    const raw = {
      version: "0.1.0",
      settings: { temporaryDisabled: true, frequency: 60 },
      trackings: [
        {
          id: "track-1",
          description: "Review",
          startTime: "2026-12-16T10:00:00.000Z",
          duration: 60,
        },
      ],
    };

    const result = normalizePersistedState(raw, defaults, "0.2.5");

    expect(result.state.version).toBe("0.2.5");
    expect(result.state.settings.mode).toBe(TrackingMode.Vacation);
    expect(result.state.settings.frequency).toBe(60);
    expect(Object.hasOwn(result.state.settings, "temporaryDisabled")).toBe(false);
    expect(result.state.trackings[0]?.id).toBe("track-1");
    expect(raw.trackings[0]?.id).toBe("track-1");
  });

  it("falls back to defaults when the file is empty", () => {
    const result = normalizePersistedState(null, defaults, "0.2.4");

    expect(result.appliedMigrations).toEqual([LEGACY_ID_MIGRATION]);
    expect(result.state.trackings).toEqual([]);
    expect(result.state.settings).toEqual(settings);
    expect(result.state.version).toBe("0.2.4");
  });
});
