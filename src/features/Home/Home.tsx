import { ActionIcon, Flex, Group, Indicator, Paper, SegmentedControl, Tabs, Text } from "@mantine/core";
import { DatePicker } from "@mantine/dates";
import { IconCalendarEvent, IconChartPie3, IconChevronLeft, IconChevronRight, IconTable } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useSnapshot } from "valtio";
import { SectionTitle } from "../../components/SectionTitle";
import { useTranslation } from "../../hooks/useTranslation";
import { localeDate } from "../../lib/i18n";
import { state } from "../../state/state";
import { Track } from "../../state/types";
import { TrackGraph } from "./TrackGraph/TrackGraph";
import { TrackTable } from "./TrackTable/TrackTable";
import { WeekReview } from "./WeekReview";

export interface IDayTracks {
  day: string;
  tracks: Track[];
}

export const Home = () => {
  const [selectedDay, setSelectedDay] = useState<Date | null>(new Date());
  const [view, setView] = useState<"day" | "week">("day");
  const { trackings } = useSnapshot(state);
  const { language, t } = useTranslation();

  const groupedTrackings = useMemo(() => {
    const grouped = new Map<string, IDayTracks>();

    trackings.forEach((track: Track) => {
      const dayKey = dayjs(track.startTime).format("YYYY-MM-DD");
      const dayFormatted = dayjs(track.startTime).format("DD/MM/YYYY");
      const current = grouped.get(dayKey) ?? { day: dayFormatted, tracks: [] };
      grouped.set(dayKey, { ...current, tracks: [...current.tracks, track] });
    });

    return grouped;
  }, [trackings]);

  const dayTrackings: IDayTracks = useMemo(() => {
    const currentDayKey = dayjs(selectedDay).format("YYYY-MM-DD");
    return (
      groupedTrackings.get(currentDayKey) ?? {
        day: dayjs(selectedDay).format("DD/MM/YYYY"),
        tracks: [],
      }
    );
  }, [groupedTrackings, selectedDay]);

  const setToday = () => setSelectedDay(new Date());
  const setPreviousDay = () => setSelectedDay(dayjs(selectedDay).subtract(1, "day").toDate());
  const setNextDay = () => setSelectedDay(dayjs(selectedDay).add(1, "day").toDate());

  return (
    <>
      <SectionTitle subtitle={view === "week" ? t("history.weekSubtitle") : t("history.subtitle")}>
        {t("history.title")}
      </SectionTitle>

      <SegmentedControl
        mb="md"
        value={view}
        onChange={(value) => setView(value === "week" ? "week" : "day")}
        aria-label={t("history.view")}
        data={[
          { label: t("history.dayView"), value: "day" },
          { label: t("history.weekView"), value: "week" },
        ]}
      />

      {view === "week" ? (
        <WeekReview />
      ) : (
        <Flex gap="md" align="stretch" direction={{ base: "column", md: "row" }}>
          <Paper withBorder shadow="xs" p="md" w={{ base: "100%", md: 340 }}>
            <Group justify="space-between" wrap="nowrap" mb="sm">
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                onClick={setPreviousDay}
                aria-label={t("history.previousDay")}
              >
                <IconChevronLeft size={18} />
              </ActionIcon>
              <Text fw={600} ta="center" style={{ flex: 1 }}>
                {selectedDay ? localeDate(selectedDay, language) : ""}
              </Text>
              <Group gap={4} wrap="nowrap">
                <ActionIcon
                  variant="subtle"
                  color="teal"
                  size="lg"
                  onClick={setToday}
                  aria-label={t("history.today")}
                >
                  <IconCalendarEvent size={18} />
                </ActionIcon>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="lg"
                  onClick={setNextDay}
                  aria-label={t("history.nextDay")}
                >
                  <IconChevronRight size={18} />
                </ActionIcon>
              </Group>
            </Group>

            <DatePicker
              fullWidth
              value={selectedDay ? dayjs(selectedDay).format("YYYY-MM-DD") : null}
              onChange={(value) => {
                if (typeof value === "string") {
                  setSelectedDay(dayjs(value).toDate());
                }
              }}
              renderDay={(date) => {
                const parsed = dayjs(date);
                const hasTracks = groupedTrackings.has(parsed.format("YYYY-MM-DD"));
                return (
                  <Indicator size={6} color="teal" offset={-4} disabled={!hasTracks}>
                    <div>{parsed.date()}</div>
                  </Indicator>
                );
              }}
            />
          </Paper>

          <Paper withBorder shadow="xs" p="md" style={{ flex: 1, minWidth: 0 }}>
            <Tabs defaultValue="graph" variant="outline">
              <Tabs.List>
                <Tabs.Tab value="graph" leftSection={<IconChartPie3 size={16} />}>
                  {t("history.graph")}
                </Tabs.Tab>
                <Tabs.Tab value="table" leftSection={<IconTable size={16} />}>
                  {t("history.table")}
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="graph" pt="md">
                <TrackGraph dayTracks={dayTrackings} />
              </Tabs.Panel>

              <Tabs.Panel value="table" pt="md">
                <TrackTable dayTracks={dayTrackings} />
              </Tabs.Panel>
            </Tabs>
          </Paper>
        </Flex>
      )}
    </>
  );
};
