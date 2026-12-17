import { describe, expect, it } from "vitest";
import { POPUP_SIZE_PRESETS } from "../consts";
import { PopupSize } from "../state/types";
import { inferPopupSize, resolvePopupSize } from "./popup-size";

describe("popup size", () => {
  it("uses the small preset", () => {
    expect(resolvePopupSize({ popupSize: PopupSize.Small, popupWidth: 500, popupHeight: 700 })).toEqual(
      POPUP_SIZE_PRESETS[PopupSize.Small]
    );
  });

  it("uses the large preset", () => {
    expect(resolvePopupSize({ popupSize: PopupSize.Large })).toEqual(POPUP_SIZE_PRESETS[PopupSize.Large]);
  });

  it("uses the entered size for custom", () => {
    expect(resolvePopupSize({ popupSize: PopupSize.Custom, popupWidth: 360, popupHeight: 520 })).toEqual({
      width: 360,
      height: 520,
    });
  });

  it("treats an older saved size as custom when it matches neither preset", () => {
    expect(inferPopupSize(360, 520)).toBe(PopupSize.Custom);
    expect(resolvePopupSize({ popupWidth: 360, popupHeight: 520 })).toEqual({ width: 360, height: 520 });
  });

  it("treats the original window size as small", () => {
    expect(inferPopupSize(300, 400)).toBe(PopupSize.Small);
  });
});
