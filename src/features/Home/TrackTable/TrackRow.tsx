import { ActionIcon, Group, Table, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { deleteTrack } from "../../../state/actions";
import { Track } from "../../../state/types";
import { TrackRowEdit } from "./TrackRowEdit";

interface ITrackRowProps {
  track: Track;
}

export const TrackRow = ({ track }: ITrackRowProps) => {
  const [editMode, setEditMode] = useState(false);

  const openDeleteConfirm = () =>
    modals.openConfirmModal({
      title: "Delete this tracking?",
      children: (
        <Text size="sm">
          {track.description} at {dayjs(track.startTime).format("HH:mm")} will be removed.
        </Text>
      ),
      labels: { confirm: "Delete", cancel: "Cancel" },
      confirmProps: { color: "red" },
      onConfirm: () => deleteTrack(track.id),
    });

  if (editMode) {
    return <TrackRowEdit track={track} onComplete={() => setEditMode(false)} />;
  }

  return (
    <Table.Tr>
      <Table.Td>{dayjs(track.startTime).format("HH:mm")}</Table.Td>
      <Table.Td>{track.description}</Table.Td>
      <Table.Td>{track.duration} min</Table.Td>
      <Table.Td>
        <Group justify="flex-end" gap={6} wrap="nowrap">
          <ActionIcon variant="light" color="teal" onClick={() => setEditMode(true)} aria-label="Edit track">
            <IconEdit size={16} />
          </ActionIcon>
          <ActionIcon variant="light" color="red" onClick={openDeleteConfirm} aria-label="Delete track">
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  );
};
