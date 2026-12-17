import { ActionIcon, Group, Select, Stack, Table } from "@mantine/core";
import { DatePickerInput, TimeInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconArrowBackUp, IconDeviceFloppy } from "@tabler/icons-react";
import dayjs from "dayjs";
import * as Yup from "yup";
import { TrackDescriptionSelect } from "../../../components/TrackDescriptionSelect";
import { useTranslation } from "../../../hooks/useTranslation";
import { useFrequenciesOptions } from "../../../hooks/useFrequenciesOptions";
import { applyDateInputValue, applyTimeInputValue, toDateInputValue, toTimeInputValue } from "../../../lib/date-input";
import { yupFormValidator } from "../../../lib/yup-form";
import { editTrack } from "../../../state/actions";
import { Frequency, Track } from "../../../state/types";

interface ITrackRowEditProps {
  track: Track;
  onComplete: () => void;
}

interface IFormValues {
  startDate: Date;
  startTime: Date;
  duration: string;
  description: string;
}

const schema = Yup.object({
  startDate: Yup.date().required(),
  startTime: Yup.date().required(),
  duration: Yup.string().required(),
  description: Yup.string().required(),
});

export const TrackRowEdit = ({ track, onComplete }: ITrackRowEditProps) => {
  const frequenciesOptions = useFrequenciesOptions();
  const { t } = useTranslation();

  const { getInputProps, values, validate, setFieldValue } = useForm<IFormValues>({
    mode: "controlled",
    initialValues: {
      startDate: new Date(track.startTime),
      startTime: new Date(track.startTime),
      duration: String(track.duration),
      description: track.description,
    },
    validate: yupFormValidator(schema),
  });

  const handleSubmit = () => {
    const result = validate();
    if (result.hasErrors) {
      return;
    }

    editTrack({
      ...track,
      description: values.description,
      duration: Number(values.duration) as Frequency,
      startTime: new Date(
        `${dayjs(values.startDate).format("YYYY-MM-DD")} ${dayjs(values.startTime).format("HH:mm:ss")}`
      ),
    });
    onComplete();
  };

  return (
    <Table.Tr>
      <Table.Td>
        <Stack gap={6}>
          <DatePickerInput
            aria-label={t("track.date")}
            value={toDateInputValue(values.startDate)}
            onChange={(value) => {
              if (value) {
                setFieldValue("startDate", applyDateInputValue(value));
              }
            }}
            error={getInputProps("startDate").error}
          />
          <TimeInput
            aria-label={t("track.time")}
            value={toTimeInputValue(values.startTime)}
            onChange={(event) => {
              const next = event.currentTarget.value;
              if (!next) {
                return;
              }
              setFieldValue("startTime", applyTimeInputValue(values.startTime, next));
            }}
            error={getInputProps("startTime").error}
          />
        </Stack>
      </Table.Td>
      <Table.Td>
        <TrackDescriptionSelect {...getInputProps("description")} label="" />
      </Table.Td>
      <Table.Td>
        <Select
          data={frequenciesOptions}
          aria-label={t("track.duration")}
          placeholder={t("track.duration")}
          {...getInputProps("duration")}
        />
      </Table.Td>
      <Table.Td>
        <Group justify="flex-end" gap={6} wrap="nowrap">
          <ActionIcon onClick={onComplete} variant="default" aria-label={t("track.cancelEdit")}>
            <IconArrowBackUp size={16} />
          </ActionIcon>
          <ActionIcon variant="filled" color="teal" onClick={handleSubmit} aria-label={t("track.save")}>
            <IconDeviceFloppy size={16} />
          </ActionIcon>
        </Group>
      </Table.Td>
    </Table.Tr>
  );
};
