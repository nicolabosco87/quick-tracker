import { PhysicalPosition } from "@tauri-apps/api/dpi";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { useEffect } from "react";
import { useSnapshot } from "valtio";
import { translate } from "../lib/i18n";
import { resolveLanguage } from "../lib/i18n/languages";
import { resolvePopupSize } from "../lib/popup-size";
import { isReminderTime } from "../lib/utils";
import { state } from "../state/state";
import { useGetPopupPosition } from "./useGetPopupPosition";
import { useSetListenerForNewTrackEvent } from "./useSetListenerForNewTrackEvent";

let reminderInterval: ReturnType<typeof setInterval>;

export const useCheckIfReminderTime = () => {
  const { settings } = useSnapshot(state);
  const getPopupPosition = useGetPopupPosition();
  const setListenerForNewTrackEvent = useSetListenerForNewTrackEvent();

  useEffect(() => {
    reminderInterval = setInterval(async () => {
      setListenerForNewTrackEvent();

      // const prMonitor = await primaryMonitor();
      // const allMonitors = await availableMonitors();
      // const monitor = await currentMonitor();

      if (isReminderTime(settings)) {
        const popupPosition = await getPopupPosition();
        const popupSize = resolvePopupSize(settings);

        const popupWindow = new WebviewWindow("popup", {
          url: "index-popup.html",
          alwaysOnTop: true,
          height: popupSize.height,
          width: popupSize.width,
          focus: false,
          title: translate(resolveLanguage(settings.language), "popup.windowTitle"),
          hiddenTitle: true,
          decorations: false,
          skipTaskbar: false,
          x: popupPosition.x,
          y: popupPosition.y,
        });

        void popupWindow.once("tauri://created", () => {
          void popupWindow.setPosition(new PhysicalPosition(popupPosition.x, popupPosition.y));
        });
      }
    }, 60000);

    return () => {
      if (reminderInterval) {
        clearInterval(reminderInterval);
      }
    };
  }, [getPopupPosition, setListenerForNewTrackEvent, settings]);
};
