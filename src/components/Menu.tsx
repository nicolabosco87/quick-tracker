import { NavLink } from "@mantine/core";
import { IconListDetails, IconPencilPlus, IconSettings } from "@tabler/icons-react";
import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useIsDevice } from "../hooks/mediaHooks";
import { version } from "../../package.json";
import classes from "./menu.module.css";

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

  return (
    <nav className={classes.nav}>
      <div className={classes.links}>
        <MenuLink
          path="/"
          label="Track History"
          icon={<IconListDetails size={20} stroke={1.6} />}
          onClick={() => navigate("/")}
        />
        <MenuLink
          path="/manual-track"
          label="Add Track"
          icon={<IconPencilPlus size={20} stroke={1.6} />}
          onClick={() => navigate("/manual-track")}
        />
        <MenuLink
          path="/settings"
          label="Settings"
          icon={<IconSettings size={20} stroke={1.6} />}
          onClick={() => navigate("/settings")}
        />
      </div>
      {!isDevice ? <div className={classes.version}>Quick Tracker v{version}</div> : null}
    </nav>
  );
};
