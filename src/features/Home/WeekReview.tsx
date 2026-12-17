import { ActionIcon, Group, Paper, Progress, Stack, Table, Text } from "@mantine/core";
import { IconCalendarEvent, IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { useSnapshot } from "valtio";
import { useTranslation } from "../../hooks/useTranslation";
import { summarizeWeek, WeekSummary } from "../../lib/week-summary";
import { convertTime } from "../../lib/utils";
import { state } from "../../state/state";
import { AppLanguage } from "../../state/types";

const formatMinutes = (minutes: number): string => {
  if (minutes <= 0) {
    return "0m";
  }

  return convertTime(minutes * 60);
};

const formatWeekRange = (summary: WeekSummary, language: AppLanguage): string => {
  const start = new Date(`${summary.weekStart}T00:00:00`);
  const end = new Date(`${summary.weekEnd}T00:00:00`);
  const formatter = new Intl.DateTimeFormat(language, { day: "numeric", month: "short" });
  return `${formatter.format(start)} – ${formatter.format(end)}`;
};

const shiftAnchor = (anchor: Date, days: number): Date => {
  return new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + days);
};

type SummaryRow = {
  key: string;
  label: string;
  minutes: number;
  color: string;
};

const summaryRows = (summary: WeekSummary, untrackedLabel: string): SummaryRow[] => {
  const tracked = summary.byDescription.map((row, index) => ({
    key: `${row.description}-${index}`,
    label: row.description,
    minutes: row.minutes,
    color: "teal",
  }));

  if (summary.untrackedMinutes <= 0) {
    return tracked;
  }

  return [
    ...tracked,
    {
      key: "untracked",
      label: untrackedLabel,
      minutes: summary.untrackedMinutes,
      color: "gray",
    },
  ];
};

type WeekSummaryTableProps = {
  summary: WeekSummary;
  untrackedLabel: string;
  descriptionLabel: string;
  durationLabel: string;
};

const WeekSummaryTable = ({ summary, untrackedLabel, descriptionLabel, durationLabel }: WeekSummaryTableProps) => {
  const rows = summaryRows(summary, untrackedLabel);
  const scale = Math.max(...rows.map((row) => row.minutes), 1);

  return (
    <Table verticalSpacing="sm">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>{descriptionLabel}</Table.Th>
          <Table.Th w={220}>{durationLabel}</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {rows.map((row) => (
          <Table.Tr key={row.key}>
            <Table.Td>{row.label}</Table.Td>
            <Table.Td>
              <Text size="sm">{formatMinutes(row.minutes)}</Text>
              <Progress value={(row.minutes / scale) * 100} color={row.color} size="sm" mt={6} />
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
};

export const WeekReview = () => {
  const [anchor, setAnchor] = useState(() => new Date());
  const { trackings, settings } = useSnapshot(state);
  const { language, t } = useTranslation();

  const summary = useMemo(
    () =>
      summarizeWeek(trackings, anchor, {
        ranges: settings.ranges,
        activeDays: settings.activeDays,
      }),
    [anchor, settings.activeDays, settings.ranges, trackings]
  );
  const hasActivity = summary.byDescription.length > 0;

  return (
    <Stack gap="md">
      <Paper withBorder shadow="xs" p="md">
        <Group justify="space-between" wrap="nowrap">
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            onClick={() => setAnchor((current) => shiftAnchor(current, -7))}
            aria-label={t("history.previousWeek")}
          >
            <IconChevronLeft size={18} />
          </ActionIcon>
          <Text fw={600} ta="center" style={{ flex: 1 }}>
            {formatWeekRange(summary, language)}
          </Text>
          <Group gap={4} wrap="nowrap">
            <ActionIcon
              variant="subtle"
              color="teal"
              size="lg"
              onClick={() => setAnchor(new Date())}
              aria-label={t("history.thisWeek")}
            >
              <IconCalendarEvent size={18} />
            </ActionIcon>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              onClick={() => setAnchor((current) => shiftAnchor(current, 7))}
              aria-label={t("history.nextWeek")}
            >
              <IconChevronRight size={18} />
            </ActionIcon>
          </Group>
        </Group>
      </Paper>

      <Group grow>
        <Paper withBorder shadow="xs" p="md">
          <Text size="sm" c="dimmed">
            {t("history.tracked")}
          </Text>
          <Text fw={600} size="xl">
            {formatMinutes(summary.trackedMinutes)}
          </Text>
        </Paper>
        <Paper withBorder shadow="xs" p="md">
          <Text size="sm" c="dimmed">
            {t("history.openHours")}
          </Text>
          <Text fw={600} size="xl">
            {formatMinutes(summary.untrackedMinutes)}
          </Text>
        </Paper>
      </Group>

      <Paper withBorder shadow="xs" p="md">
        {hasActivity ? null : (
          <Text c="dimmed" size="sm" mb={summary.untrackedMinutes > 0 ? "sm" : 0}>
            {t("history.emptyWeek")}
          </Text>
        )}
        {hasActivity || summary.untrackedMinutes > 0 ? (
          <WeekSummaryTable
            summary={summary}
            untrackedLabel={t("history.untracked")}
            descriptionLabel={t("table.description")}
            durationLabel={t("table.duration")}
          />
        ) : null}
      </Paper>
    </Stack>
  );
};
