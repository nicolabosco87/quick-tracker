import { v4 as uuidv4 } from "uuid";
import { isAppLanguage } from "../lib/i18n/languages";
import { mergeTrackingSettings } from "../lib/tracking-mode";
import { state } from "./state";
import { AppLanguage, Frequency, Settings, TrackingMode, type Track } from "./types";

export const addTrack = (track: string, duration: Frequency, startTime = new Date()) => {
  state.trackings.push({
    id: uuidv4(),
    description: track,
    startTime,
    archived: false,
    duration,
  });
};

export const archiveTrack = (id: string) => {
  state.trackings = state.trackings.map((t) => {
    if (t.id === id) {
      t.archived = true;
    }

    return t;
  });
};

export const deleteTrack = (id: string) => {
  state.trackings = state.trackings.filter((t) => t.id !== id);
};

export const editTrack = (track: Track) => {
  state.trackings = state.trackings.map((t) => (t.id === track.id ? track : t));
};

export const updateSettings = (settings: Settings) => {
  state.settings = settings;
};

/** Stores the interface language immediately, without waiting for the rest of the settings form. */
export const setAppLanguage = (language: AppLanguage) => {
  if (!isAppLanguage(language) || state.settings.language === language) {
    return;
  }

  state.settings = {
    ...state.settings,
    language,
  };
};

/** Stores Active or Vacation without waiting for the rest of the settings form. */
export const setTrackingMode = (mode: TrackingMode) => {
  if (mode !== TrackingMode.Active && mode !== TrackingMode.Vacation) {
    return;
  }

  state.settings = mergeTrackingSettings(state.settings, {
    ...state.settings,
    mode,
  });
};
