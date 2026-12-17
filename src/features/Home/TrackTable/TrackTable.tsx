import { Table, Text } from "@mantine/core";
import { useTranslation } from "../../../hooks/useTranslation";
import { IDayTracks } from "../Home";
import { TrackRow } from "./TrackRow";

type TTrackTableProps = {
  dayTracks: IDayTracks;
};

export const TrackTable = ({ dayTracks }: TTrackTableProps) => {
  const { t } = useTranslation();

  if (dayTracks.tracks.length === 0) {
    return (
      <Text c="dimmed" size="sm">
        {t("history.emptyTable")}
      </Text>
    );
  }

  return (
    <Table highlightOnHover verticalSpacing="sm">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>{t("table.time")}</Table.Th>
          <Table.Th>{t("table.description")}</Table.Th>
          <Table.Th>{t("table.duration")}</Table.Th>
          <Table.Th />
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {dayTracks.tracks.map((track) => (
          <TrackRow key={track.id} track={track} />
        ))}
      </Table.Tbody>
    </Table>
  );
};
