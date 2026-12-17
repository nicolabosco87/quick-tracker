import { ActiveDay, Range } from "../state/types";

const MINUTES_PER_DAY = 24 * 60;
const MAX_TRACK_MINUTES = MINUTES_PER_DAY;

/** Settings that define when a missing log counts as open time. */
export type WeekSummarySettings = {
  ranges: readonly Range[];
  activeDays: readonly ActiveDay[];
};

/** A track the summary can read. Dates may still be ISO strings. */
export type WeekSummaryTrack = {
  startTime: Date | string;
  description: string;
  duration: number;
  archived?: boolean;
};

export type DescriptionTotal = {
  description: string;
  minutes: number;
};

export type WeekSummary = {
  /** Monday of the reviewed week, `YYYY-MM-DD` in local time. */
  weekStart: string;
  /** Sunday of the reviewed week, `YYYY-MM-DD` in local time. */
  weekEnd: string;
  byDescription: DescriptionTotal[];
  trackedMinutes: number;
  /** Minutes inside the active ranges, on active days, that no track covers. */
  untrackedMinutes: number;
  /** Minutes inside the active ranges on the active days of this week. */
  activeMinutes: number;
};

const pad = (value: number): string => String(value).padStart(2, "0");

const formatLocalDate = (date: Date): string => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toValidDate = (value: Date | string): Date | null => {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }

  const localDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = localDay
    ? new Date(Number(localDay[1]), Number(localDay[2]) - 1, Number(localDay[3]))
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

/** Monday 00:00 local time for the week that contains `anchor`. */
export const startOfWeek = (anchor: Date): Date => {
  const start = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const distanceFromMonday = start.getDay() === 0 ? 6 : start.getDay() - 1;
  start.setDate(start.getDate() - distanceFromMonday);
  return start;
};

const addDays = (date: Date, days: number): Date => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
};

const parseClock = (value: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) {
    return null;
  }

  return hours * 60 + minutes;
};

const buildRangeMask = (ranges: readonly Range[]): boolean[] => {
  const mask = new Array<boolean>(MINUTES_PER_DAY).fill(false);

  ranges.forEach((range) => {
    const start = parseClock(range.start);
    const end = parseClock(range.end);
    if (start === null || end === null || end <= start) {
      return;
    }

    for (let minute = start; minute < end; minute += 1) {
      mask[minute] = true;
    }
  });

  return mask;
};

type PreparedTrack = {
  start: Date;
  minutes: number;
  description: string;
};

const prepareTracks = (tracks: readonly WeekSummaryTrack[]): PreparedTrack[] => {
  return tracks.flatMap((track) => {
    if (track.archived || typeof track.description !== "string") {
      return [];
    }

    const start = toValidDate(track.startTime);
    if (!start || !Number.isFinite(track.duration) || track.duration <= 0) {
      return [];
    }

    return [
      {
        start,
        minutes: Math.min(Math.round(track.duration), MAX_TRACK_MINUTES),
        description: track.description,
      },
    ];
  });
};

const totalsForWeek = (
  tracks: readonly PreparedTrack[],
  weekStart: Date,
  weekEndExclusive: Date
): DescriptionTotal[] => {
  const totals = new Map<string, number>();

  tracks.forEach((track) => {
    if (track.start.getTime() < weekStart.getTime() || track.start.getTime() >= weekEndExclusive.getTime()) {
      return;
    }

    totals.set(track.description, (totals.get(track.description) ?? 0) + track.minutes);
  });

  return [...totals.entries()]
    .map(([description, minutes]) => ({ description, minutes }))
    .sort((left, right) => right.minutes - left.minutes || left.description.localeCompare(right.description));
};

/** Clock minutes a track occupies, so overlapping logs cover a minute only once. */
const coveredKeys = (tracks: readonly PreparedTrack[]): Set<string> => {
  const covered = new Set<string>();

  tracks.forEach((track) => {
    const cursor = new Date(track.start.getTime());
    cursor.setSeconds(0, 0);

    for (let step = 0; step < track.minutes; step += 1) {
      const minute = cursor.getHours() * 60 + cursor.getMinutes();
      covered.add(`${formatLocalDate(cursor)}:${minute}`);
      cursor.setMinutes(cursor.getMinutes() + 1);
    }
  });

  return covered;
};

const isActiveDay = (date: Date, activeDays: readonly ActiveDay[]): boolean => {
  const token = String(date.getDay());
  return activeDays.some((day) => day === token);
};

const openMinutes = (
  weekStart: Date,
  activeDays: readonly ActiveDay[],
  mask: readonly boolean[],
  covered: ReadonlySet<string>
): { activeMinutes: number; untrackedMinutes: number } => {
  const minutesInRanges = mask.filter(Boolean).length;
  let activeDayCount = 0;
  let coveredInRange = 0;

  for (let offset = 0; offset < 7; offset += 1) {
    const day = addDays(weekStart, offset);
    if (!isActiveDay(day, activeDays)) {
      continue;
    }

    activeDayCount += 1;
    const dateKey = formatLocalDate(day);
    for (let minute = 0; minute < MINUTES_PER_DAY; minute += 1) {
      if (mask[minute] && covered.has(`${dateKey}:${minute}`)) {
        coveredInRange += 1;
      }
    }
  }

  const activeMinutes = activeDayCount * minutesInRanges;
  return {
    activeMinutes,
    untrackedMinutes: activeMinutes - coveredInRange,
  };
};

/**
 * Sums the week that contains `anchor` (Monday through Sunday, local time).
 * Description totals use tracks that start in the week. Archived tracks are skipped.
 * Open time is the active ranges on active days that no track covers, including a
 * track that started before the week and runs into it. Overlapping tracks do not
 * shrink that gap twice. A range that ends at or before it starts contributes nothing.
 */
export const summarizeWeek = (
  tracks: readonly WeekSummaryTrack[],
  anchor: Date | string,
  settings: WeekSummarySettings
): WeekSummary => {
  const anchorDate = toValidDate(anchor) ?? new Date();
  const weekStart = startOfWeek(anchorDate);
  const weekEndExclusive = addDays(weekStart, 7);
  const prepared = prepareTracks(tracks);
  const byDescription = totalsForWeek(prepared, weekStart, weekEndExclusive);
  const open = openMinutes(weekStart, settings.activeDays, buildRangeMask(settings.ranges), coveredKeys(prepared));

  return {
    weekStart: formatLocalDate(weekStart),
    weekEnd: formatLocalDate(addDays(weekStart, 6)),
    byDescription,
    trackedMinutes: byDescription.reduce((sum, row) => sum + row.minutes, 0),
    untrackedMinutes: open.untrackedMinutes,
    activeMinutes: open.activeMinutes,
  };
};
