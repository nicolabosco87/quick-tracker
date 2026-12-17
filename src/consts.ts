import { Frequency, PopupPosition, PopupSize } from "./state/types";

export const DEFAULT_FREQUENCY: Frequency = 30;
export const DEFAULT_MAX_SUGGESTIONS = 6;
export const DEFAULT_POPUP_POSITION: PopupPosition = PopupPosition.TopLeft;
export const DEFAULT_POPUP_SIZE: PopupSize = PopupSize.Small;

export const POPUP_SIZE_PRESETS: Record<Exclude<PopupSize, PopupSize.Custom>, { width: number; height: number }> = {
  [PopupSize.Small]: { width: 300, height: 400 },
  [PopupSize.Large]: { width: 480, height: 640 },
};

export const DEFAULT_POPUP_WIDTH = POPUP_SIZE_PRESETS[PopupSize.Small].width;
export const DEFAULT_POPUP_HEIGHT = POPUP_SIZE_PRESETS[PopupSize.Small].height;
export const MIN_POPUP_WIDTH = 240;
export const MAX_POPUP_WIDTH = 800;
export const MIN_POPUP_HEIGHT = 320;
export const MAX_POPUP_HEIGHT = 900;
