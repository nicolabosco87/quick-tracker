import { NavLink, Text } from "@mantine/core";
import { IconFileExport, IconListDetails, IconPencilPlus, IconSettings } from "@tabler/icons-react";
import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { version } from "../../package.json";
import { useIsDevice } from "../hooks/mediaHooks";
import { useTranslation } from "../hooks/useTranslation";
import classes from "./menu.module.css";
import { TrackingModeControl } from "./TrackingModeControl";

type MenuLinkProps = {
  path: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
};

const MenuLink = ({ path, label, icon, onClick }: MenuLinkProps) => {
  const location = useLocation();
  const isDevice = useIsDevice();
  const active = location.pathname === path;

  return (
    <NavLink
      className={classes.link}
      label={isDevice ? undefined : label}
      leftSection={icon}
      active={active}
      onClick={onClick}
      aria-label={label}
      styles={
        isDevice
          ? {
              root: { justifyContent: "center", paddingInline: 0 },
              section: { marginInlineEnd: 0 },
            }
          : undefined
      }
    />
  );
};

export const Menu = () => {
  const navigate = useNavigate();
  const isDevice = useIsDevice();
  const { t } = useTranslation();

  return (
    <nav className={classes.nav}>
      <div className={classes.links}>
        <MenuLink
          path="/"
          label={t("nav.history")}
          icon={<IconListDetails size={20} stroke={1.6} />}
          onClick={() => navigate("/")}
        />
        <MenuLink
          path="/manual-track"
          label={t("nav.addTrack")}
          icon={<IconPencilPlus size={20} stroke={1.6} />}
          onClick={() => navigate("/manual-track")}
        />
        <MenuLink
          path="/export"
          label={t("nav.export")}
          icon={<IconFileExport size={20} stroke={1.6} />}
          onClick={() => navigate("/export")}
        />
        <MenuLink
          path="/settings"
          label={t("nav.settings")}
          icon={<IconSettings size={20} stroke={1.6} />}
          onClick={() => navigate("/settings")}
        />
      </div>
      <div className={isDevice ? classes.modeCompact : classes.mode}>
        {isDevice ? null : (
          <Text size="xs" c="gray.5" mb={6}>
            {t("nav.mode")}
          </Text>
        )}
        <TrackingModeControl compact={isDevice} fullWidth size="xs" />
      </div>
      {!isDevice ? <div className={classes.version}>{t("app.version", { version })}</div> : null}
    </nav>
  );
};
