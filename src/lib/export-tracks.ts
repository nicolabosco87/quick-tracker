import dayjs from "dayjs";

export const EXPORT_FORMATS = ["csv", "json"] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number];

/** A stored track, including dates that were revived from JSON as strings. */
export interface ExportableTrack {
  id: string;
  startTime: Date | string;
  description: string;
  duration: number;
  archived: boolean;
}

/** One track written to both CSV and JSON so the two files carry the same fields. */
export interface ExportedTrackRow {
  id: string;
  date: string;
  time: string;
  startTime: string;
  description: string;
  durationMinutes: number;
  archived: boolean;
}

const CSV_HEADERS: (keyof ExportedTrackRow)[] = [
  "id",
  "date",
  "time",
  "startTime",
  "description",
  "durationMinutes",
  "archived",
];

/** Spreadsheet apps run cells that start with these characters as formulas. */
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/** Why a date range cannot be exported. The interface turns these codes into sentences. */
export type ExportRangeError = "missing" | "order";

/**
 * Validates an inclusive local date range. `from` and `to` are `YYYY-MM-DD`.
 * Returns an error code, or null when the range can be exported.
 */
export const exportRangeError = (from: string | null, to: string | null): ExportRangeError | null => {
  if (!from || !to) {
    return "missing";
  }

  if (!dayjs(from).isValid() || !dayjs(to).isValid() || dayjs(to).isBefore(dayjs(from), "day")) {
    return "order";
  }

  return null;
};

/**
 * Tracks whose start falls on the inclusive local date range.
 * The input array and its items are left unchanged.
 */
export const tracksInDateRange = (
  tracks: readonly ExportableTrack[],
  from: string,
  to: string
): ExportableTrack[] => {
  const start = dayjs(from).startOf("day");
  const end = dayjs(to).endOf("day");

  return tracks
    .filter((track) => {
      const time = dayjs(track.startTime);
      if (!time.isValid()) {
        return false;
      }

      return !time.isBefore(start) && !time.isAfter(end);
    })
    .map((track) => ({ ...track }))
    .sort((left, right) => {
      const byStart = dayjs(left.startTime).valueOf() - dayjs(right.startTime).valueOf();
      if (byStart !== 0) {
        return byStart;
      }

      return left.id.localeCompare(right.id);
    });
};

/** Local calendar fields plus a UTC timestamp for the same start. */
export const toExportedTrack = (track: ExportableTrack): ExportedTrackRow => {
  const start = dayjs(track.startTime);

  return {
    id: track.id,
    date: start.format("YYYY-MM-DD"),
    time: start.format("HH:mm"),
    startTime: start.toISOString(),
    description: track.description,
    durationMinutes: track.duration,
    archived: track.archived,
  };
};

const escapeCsvField = (value: string): string => {
  const safe = FORMULA_PREFIX.test(value) ? `'${value}` : value;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }

  return safe;
};

const csvField = (row: ExportedTrackRow, key: keyof ExportedTrackRow): string => {
  const value = row[key];
  return escapeCsvField(String(value));
};

/** UTF-8 CSV with a byte-order mark so Excel keeps accents. */
export const toCsv = (rows: readonly ExportedTrackRow[]): string => {
  const lines = [
    CSV_HEADERS.join(","),
    ...rows.map((row) => CSV_HEADERS.map((key) => csvField(row, key)).join(",")),
  ];

  return `\uFEFF${lines.join("\n")}\n`;
};

export const toJson = (rows: readonly ExportedTrackRow[]): string => `${JSON.stringify(rows, null, 2)}\n`;

export const exportFileName = (from: string, to: string, format: ExportFormat): string =>
  `quick-tracker_${from}_${to}.${format}`;

export interface BuiltExport {
  filename: string;
  contents: string;
  count: number;
}

/** Builds the file name and body for the tracks inside the date range. */
export const buildExport = (
  tracks: readonly ExportableTrack[],
  from: string,
  to: string,
  format: ExportFormat
): BuiltExport => {
  const rows = tracksInDateRange(tracks, from, to).map(toExportedTrack);
  const contents = format === "csv" ? toCsv(rows) : toJson(rows);

  return {
    filename: exportFileName(from, to, format),
    contents,
    count: rows.length,
  };
};
