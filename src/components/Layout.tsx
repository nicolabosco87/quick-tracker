import { Alert, AppShell } from "@mantine/core";
import { IconAlertCircle, IconSquare, IconX } from "@tabler/icons-react";
import { appWindow } from "@tauri-apps/api/window";
import { ReactNode } from "react";
import { useSnapshot } from "valtio";
import { useIsDevice } from "../hooks/mediaHooks";
import { state } from "../state/state";
import classes from "./layout.module.css";
import { Menu } from "./Menu";

type TLayoutProps = {
  children: ReactNode;
};

export const Layout = ({ children }: TLayoutProps) => {
  const isDevice = useIsDevice();
  const {
    settings: { temporaryDisabled },
  } = useSnapshot(state);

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
            aria-label="Maximize"
            onClick={() => appWindow.toggleMaximize()}
          >
            <IconSquare size={14} stroke={1.75} />
          </button>
          <button
            type="button"
            className={`${classes.windowButton} ${classes.windowButtonClose}`}
            aria-label="Close"
            onClick={() => appWindow.hide()}
          >
            <IconX size={16} stroke={1.75} />
          </button>
        </div>
      </AppShell.Header>

      <AppShell.Navbar className={classes.navbar} p="sm">
        <Menu />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        {temporaryDisabled ? (
          <Alert mb="md" color="red" variant="light" icon={<IconAlertCircle size={18} />} title="Reminders paused">
            Quick Tracker is currently disabled.
          </Alert>
        ) : null}
        {children}
      </AppShell.Main>
    </AppShell>
  );
};
