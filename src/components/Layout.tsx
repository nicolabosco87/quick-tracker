import { Alert, AppShell } from "@mantine/core";
import { IconBeach, IconSquare, IconX } from "@tabler/icons-react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { ReactNode } from "react";
import { useSnapshot } from "valtio";
import { useIsDevice } from "../hooks/mediaHooks";
import { useTranslation } from "../hooks/useTranslation";
import { resolveTrackingMode } from "../lib/tracking-mode";
import { state } from "../state/state";
import { TrackingMode } from "../state/types";
import classes from "./layout.module.css";
import { Menu } from "./Menu";

type TLayoutProps = {
  children: ReactNode;
};

export const Layout = ({ children }: TLayoutProps) => {
  const isDevice = useIsDevice();
  const { t } = useTranslation();
  const { settings } = useSnapshot(state);

  return (
    <AppShell
      header={{ height: 40 }}
      navbar={{ width: isDevice ? 72 : 232, breakpoint: 0 }}
      padding="lg"
    >
      {/* The Tauri window is created without native decorations. */}
      <AppShell.Header className={classes.titlebar} data-tauri-drag-region>
        <div className={classes.brand} data-tauri-drag-region>
          <span className={classes.brandMark} />
          Quick Tracker
        </div>
        <div className={classes.windowControls}>
          <button
            type="button"
            className={classes.windowButton}
            aria-label={t("window.maximize")}
            onClick={() => {
              void getCurrentWindow().toggleMaximize();
            }}
          >
            <IconSquare size={14} stroke={1.75} />
          </button>
          <button
            type="button"
            className={`${classes.windowButton} ${classes.windowButtonClose}`}
            aria-label={t("window.close")}
            onClick={() => {
              void getCurrentWindow().hide();
            }}
          >
            <IconX size={16} stroke={1.75} />
          </button>
        </div>
      </AppShell.Header>

      <AppShell.Navbar className={classes.navbar} p="sm">
        <Menu />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        {resolveTrackingMode(settings) === TrackingMode.Vacation ? (
          <Alert mb="md" color="orange" variant="light" icon={<IconBeach size={18} />} title={t("vacation.title")}>
            {t("vacation.body")}
          </Alert>
        ) : null}
        {children}
      </AppShell.Main>
    </AppShell>
  );
};
