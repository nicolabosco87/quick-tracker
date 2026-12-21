# Quick Tracker

A local-first desktop app that asks what you are doing on a schedule, keeps the answers on your machine, and lets you review or export them.

The day disappears into meetings and half-finished tasks. Quick Tracker shows a small reminder, stores one line per answer, and turns that history into a day view, a week review, and a CSV or JSON file.

```mermaid
flowchart LR
  reminder[Scheduled popup] --> log[Track entry]
  log --> store[Local qts.json]
  store --> review[Day history and week review]
  store --> exportFile[CSV or JSON export]
```

## Stack

- React 19 and TypeScript, bundled with Vite
- Mantine 9 for the interface
- Valtio for the in-memory state
- Tauri 2 for the tray, hide-on-close, and a signed updater
- Vitest for the schedule, export, settings migration, and week summary

The interface is available in English, Italian, French, Spanish, and German.

## How a reminder decides to appear

The main window checks the clock once a minute. It opens the popup only when `isReminderTime` says so:

- Vacation mode never asks.
- Today has to be one of the active days.
- The current `HH:mm` has to be a slot inside the configured ranges, stepped by the reminder frequency.

Those rules are pure functions in [`src/lib/utils.tsx`](src/lib/utils.tsx). The window code only places the popup. Slot boundaries are covered by [`src/lib/utils.test.ts`](src/lib/utils.test.ts).

## Where data lives

History and settings are one JSON file: `~/.quicktracker/qts.json` (`%USERPROFILE%\.quicktracker\qts.json` on Windows).

The Tauri filesystem capability can read and write that directory only. On startup the shell creates the directory and, if the new file is missing, copies a legacy `~/qts.json` into it. The webview never receives access to the rest of the home folder. Export uses the save dialog, which grants the single path you pick.

Dates are ISO strings on disk and `Date` values in memory. The load path is the small versioned normalize step described in [`docs/architecture.md`](docs/architecture.md).

## Run and test

Node 22 (see the `volta` pin in `package.json`) and a Rust toolchain. Tauri also needs its usual system libraries for a desktop build.

```bash
npm ci
npm run tauri-dev   # Vite plus the desktop shell
npm test            # Vitest
npm run lint        # ESLint
npm run check-types # tsc --noEmit
```

`npm run dev` starts the Vite page on port 1420 without the tray or disk access. `npm run build` typechecks and builds the frontend.

Pull requests run lint, types, and Vitest. Tagged `v*` pushes run the desktop release workflow.

## Screenshots

Home: the day you select, a chart, and the entries for that day.

![Track history on the home screen](docs/assets/home.png)

The same screen has a week review that sums time by description and shows active hours with nothing logged.

![Week review of tracked time](docs/assets/week.png)

The reminder lists recent descriptions so logging the next block takes one step.

![Reminder popup](docs/assets/popup.png)

Export asks for an inclusive date range and writes CSV or JSON. CSV quoting and spreadsheet formula neutralization are covered in [`src/lib/export-tracks.test.ts`](src/lib/export-tracks.test.ts).

![Export tracks for a date range](docs/assets/export.png)

## Further reading

[`docs/architecture.md`](docs/architecture.md) covers why the schedule is pure, why state is a Valtio proxy saved as JSON, and how the version field is used on load.

The desktop shell is Tauri 2. Filesystem, dialog, and updater access live in plugins, and the windows that may use them are listed in `src-tauri/capabilities`.
