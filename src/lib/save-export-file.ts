import { isTauri } from "@tauri-apps/api/core";
import { save } from "@tauri-apps/plugin-dialog";
import { writeTextFile } from "@tauri-apps/plugin-fs";
import { ExportFormat } from "./export-tracks";

export type SaveExportResult = { status: "saved"; location: string } | { status: "cancelled" };

const MIME_TYPE: Record<ExportFormat, string> = {
  csv: "text/csv",
  json: "application/json",
};

/** The desktop shell sets this flag; the plain Vite page does not. */
const isTauriRuntime = (): boolean => isTauri();

const downloadInBrowser = (filename: string, contents: string, mimeType: string): void => {
  const blob = new Blob([contents], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * Opens a save dialog in the desktop app and writes the file there.
 * In a browser, or if that dialog is unavailable, it downloads the file instead.
 * A cancelled dialog does not write anything.
 */
export const saveExportFile = async (
  filename: string,
  contents: string,
  format: ExportFormat,
  dialogTitle: string
): Promise<SaveExportResult> => {
  if (!isTauriRuntime()) {
    downloadInBrowser(filename, contents, MIME_TYPE[format]);
    return { status: "saved", location: filename };
  }

  try {
    const path = await save({
      title: dialogTitle,
      defaultPath: filename,
      filters: [
        {
          name: format === "csv" ? "CSV" : "JSON",
          extensions: [format],
        },
      ],
    });

    if (!path) {
      return { status: "cancelled" };
    }

    await writeTextFile(path, contents);
    return { status: "saved", location: path };
  } catch {
    downloadInBrowser(filename, contents, MIME_TYPE[format]);
    return { status: "saved", location: filename };
  }
};
