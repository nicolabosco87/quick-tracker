/** Test stand-in for the Tauri window API, which touches `window` on import. */
export const getAllWindows = async () => [];

export const getCurrentWindow = () => ({
  toggleMaximize: () => undefined,
  hide: () => undefined,
});
