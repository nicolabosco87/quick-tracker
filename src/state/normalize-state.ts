import { mergeTrackingSettings, SavedSettings } from "../lib/tracking-mode";
import { Frequency, State, Track } from "./types";

/**
 * One step in the load pipeline.
 * `version` is the first app release that expects the step's output.
 * A file runs the step when it has no version or an older one.
 */
export type StateMigration = {
  version: string;
  apply: (draft: PersistedDraft) => PersistedDraft;
};

export type PersistedDraft = {
  settings: Record<string, unknown>;
  trackings: Record<string, unknown>[];
};

export type NormalizeResult = {
  state: State;
  appliedMigrations: readonly string[];
};

/** Files older than this release may lack ids. Later saves already have them. */
export const LEGACY_ID_MIGRATION = "0.2.4";

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const compareVersions = (left: string, right: string): number => {
  const leftParts = left.split(".").map((part) => Number.parseInt(part, 10));
  const rightParts = right.split(".").map((part) => Number.parseInt(part, 10));
  const length = Math.max(leftParts.length, rightParts.length);

  for (let index = 0; index < length; index += 1) {
    const leftValue = Number.isFinite(leftParts[index]) ? leftParts[index] : 0;
    const rightValue = Number.isFinite(rightParts[index]) ? rightParts[index] : 0;
    if (leftValue !== rightValue) {
      return leftValue < rightValue ? -1 : 1;
    }
  }

  return 0;
};

const copyTrackings = (value: unknown): Record<string, unknown>[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isRecord).map((track) => ({ ...track }));
};

/**
 * Older files sometimes omitted `id`. Give those rows a stable id so they survive the load.
 * Files that already claim {@link LEGACY_ID_MIGRATION} or newer are left alone.
 */
const backfillLegacyIds = (draft: PersistedDraft): PersistedDraft => {
  return {
    settings: draft.settings,
    trackings: draft.trackings.map((track, index) => {
      if (typeof track.id === "string" && track.id.trim().length > 0) {
        return track;
      }

      return {
        ...track,
        id: `legacy-${index}`,
      };
    }),
  };
};

export const STATE_MIGRATIONS: readonly StateMigration[] = [
  {
    version: LEGACY_ID_MIGRATION,
    apply: backfillLegacyIds,
  },
];

const isFrequency = (value: unknown): value is Frequency => {
  return value === 1 || value === 15 || value === 30 || value === 60;
};

const toStartTime = (value: unknown): Date | null => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getTime());
  }

  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
};

const toTrack = (track: Record<string, unknown>): Track | null => {
  const startTime = toStartTime(track.startTime);
  if (!startTime || typeof track.id !== "string" || typeof track.description !== "string") {
    return null;
  }

  if (!isFrequency(track.duration)) {
    return null;
  }

  return {
    id: track.id,
    description: track.description,
    startTime,
    duration: track.duration,
    archived: track.archived === true,
  };
};

const applyMigrations = (
  draft: PersistedDraft,
  savedVersion: string | null
): { draft: PersistedDraft; appliedMigrations: string[] } => {
  return STATE_MIGRATIONS.reduce<{ draft: PersistedDraft; appliedMigrations: string[] }>(
    (current, migration) => {
      if (savedVersion !== null && compareVersions(savedVersion, migration.version) >= 0) {
        return current;
      }

      return {
        draft: migration.apply(current.draft),
        appliedMigrations: [...current.appliedMigrations, migration.version],
      };
    },
    { draft, appliedMigrations: [] }
  );
};

/**
 * Turns a parsed `qts.json` into the state kept in memory.
 * Versioned steps run only when the stored version is older than the step.
 * Dates are revived on every read, because JSON has no Date type, including when no step runs.
 * The returned `version` is the running app version, which the next save will store.
 */
export const normalizePersistedState = (raw: unknown, defaults: State, appVersion: string): NormalizeResult => {
  const saved = isRecord(raw) ? raw : {};
  const savedVersion = typeof saved.version === "string" ? saved.version : null;
  const initialDraft: PersistedDraft = {
    settings: isRecord(saved.settings) ? { ...saved.settings } : {},
    trackings: copyTrackings(saved.trackings),
  };
  const migrated = applyMigrations(initialDraft, savedVersion);

  return {
    appliedMigrations: migrated.appliedMigrations,
    state: {
      version: appVersion,
      settings: mergeTrackingSettings(defaults.settings, migrated.draft.settings as SavedSettings),
      trackings: migrated.draft.trackings.flatMap((track) => {
        const normalized = toTrack(track);
        return normalized ? [normalized] : [];
      }),
    },
  };
};
