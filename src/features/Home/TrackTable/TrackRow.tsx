import { ActionIcon, Group, Table, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useTranslation } from "../../../hooks/useTranslation";
import { deleteTrack } from "../../../state/actions";
import { Track } from "../../../state/types";
import { TrackRowEdit } from "./TrackRowEdit";

interface ITrackRowProps {
  track: Track;
}

export const TrackRow = ({ track }: ITrackRowProps) => {
  const [editMode, setEditMode] = useState(false);
  const { t } = useTranslation();

  const openDeleteConfirm = () =>
    modals.openConfirmModal({
      title: t("track.deleteTitle"),
      children: (
        <Text size="sm">
          {t("track.deleteBody", {
            description: track.description,
            time: dayjs(track.startTime).format("HH:mm"),
          })}
        </Text>
      ),
      labels: { confirm: t("track.deleteConfirm"), cancel: t("common.cancel") },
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
      <Table.Td>{t("table.durationValue", { duration: track.duration })}</Table.Td>
      <Table.Td>
        <Group justify="flex-end" gap={6} wrap="nowrap">
          <ActionIcon variant="light" color="teal" onClick={() => setEditMode(true)} aria-label={t("track.edit")}>
            <IconEdit size={16} />
          </ActionIcon>
          <ActionIcon variant="light" color="red" onClick={openDeleteConfirm} aria-label={t("track.delete")}>
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  );
};
