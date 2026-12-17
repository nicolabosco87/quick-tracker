import { Text, useMantineTheme } from "@mantine/core";
import { useMemo } from "react";
import { PieChart } from "react-minimal-pie-chart";
import { useSnapshot } from "valtio";
import { useTranslation } from "../../../hooks/useTranslation";
import { calculateReminderMinutes, convertTime } from "../../../lib/utils";
import { state } from "../../../state/state";
import { IDayTracks } from "../Home";
import { useGetGraphColor } from "./trackGraph.hooks";

interface ITrackGraphProps {
  dayTracks: IDayTracks;
}

export const TrackGraph = ({ dayTracks }: ITrackGraphProps) => {
  const { settings } = useSnapshot(state);
  const { t } = useTranslation();
  const theme = useMantineTheme();
  const getGraphColor = useGetGraphColor();

  const data = useMemo(() => {
    let trackedMinutes = 0;
    const groupedTracks: Record<string, number> = {};

    dayTracks.tracks.forEach((track) => {
      const trackTime = Number(track.duration ?? settings.frequency);
      groupedTracks[track.description] = groupedTracks[track.description]
        ? groupedTracks[track.description] + trackTime
        : trackTime;
      trackedMinutes += trackTime;
    });

    const untrackedMinutes = calculateReminderMinutes(settings).length * settings.frequency - trackedMinutes;

    const graphData = Object.keys(groupedTracks).map((description, index) => ({
      title: description,
      value: groupedTracks[description],
      color: getGraphColor(index),
    }));

    if (untrackedMinutes > 0) {
      graphData.push({
        title: t("history.untracked"),
        value: untrackedMinutes,
        color: theme.colors.gray[2],
      });
    }

    return graphData;
  }, [dayTracks.tracks, getGraphColor, settings, t, theme.colors.gray]);

  if (data.length === 0) {
    return (
      <Text c="dimmed" size="sm">
        {t("history.emptyGraph")}
      </Text>
    );
  }

  return (
    <PieChart
      data={data}
      label={({ dataEntry }) => `${dataEntry.title}: ${convertTime(dataEntry.value * 60)}`}
      labelStyle={{
        fontSize: "3px",
        fill: theme.colors.dark[7],
        fontFamily: "Inter, Segoe UI, system-ui, sans-serif",
      }}
      style={{ maxHeight: 420 }}
      radius={34}
      labelPosition={112}
      animate
    />
  );
};
