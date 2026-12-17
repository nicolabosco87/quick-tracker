import { Button, Group, SegmentedControl, Stack, Text } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconDownload } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useSnapshot } from "valtio";
import { SectionTitle } from "../components/SectionTitle";
import { buildExport, exportRangeError, ExportFormat, tracksInDateRange } from "../lib/export-tracks";
import { saveExportFile } from "../lib/save-export-file";
import { state } from "../state/state";

interface ExportFormValues {
  range: [string | null, string | null];
  format: ExportFormat;
}

const FORMAT_OPTIONS: { value: ExportFormat; label: string }[] = [
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
];

const trackCountLabel = (count: number): string => (count === 1 ? "1 track" : `${count} tracks`);

const currentMonthRange = (): [string, string] => {
  const today = dayjs();
  return [today.startOf("month").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
};

export const Export = () => {
  const { trackings } = useSnapshot(state);
  const [saving, setSaving] = useState(false);
  const form = useForm<ExportFormValues>({
    mode: "controlled",
    initialValues: {
      range: currentMonthRange(),
      format: "csv",
    },
    validate: (values) => {
      const rangeError = exportRangeError(values.range[0], values.range[1]);
      return rangeError ? { range: rangeError } : {};
    },
  });

  const [from, to] = form.values.range;
  const rangeError = exportRangeError(from, to);
  const matchingCount = rangeError == null && from && to ? tracksInDateRange(trackings, from, to).length : null;

  const handleSubmit = async (values: ExportFormValues) => {
    const [rangeFrom, rangeTo] = values.range;
    if (!rangeFrom || !rangeTo || exportRangeError(rangeFrom, rangeTo)) {
      return;
    }

    const exported = buildExport(trackings, rangeFrom, rangeTo, values.format);

    setSaving(true);
    try {
      const result = await saveExportFile(exported.filename, exported.contents, values.format);
      if (result.status === "cancelled") {
        return;
      }

      const savedToFile = result.location !== exported.filename;
      notifications.show({
        autoClose: 5000,
        message: savedToFile
          ? `Exported ${trackCountLabel(exported.count)} to ${result.location}`
          : `Exported ${trackCountLabel(exported.count)}`,
        color: "teal",
        icon: <IconCheck size={18} />,
      });
    } catch {
      notifications.show({
        autoClose: 5000,
        message: "Could not export tracks",
        color: "red",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionTitle subtitle="Save the tracks in a date range as a CSV or JSON file.">Export</SectionTitle>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md" maw={560}>
          <DatePickerInput
            type="range"
            label="Date range"
            placeholder="Start and end date"
            valueFormat="DD MMM YYYY"
            allowSingleDateInRange
            clearable
            value={form.values.range}
            onChange={(range) => form.setFieldValue("range", range)}
            error={form.errors.range}
          />
          <div>
            <Text size="sm" fw={500} mb={6}>
              File format
            </Text>
            <SegmentedControl
              data={FORMAT_OPTIONS}
              value={form.values.format}
              onChange={(format) => {
                if (format === "csv" || format === "json") {
                  form.setFieldValue("format", format);
                }
              }}
            />
          </div>
          {matchingCount == null ? null : (
            <Text size="sm" c="dimmed">
              {trackCountLabel(matchingCount)} in this range.
            </Text>
          )}
          <Group justify="flex-end">
            <Button type="submit" loading={saving} leftSection={<IconDownload size={16} />}>
              Export
            </Button>
          </Group>
        </Stack>
      </form>
    </>
  );
};
