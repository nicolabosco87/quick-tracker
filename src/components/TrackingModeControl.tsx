import { ActionIcon, SegmentedControl, Tooltip } from "@mantine/core";
import { IconBeach, IconBell } from "@tabler/icons-react";
import { ReactNode } from "react";
import { useSnapshot } from "valtio";
import { resolveTrackingMode } from "../lib/tracking-mode";
import { setTrackingMode } from "../state/actions";
import { state } from "../state/state";
import { TrackingMode } from "../state/types";
import classes from "./tracking-mode-control.module.css";

type TrackingModeControlProps = {
  fullWidth?: boolean;
  compact?: boolean;
  size?: "xs" | "sm" | "md";
};

const modeLabel = (label: string, icon: ReactNode) => {
  return (
    <span className={classes.label}>
      {icon}
      {label}
    </span>
  );
};

/**
 * Switches reminder asking on (Active) or off (Vacation). The choice is stored immediately.
 */
export const TrackingModeControl = ({ fullWidth = false, compact = false, size = "sm" }: TrackingModeControlProps) => {
  const { settings } = useSnapshot(state);
  const mode = resolveTrackingMode(settings);
  const isVacation = mode === TrackingMode.Vacation;
  const iconSize = size === "xs" ? 14 : 16;
  const modeOptions = [
    {
      value: TrackingMode.Active,
      label: modeLabel("Active", <IconBell size={iconSize} stroke={1.75} />),
    },
    {
      value: TrackingMode.Vacation,
      label: modeLabel("Vacation", <IconBeach size={iconSize} stroke={1.75} />),
    },
  ];

  if (compact) {
    const nextMode = isVacation ? TrackingMode.Active : TrackingMode.Vacation;

    return (
      <Tooltip label={isVacation ? "Vacation. Switch to Active" : "Active. Switch to Vacation"} position="right">
        <ActionIcon
          variant="light"
          color={isVacation ? "orange" : "teal"}
          size="lg"
          aria-label={isVacation ? "Switch to active mode" : "Switch to vacation mode"}
          onClick={() => setTrackingMode(nextMode)}
        >
          {isVacation ? <IconBeach size={18} /> : <IconBell size={18} />}
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <SegmentedControl
      fullWidth={fullWidth}
      size={size}
      color={isVacation ? "orange" : "teal"}
      value={mode}
      onChange={(value) => setTrackingMode(value as TrackingMode)}
      data={modeOptions}
      aria-label="Reminder mode"
    />
  );
};
