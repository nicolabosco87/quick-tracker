# Architecture

Three decisions shape Quick Tracker. Each one is small on purpose.

## The schedule is pure

`calculateReminderMinutes` and `isReminderTime` in [`src/lib/utils.tsx`](../src/lib/utils.tsx) decide whether a reminder should appear. They take the settings and the clock, and they return data. They do not open a window.

Vacation mode, the active weekdays, and the time ranges all live in that function. The React hook that runs every minute only creates the popup when the function returns true. The same functions are what the unit tests call, so a schedule change does not need a desktop harness.

## State is a Valtio proxy saved as one JSON file

[`src/state/state.ts`](../src/state/state.ts) holds a Valtio proxy. Components read it with `useSnapshot`. Actions in [`src/state/actions.ts`](../src/state/actions.ts) replace settings objects and tracking arrays instead of editing a copy the UI cannot see.

A subscription writes the proxy to `~/.quicktracker/qts.json` after the file has been loaded. One file is enough: there is no server, and the history is the product. The Tauri capability permits that directory and nothing else under the home folder. The Rust shell creates the directory on startup and copies a legacy `~/qts.json` into it when the new file is missing, so existing installs keep their history without widening the capability.

## Dates are revived on read, and `version` gates schema steps

JSON has no `Date`. `startTime` is an ISO string on disk and a `Date` in memory. [`normalizePersistedState`](../src/state/normalize-state.ts) does that revival on every load, including when the file was written by the current release.

`State.version` is the app version that last saved the file. For a long time the loader stored that field and then overwrote it with the running version, so it was not a migration pipeline. It is a short one now:

1. Read the stored version before replacing it.
2. Run each step in `STATE_MIGRATIONS` whose version is newer than the stored one. A missing version is older than every step.
3. Revive dates and merge settings, including the older pause flag that becomes Vacation. Those two happen on every load, because a file already stamped with the current version still comes back from JSON as strings.
4. Set `version` to the running app version. The next save writes that number, so the same step does not run again.

The first step, `0.2.4`, fills in missing track ids. Files that already claim that version keep their ids, and a row that still has none is dropped rather than given a new one. Adding a later step means appending to `STATE_MIGRATIONS`. Bumping `package.json` alone does not. This is not a general migration framework: it is an ordered list with a test that locks the version gate.
