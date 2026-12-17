import {
  ActionIcon,
  Button,
  Checkbox,
  Grid,
  Group,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  Stack,
  Text,
} from "@mantine/core";
import { TimeInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useMemo } from "react";
import { useSnapshot } from "valtio";
import * as Yup from "yup";
import { SectionTitle } from "../components/SectionTitle";
import { TrackingModeControl } from "../components/TrackingModeControl";
import {
  DEFAULT_FREQUENCY,
  DEFAULT_MAX_SUGGESTIONS,
  DEFAULT_POPUP_HEIGHT,
  DEFAULT_POPUP_WIDTH,
  MAX_POPUP_HEIGHT,
  MAX_POPUP_WIDTH,
  MIN_POPUP_HEIGHT,
  MIN_POPUP_WIDTH,
  POPUP_SIZE_PRESETS,
} from "../consts";
import { useFrequenciesOptions } from "../hooks/useFrequenciesOptions";
import { useTranslation } from "../hooks/useTranslation";
import { applyTimeInputValue, toTimeInputValue } from "../lib/date-input";
import { MessageKey, Translate } from "../lib/i18n";
import { isAppLanguage, LANGUAGE_OPTIONS, resolveLanguage } from "../lib/i18n/languages";
import { popupSizeFromSettings, resolvePopupSize } from "../lib/popup-size";
import { resolveTrackingMode } from "../lib/tracking-mode";
import { yupFormValidator } from "../lib/yup-form";
import { setAppLanguage, updateSettings } from "../state/actions";
import { state } from "../state/state";
import { ActiveDay, Frequency, PopupPosition, PopupSize } from "../state/types";

interface FormValues {
  frequency: string;
  maxSuggestions: number;
  ranges: { start: Date; end: Date }[];
  popupPosition: string;
  popupSize: PopupSize;
  popupWidth: number;
  popupHeight: number;
  activeDays: string[];
}

const ACTIVE_DAYS: { value: ActiveDay; label: MessageKey }[] = [
  { value: ActiveDay.Sunday, label: "day.sunday" },
  { value: ActiveDay.Monday, label: "day.monday" },
  { value: ActiveDay.Tuesday, label: "day.tuesday" },
  { value: ActiveDay.Wednesday, label: "day.wednesday" },
  { value: ActiveDay.Thursday, label: "day.thursday" },
  { value: ActiveDay.Friday, label: "day.friday" },
  { value: ActiveDay.Saturday, label: "day.saturday" },
];

const POPUP_SIZES: { value: PopupSize; label: MessageKey }[] = [
  { value: PopupSize.Small, label: "popupSize.small" },
  { value: PopupSize.Large, label: "popupSize.large" },
  { value: PopupSize.Custom, label: "popupSize.custom" },
];

const POPUP_POSITIONS: { value: PopupPosition; label: MessageKey }[] = [
  { value: PopupPosition.TopLeft, label: "position.topLeft" },
  { value: PopupPosition.TopCenter, label: "position.topCenter" },
  { value: PopupPosition.TopRight, label: "position.topRight" },
  { value: PopupPosition.MiddleLeft, label: "position.middleLeft" },
  { value: PopupPosition.MiddleCenter, label: "position.middleCenter" },
  { value: PopupPosition.MiddleRight, label: "position.middleRight" },
  { value: PopupPosition.BottomLeft, label: "position.bottomLeft" },
  { value: PopupPosition.BottomCenter, label: "position.bottomCenter" },
  { value: PopupPosition.BottomRight, label: "position.bottomRight" },
];

const smallPopup = POPUP_SIZE_PRESETS[PopupSize.Small];
const largePopup = POPUP_SIZE_PRESETS[PopupSize.Large];

