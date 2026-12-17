import { Table, Text } from "@mantine/core";
import { IDayTracks } from "../Home";
import { TrackRow } from "./TrackRow";

type TTrackTableProps = {
  dayTracks: IDayTracks;
};

export const TrackTable = ({ dayTracks }: TTrackTableProps) => {
  if (dayTracks.tracks.length === 0) {
    return (
      <Text c="dimmed" size="sm">
        Nothing tracked on this day.
      </Text>
    );
  }

  return (
    <Table highlightOnHover verticalSpacing="sm">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Time</Table.Th>
          <Table.Th>Description</Table.Th>
          <Table.Th>Duration</Table.Th>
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
