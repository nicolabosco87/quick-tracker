import { Button, Grid, Group, Select } from "@mantine/core";
import { DatePickerInput, TimeInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useSnapshot } from "valtio";
import * as Yup from "yup";
import { SectionTitle } from "../components/SectionTitle";
import { TrackDescriptionSelect } from "../components/TrackDescriptionSelect";
import { useTranslation } from "../hooks/useTranslation";
import { useFrequenciesOptions } from "../hooks/useFrequenciesOptions";
import { applyDateInputValue, applyTimeInputValue, toDateInputValue, toTimeInputValue } from "../lib/date-input";
import { yupFormValidator } from "../lib/yup-form";
import { addTrack } from "../state/actions";
import { state } from "../state/state";
import { Frequency } from "../state/types";

interface IFormValues {
  track: string;
  duration: string;
  startDate: Date;
  startTime: Date;
}

const schema = Yup.object({
  track: Yup.string().required(),
  duration: Yup.string().required(),
  startDate: Yup.date().required(),
  startTime: Yup.date().required(),
});

export const ManualTrack = () => {
  const {
    settings: { frequency },
  } = useSnapshot(state);
  const frequenciesOptions = useFrequenciesOptions();
  const { t } = useTranslation();

  const form = useForm<IFormValues>({
    mode: "controlled",
    initialValues: {
      track: "",
      duration: String(frequency),
      startDate: new Date(),
      startTime: new Date(),
    },
    validate: yupFormValidator(schema),
  });

  const onSubmit = (values: IFormValues) => {
    addTrack(
      values.track,
      Number(values.duration) as Frequency,
      new Date(`${dayjs(values.startDate).format("YYYY-MM-DD")} ${dayjs(values.startTime).format("HH:mm:ss")}`)
    );

    notifications.show({
      autoClose: 5000,
      message: t("manual.added"),
      color: "teal",
      icon: <IconCheck size={18} />,
    });

    form.reset();
  };

  return (
    <>
      <SectionTitle subtitle={t("manual.subtitle")}>{t("manual.title")}</SectionTitle>

      <form onSubmit={form.onSubmit(onSubmit)}>
        <Grid gap="md">
          <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
            <TrackDescriptionSelect {...form.getInputProps("track")} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
            <Select
              data={frequenciesOptions}
              label={t("track.duration")}
              placeholder={t("track.durationPlaceholder")}
              {...form.getInputProps("duration")}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
            <DatePickerInput
              label={t("track.date")}
              value={toDateInputValue(form.values.startDate)}
              onChange={(value) => {
                if (value) {
                  form.setFieldValue("startDate", applyDateInputValue(value));
                }
              }}
              error={form.errors.startDate}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
            <TimeInput
              label={t("track.time")}
              value={toTimeInputValue(form.values.startTime)}
              onChange={(event) => {
                const next = event.currentTarget.value;
                if (!next) {
                  return;
                }
                form.setFieldValue("startTime", applyTimeInputValue(form.values.startTime, next));
              }}
              error={form.errors.startTime}
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Group justify="flex-end">
              <Button type="submit">{t("manual.submit")}</Button>
            </Group>
          </Grid.Col>
        </Grid>
      </form>
    </>
  );
};