const createSettingsSchema = (t: Translate) => {
  return Yup.object({
    frequency: Yup.string().required(),
    popupSize: Yup.string().oneOf([PopupSize.Small, PopupSize.Large, PopupSize.Custom]).required(),
    popupWidth: Yup.number().when("popupSize", {
      is: PopupSize.Custom,
      then: (size) =>
        size
          .typeError(t("settings.widthRequired"))
          .required(t("settings.widthRequired"))
          .min(MIN_POPUP_WIDTH, t("settings.widthMin", { min: MIN_POPUP_WIDTH }))
          .max(MAX_POPUP_WIDTH, t("settings.widthMax", { max: MAX_POPUP_WIDTH })),
    }),
    popupHeight: Yup.number().when("popupSize", {
      is: PopupSize.Custom,
      then: (size) =>
        size
          .typeError(t("settings.heightRequired"))
          .required(t("settings.heightRequired"))
          .min(MIN_POPUP_HEIGHT, t("settings.heightMin", { min: MIN_POPUP_HEIGHT }))
          .max(MAX_POPUP_HEIGHT, t("settings.heightMax", { max: MAX_POPUP_HEIGHT })),
    }),
    ranges: Yup.array().of(
      Yup.object({
        start: Yup.date().required(t("settings.startRequired")),
        end: Yup.date().required(t("settings.endRequired")),
      })
    ),
  });
};

const labeledOptions = (t: Translate, options: { value: string; label: MessageKey }[]) => {
  return options.map((option) => ({
    value: option.value,
    label: t(option.label),
  }));
};

