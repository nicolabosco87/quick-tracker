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
import { useSnapshot } from "valtio";
import * as Yup from "yup";
import { SectionTitle } from "../components/SectionTitle";
import { TrackingModeControl } from "../components/TrackingModeControl";
import {
  DEFAULT_FREQUENCY,
  DEFAULT_MAX_SUGGESTIONS,
  DEFAULT_POPUP_HEIGHT,
  DEFAULT_POPUP_WIDTH,
  POPUP_SIZE_PRESETS,
  MAX_POPUP_HEIGHT,
  MAX_POPUP_WIDTH,
  MIN_POPUP_HEIGHT,
  MIN_POPUP_WIDTH,
} from "../consts";
import { useFrequenciesOptions } from "../hooks/useFrequenciesOptions";
import { applyTimeInputValue, toTimeInputValue } from "../lib/date-input";
import { popupSizeFromSettings, resolvePopupSize } from "../lib/popup-size";
import { resolveTrackingMode } from "../lib/tracking-mode";
import { yupFormValidator } from "../lib/yup-form";
import { updateSettings } from "../state/actions";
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

const schema = Yup.object({
  frequency: Yup.string().required(),
  popupSize: Yup.string().oneOf([PopupSize.Small, PopupSize.Large, PopupSize.Custom]).required(),
  popupWidth: Yup.number().when("popupSize", {
    is: PopupSize.Custom,
    then: (size) =>
      size
        .typeError("Width is required")
        .required("Width is required")
        .min(MIN_POPUP_WIDTH, `Width must be at least ${MIN_POPUP_WIDTH} pixels`)
        .max(MAX_POPUP_WIDTH, `Width must be at most ${MAX_POPUP_WIDTH} pixels`),
  }),
  popupHeight: Yup.number().when("popupSize", {
    is: PopupSize.Custom,
    then: (size) =>
      size
        .typeError("Height is required")
        .required("Height is required")
        .min(MIN_POPUP_HEIGHT, `Height must be at least ${MIN_POPUP_HEIGHT} pixels`)
        .max(MAX_POPUP_HEIGHT, `Height must be at most ${MAX_POPUP_HEIGHT} pixels`),
  }),
  ranges: Yup.array().of(
    Yup.object({
      start: Yup.date().required("Start time is required"),
      end: Yup.date().required("End time is required"),
    })
  ),
});

const popupSizes = [
  { value: PopupSize.Small, label: "Small" },
  { value: PopupSize.Large, label: "Large" },
  { value: PopupSize.Custom, label: "Custom" },
];

const smallPopup = POPUP_SIZE_PRESETS[PopupSize.Small];
const largePopup = POPUP_SIZE_PRESETS[PopupSize.Large];

const popupPositions = [
  { value: PopupPosition.TopLeft, label: "Top left" },
  { value: PopupPosition.TopCenter, label: "Top center" },
  { value: PopupPosition.TopRight, label: "Top right" },
  { value: PopupPosition.MiddleLeft, label: "Middle left" },
  { value: PopupPosition.MiddleCenter, label: "Middle center" },
  { value: PopupPosition.MiddleRight, label: "Middle right" },
  { value: PopupPosition.BottomLeft, label: "Bottom left" },
  { value: PopupPosition.BottomCenter, label: "Bottom center" },
  { value: PopupPosition.BottomRight, label: "Bottom right" },
];

export const Settings = () => {
  const { settings } = useSnapshot(state);
  const frequencies = useFrequenciesOptions();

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
    validate: yupFormValidator(schema),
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
    });
    notifications.show({
      autoClose: 5000,
      message: "Settings updated",
      color: "teal",
      icon: <IconCheck size={18} />,
    });
  };

  return (
    <>
      <SectionTitle subtitle="Choose when reminders appear, where the popup sits, and how large it is.">
        Settings
      </SectionTitle>
      <form onSubmit={onSubmit(handleSubmit)}>
        <Grid gap="md" mb="md">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Text size="sm" fw={500} mb={6}>
              Mode
            </Text>
            <TrackingModeControl fullWidth />
            <Text size="xs" c="dimmed" mt={6}>
              Vacation stops the reminder from asking what you are doing. Switch back to Active when you want those
              questions again. This is saved immediately.
            </Text>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select label="Frequency" data={frequencies} {...getInputProps("frequency")} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput label="Maximum suggestions" {...getInputProps("maxSuggestions")} min={1} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select label="Popup position" data={popupPositions} {...getInputProps("popupPosition")} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Text size="sm" fw={500} mb={6}>
              Active hours
            </Text>
            <Paper withBorder p="md">
              <Stack gap="xs">
                {values.ranges.map((item, index) => (
                  <Group key={`${item.start.toISOString()}-${index}`} wrap="nowrap" align="center">
                    <TimeInput
                      aria-label="Range start"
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
                      aria-label="Range end"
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
                      aria-label="Remove range"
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
                  Add range
                </Button>
              </Stack>
            </Paper>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Checkbox.Group label="Active days" {...getInputProps("activeDays")}>
              <Stack gap={6} mt="xs">
                <Checkbox value={ActiveDay.Sunday} label="Sunday" />
                <Checkbox value={ActiveDay.Monday} label="Monday" />
                <Checkbox value={ActiveDay.Tuesday} label="Tuesday" />
                <Checkbox value={ActiveDay.Wednesday} label="Wednesday" />
                <Checkbox value={ActiveDay.Thursday} label="Thursday" />
                <Checkbox value={ActiveDay.Friday} label="Friday" />
                <Checkbox value={ActiveDay.Saturday} label="Saturday" />
              </Stack>
            </Checkbox.Group>
          </Grid.Col>
          <Grid.Col span={12}>
            <Text size="sm" fw={500} mb={6}>
              Reminder popup size
            </Text>
            <Paper withBorder p="md">
              <SegmentedControl
                fullWidth
                data={popupSizes}
                value={values.popupSize}
                onChange={(size) => setFieldValue("popupSize", size as PopupSize)}
              />
              <Text size="xs" c="dimmed" mt="sm">
                Small is {smallPopup.width} × {smallPopup.height}. Large is {largePopup.width} × {largePopup.height}.
              </Text>
              {values.popupSize === PopupSize.Custom ? (
                <Grid mt="sm">
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <NumberInput
                      label="Width"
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
                      label="Height"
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
          <Button type="submit">Save settings</Button>
        </Group>
      </form>
    </>
  );
};
