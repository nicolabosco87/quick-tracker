import { describe, expect, it } from "vitest";
import {
  buildExport,
  exportFileName,
  exportRangeError,
  tracksInDateRange,
  type ExportableTrack,
} from "./export-tracks";

const track = (overrides: Partial<ExportableTrack> & Pick<ExportableTrack, "id" | "startTime">): ExportableTrack => ({
  description: "Writing",
  duration: 30,
  archived: false,
  ...overrides,
});

describe("export range", () => {
  it("requires both dates", () => {
    expect(exportRangeError(null, "2026-12-17")).toBe("Choose a start and end date");
    expect(exportRangeError("2026-12-01", null)).toBe("Choose a start and end date");
  });

  it("rejects an end date before the start date", () => {
    expect(exportRangeError("2026-12-17", "2026-12-01")).toBe("End date must be on or after the start date");
  });

  it("accepts a single day and a forward range", () => {
    expect(exportRangeError("2026-12-17", "2026-12-17")).toBeNull();
    expect(exportRangeError("2026-12-01", "2026-12-17")).toBeNull();
  });
});

describe("tracks in a date range", () => {
  const from = "2026-12-01";
  const to = "2026-12-17";

  const insideStart = track({ id: "start", startTime: new Date(2026, 11, 1, 0, 0, 0) });
  const insideEnd = track({ id: "end", startTime: new Date(2026, 11, 17, 23, 59, 0), description: "Review" });
  const before = track({ id: "before", startTime: new Date(2026, 10, 30, 23, 59, 0) });
  const after = track({ id: "after", startTime: new Date(2026, 11, 18, 0, 0, 0) });

  it("keeps tracks on the first and last day and drops the days outside", () => {
    const selected = tracksInDateRange([before, after, insideEnd, insideStart], from, to);

    expect(selected.map((item) => item.id)).toEqual(["start", "end"]);
  });

  it("sorts by start time and leaves the input untouched", () => {
    const tracks = [insideEnd, insideStart];
    const selected = tracksInDateRange(tracks, from, to);

    expect(selected.map((item) => item.id)).toEqual(["start", "end"]);
    expect(tracks.map((item) => item.id)).toEqual(["end", "start"]);
    selected[0].description = "Changed";
    expect(tracks[1].description).toBe("Writing");
  });

  it("reads start times that were stored as strings", () => {
    const stored = track({ id: "stored", startTime: "2026-12-03T09:15:00" });
    const selected = tracksInDateRange([stored], from, to);

    expect(selected).toHaveLength(1);
    expect(selected[0].id).toBe("stored");
  });

  it("drops a track with an unreadable start time", () => {
    const broken = track({ id: "broken", startTime: "not-a-date" });

    expect(tracksInDateRange([broken, insideStart], from, to).map((item) => item.id)).toEqual(["start"]);
  });
});

describe("export file", () => {
  const tracks = [
    track({
      id: "b",
      startTime: new Date(2026, 11, 2, 10, 0, 0),
      description: 'Say "hi", now',
    }),
    track({
      id: "a",
      startTime: new Date(2026, 11, 2, 9, 0, 0),
      description: "=cmd",
      archived: true,
    }),
  ];

  it("names the file from the range and format", () => {
    expect(exportFileName("2026-12-01", "2026-12-17", "csv")).toBe("quick-tracker_2026-12-01_2026-12-17.csv");
    expect(exportFileName("2026-12-01", "2026-12-17", "json")).toBe("quick-tracker_2026-12-01_2026-12-17.json");
  });

  it("writes a csv with a header, quoted text, and a neutralized formula", () => {
    const exported = buildExport(tracks, "2026-12-02", "2026-12-02", "csv");
    const body = exported.contents.replace(/^\uFEFF/, "");
    const lines = body.trimEnd().split("\n");

    expect(exported.filename).toBe("quick-tracker_2026-12-02_2026-12-02.csv");
    expect(exported.count).toBe(2);
    expect(exported.contents.startsWith("\uFEFF")).toBe(true);
    expect(lines[0]).toBe("id,date,time,startTime,description,durationMinutes,archived");
    expect(lines[1]).toContain("a,2026-12-02,09:00,");
    expect(lines[1]).toContain(",'=cmd,30,true");
    expect(lines[2]).toContain('"Say ""hi"", now"');
    expect(lines[2]).toContain(",30,false");
  });

  it("writes the same rows as json", () => {
    const exported = buildExport(tracks, "2026-12-02", "2026-12-02", "json");
    const rows = JSON.parse(exported.contents) as {
      id: string;
      description: string;
      durationMinutes: number;
      archived: boolean;
      date: string;
      time: string;
    }[];

    expect(exported.count).toBe(2);
    expect(rows.map((row) => row.id)).toEqual(["a", "b"]);
    expect(rows[0]).toMatchObject({
      description: "=cmd",
      durationMinutes: 30,
      archived: true,
      date: "2026-12-02",
      time: "09:00",
    });
    expect(rows[1].description).toBe('Say "hi", now');
  });

  it("still produces a file when nothing matches", () => {
    const exported = buildExport(tracks, "2026-01-01", "2026-01-02", "json");

    expect(exported.count).toBe(0);
    expect(exported.contents).toBe("[]\n");
  });
});