export const Settings = () => {
  const { settings } = useSnapshot(state);
  const { language, t } = useTranslation();
  const frequencies = useFrequenciesOptions();
  const popupSizes = useMemo(() => labeledOptions(t, POPUP_SIZES), [t]);
  const popupPositions = useMemo(() => labeledOptions(t, POPUP_POSITIONS), [t]);

  const { insertListItem, getInputProps, removeListItem, values, onSubmit, setFieldValue } = useForm<FormValues>({
    mode: "controlled",
    initialValues: {
      frequency: settings?.frequency != null ? String(settings.frequency) : String(DEFAULT_FREQUENCY),
      maxSuggestions: settings?.maxSuggestions ?? DEFAULT_MAX_SUGGESTIONS,
      ranges: settings?.ranges.map((range) => ({
        start: dayjs(`2000-01-01 ${range.start}`).toDate(),
        end: dayjs(`2000-01-01 ${range.end}`).toDate(),
      })),
      activeDays: settings.activeDays,
      popupPosition: settings?.popupPosition != null ? String(settings.popupPosition) : "",
      popupSize: popupSizeFromSettings({
        popupSize: settings?.popupSize,
        popupWidth: settings?.popupWidth,
        popupHeight: settings?.popupHeight,
      }),
      popupWidth: settings?.popupWidth ?? DEFAULT_POPUP_WIDTH,
      popupHeight: settings?.popupHeight ?? DEFAULT_POPUP_HEIGHT,
    },
    validate: (formValues) => yupFormValidator(createSettingsSchema(t))(formValues),
  });

  const handleSubmit = (formValues: FormValues) => {
    const popupDimensions = resolvePopupSize({
      popupSize: formValues.popupSize,
      popupWidth: Number(formValues.popupWidth),
      popupHeight: Number(formValues.popupHeight),
    });

    updateSettings({
      frequency: Number(formValues.frequency) as Frequency,
      maxSuggestions: Number(formValues.maxSuggestions),
      ranges: formValues.ranges.map((range) => ({
        start: dayjs(range.start).format("HH:mm"),
        end: dayjs(range.end).format("HH:mm"),
      })),
      activeDays: formValues.activeDays as ActiveDay[],
      popupPosition: formValues.popupPosition as PopupPosition,
      popupSize: formValues.popupSize,
      popupWidth: popupDimensions.width,
      popupHeight: popupDimensions.height,
      mode: resolveTrackingMode(state.settings),
      language: resolveLanguage(language),
    });
    notifications.show({
      autoClose: 5000,
      message: t("settings.saved"),
      color: "teal",
      icon: <IconCheck size={18} />,
    });
  };

  return (
    <>
      <SectionTitle subtitle={t("settings.subtitle")}>{t("settings.title")}</SectionTitle>
      <form onSubmit={onSubmit(handleSubmit)}>
        <Grid gap="md" mb="md">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select
              label={t("settings.language")}
              data={LANGUAGE_OPTIONS}
              value={language}
              allowDeselect={false}
              onChange={(value) => {
                if (isAppLanguage(value)) {
                  setAppLanguage(value);
                }
              }}
            />
            <Text size="xs" c="dimmed" mt={6}>
              {t("settings.languageHelp")}
            </Text>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Text size="sm" fw={500} mb={6}>
              {t("settings.mode")}
            </Text>
            <TrackingModeControl fullWidth />
            <Text size="xs" c="dimmed" mt={6}>
              {t("settings.modeHelp")}
            </Text>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select label={t("settings.frequency")} data={frequencies} {...getInputProps("frequency")} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput label={t("settings.maxSuggestions")} {...getInputProps("maxSuggestions")} min={1} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select label={t("settings.popupPosition")} data={popupPositions} {...getInputProps("popupPosition")} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Text size="sm" fw={500} mb={6}>
              {t("settings.activeHours")}
            </Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                {values.ranges.map((item, index) => (
                  <Group key={`${item.start.toISOString()}-${index}`} wrap="nowrap" align="center">
                    <TimeInput
                      aria-label={t("settings.rangeStart")}
                      value={toTimeInputValue(item.start)}
                      onChange={(event) => {
                        const next = event.currentTarget.value;
                        if (!next) {
                          return;
                        }
                        setFieldValue(`ranges.${index}.start`, applyTimeInputValue(item.start, next));
                      }}
                    />
                    <TimeInput
                      aria-label={t("settings.rangeEnd")}
                      value={toTimeInputValue(item.end)}
                      onChange={(event) => {
                        const next = event.currentTarget.value;
                        if (!next) {
                          return;
                        }
                        setFieldValue(`ranges.${index}.end`, applyTimeInputValue(item.end, next));
                      }}
                    />
                    <ActionIcon
                      color="red"
                      variant="subtle"
                      aria-label={t("settings.removeRange")}
                      onClick={() => removeListItem("ranges", index)}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Group>
                ))}
                <Button
                  type="button"
                  variant="light"
                  color="teal"
                  onClick={() =>
                    insertListItem("ranges", {
                      start: dayjs("2000-01-01 09:00").toDate(),
                      end: dayjs("2000-01-01 18:00").toDate(),
                    })
                  }
                >
                  {t("settings.addRange")}
                </Button>
              </Stack>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Checkbox.Group label={t("settings.activeDays")} {...getInputProps("activeDays")}>
              <Stack gap={6} mt="xs">
                {ACTIVE_DAYS.map((day) => (
                  <Checkbox key={day.value} value={day.value} label={t(day.label)} />
                ))}
              </Stack>
            </Checkbox.Group>
          </Grid.Col>
          <Grid.Col span={12}>
            <Text size="sm" fw={500} mb={6}>
              {t("settings.popupSize")}
            </Text>
            <Paper withBorder p="md">
              <SegmentedControl
                fullWidth
                data={popupSizes}
                value={values.popupSize}
                onChange={(size) => setFieldValue("popupSize", size as PopupSize)}
              />
              <Text size="xs" c="dimmed" mt="sm">
                {t("settings.popupSizeHint", {
                  smallWidth: smallPopup.width,
                  smallHeight: smallPopup.height,
                  largeWidth: largePopup.width,
                  largeHeight: largePopup.height,
                })}
              </Text>
              {values.popupSize === PopupSize.Custom ? (
                <Grid mt="sm">
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label={t("settings.width")}
                      min={MIN_POPUP_WIDTH}
                      max={MAX_POPUP_WIDTH}
                      step={10}
                      allowDecimal={false}
                      allowNegative={false}
                      suffix=" px"
                      {...getInputProps("popupWidth")}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label={t("settings.height")}
                      min={MIN_POPUP_HEIGHT}
                      max={MAX_POPUP_HEIGHT}
                      step={10}
                      allowDecimal={false}
                      allowNegative={false}
                      suffix=" px"
                      {...getInputProps("popupHeight")}
                    />
                  </Grid.Col>
                </Grid>
              ) : null}
            </Paper>
          </Grid.Col>
        </Grid>

        <Group justify="flex-end">
          <Button type="submit">{t("settings.save")}</Button>
        </Group>
      </form>
    </>
  );
};
