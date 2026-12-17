import { DEFAULT_POPUP_HEIGHT, DEFAULT_POPUP_WIDTH, POPUP_SIZE_PRESETS } from "../consts";
import { PopupSize } from "../state/types";

type PopupSizeSettings = {
  popupSize?: PopupSize;
  popupWidth?: number;
  popupHeight?: number;
};

const isPopupSize = (value: unknown): value is PopupSize => {
  return value === PopupSize.Small || value === PopupSize.Large || value === PopupSize.Custom;
};

/**
 * Maps a saved width and height back to a preset when the file has no size choice yet.
 */
export const inferPopupSize = (width: number, height: number): PopupSize => {
  const small = POPUP_SIZE_PRESETS[PopupSize.Small];
  const large = POPUP_SIZE_PRESETS[PopupSize.Large];

  if (width === small.width && height === small.height) {
    return PopupSize.Small;
  }

  if (width === large.width && height === large.height) {
    return PopupSize.Large;
  }

  return PopupSize.Custom;
};

/**
 * Keeps an explicit Small, Large, or Custom choice. Older files only stored pixels.
 */
export const popupSizeFromSettings = (settings: PopupSizeSettings): PopupSize => {
  if (isPopupSize(settings.popupSize)) {
    return settings.popupSize;
  }

  return inferPopupSize(settings.popupWidth ?? DEFAULT_POPUP_WIDTH, settings.popupHeight ?? DEFAULT_POPUP_HEIGHT);
};

/**
 * Pixel size used to open and place the reminder window.
 */
export const resolvePopupSize = (settings: PopupSizeSettings): { width: number; height: number } => {
  const popupSize = popupSizeFromSettings(settings);

  if (popupSize === PopupSize.Custom) {
    return {
      width: settings.popupWidth ?? DEFAULT_POPUP_WIDTH,
      height: settings.popupHeight ?? DEFAULT_POPUP_HEIGHT,
    };
  }

  return POPUP_SIZE_PRESETS[popupSize];
};
