/** Test stand-in for the Tauri window API, which touches `window` on import. */
export const getAll = () => [];

export const appWindow = {
  toggleMaximize: () => undefined,
  hide: () => undefined,
};

export class WebviewWindow {
  label = "";

  close() {
    return undefined;
  }
}

export class PhysicalPosition {
  constructor(
    public x: number,
    public y: number
  ) {}
}
