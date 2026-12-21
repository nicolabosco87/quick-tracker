import { BaseDirectory, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { proxy, subscribe } from "valtio";
import { version } from "../../package.json";
import {
  DEFAULT_FREQUENCY,
  DEFAULT_MAX_SUGGESTIONS,
  DEFAULT_POPUP_HEIGHT,
  DEFAULT_POPUP_POSITION,
  DEFAULT_POPUP_SIZE,
  DEFAULT_POPUP_WIDTH,
} from "../consts";
import { DEFAULT_LANGUAGE } from "../lib/i18n/languages";
import { ActiveDay, State, TrackingMode } from "./types";
import { normalizePersistedState } from "./normalize-state";

export const STATE_STORAGE_KEY = "tracker";

/** Single file the webview may read and write. The capability scope is this directory only. */
export const STATE_RELATIVE_PATH = ".quicktracker/qts.json";

export const initialState: State = {
  version,
  trackings: [],
  settings: {
    frequency: DEFAULT_FREQUENCY,
    maxSuggestions: DEFAULT_MAX_SUGGESTIONS,
    ranges: [
      {
        start: "09:00",
        end: "18:00",
      },
    ],
    popupPosition: DEFAULT_POPUP_POSITION,
    popupSize: DEFAULT_POPUP_SIZE,
    popupWidth: DEFAULT_POPUP_WIDTH,
    popupHeight: DEFAULT_POPUP_HEIGHT,
    activeDays: [ActiveDay.Monday, ActiveDay.Tuesday, ActiveDay.Wednesday, ActiveDay.Thursday, ActiveDay.Friday],
    mode: TrackingMode.Active,
    language: DEFAULT_LANGUAGE,
  },
};

let loadedFromDisk = false;
export const state = proxy<State>(initialState);

subscribe(state, async () => {
  if (loadedFromDisk) {
    await writeTextFile(STATE_RELATIVE_PATH, JSON.stringify(state), { baseDir: BaseDirectory.Home });
  }
});

declare module "valtio" {
  function useSnapshot<T extends object>(p: T): T;
}

export const loadFromDisk = async () => {
  try {
    const rawData = await readTextFile(STATE_RELATIVE_PATH, { baseDir: BaseDirectory.Home });
    const data: unknown = JSON.parse(rawData);
    const normalized = normalizePersistedState(data, initialState, version);

    state.settings = normalized.state.settings;
    state.trackings = normalized.state.trackings;
    state.version = normalized.state.version;
    loadedFromDisk = true;
  } catch (error) {
    console.error("Error while loading disk data", error);
    loadedFromDisk = true;
  }
};
