import { Settings, TrackingMode } from "../state/types";
import { resolveLanguage } from "./i18n/languages";
import { popupSizeFromSettings } from "./popup-size";

/** Settings read from disk, including the older pause flag. */
export type SavedSettings = Partial<Settings> & {
  temporaryDisabled?: boolean;
};

const isTrackingMode = (value: unknown): value is TrackingMode => {
  return value === TrackingMode.Active || value === TrackingMode.Vacation;
};

const withoutLegacyPause = <T extends SavedSettings>(settings: T | null | undefined): Omit<T, "temporaryDisabled"> => {
  return Object.fromEntries(
    Object.entries(settings ?? {}).filter(([key]) => key !== "temporaryDisabled")
  ) as Omit<T, "temporaryDisabled">;
};

/**
 * Uses an explicit mode when one is stored.
 * An older paused install becomes Vacation. Otherwise the current mode is kept,
 * and a missing file stays Active so the reminder is not silenced by accident.
 */
export const resolveTrackingMode = (
  saved: SavedSettings | null | undefined,
  fallback: TrackingMode = TrackingMode.Active
): TrackingMode => {
  if (isTrackingMode(saved?.mode)) {
    return saved.mode;
  }

  if (saved?.temporaryDisabled) {
    return TrackingMode.Vacation;
  }

  return isTrackingMode(fallback) ? fallback : TrackingMode.Active;
};

/**
 * Builds the settings object we keep in memory.
 * The legacy pause flag is not copied forward, so the next save only stores `mode`.
 */
export const mergeTrackingSettings = (defaults: Settings, saved: SavedSettings | null | undefined): Settings => {
  const persisted = withoutLegacyPause(saved);
  const base = withoutLegacyPause(defaults);

  const merged = {
    ...base,
    ...persisted,
    mode: resolveTrackingMode(saved, base.mode),
  };

  return {
    ...merged,
    language: resolveLanguage(merged.language),
    popupSize: popupSizeFromSettings({
      popupSize: saved?.popupSize,
      popupWidth: merged.popupWidth,
      popupHeight: merged.popupHeight,
    }),
  };
};
