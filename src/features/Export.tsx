import { Button, Group, SegmentedControl, Stack, Text } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconCheck, IconDownload } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useSnapshot } from "valtio";
import { SectionTitle } from "../components/SectionTitle";
import { useTranslation } from "../hooks/useTranslation";
import { MessageKey, Translate } from "../lib/i18n";
import { buildExport, exportRangeError, ExportFormat, ExportRangeError, tracksInDateRange } from "../lib/export-tracks";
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

const rangeMessageKey = (code: ExportRangeError): MessageKey => {
  return code === "missing" ? "export.error.missing" : "export.error.order";
};

const trackCountLabel = (t: Translate, count: number): string => {
  return count === 1 ? t("export.trackCount.one") : t("export.trackCount.other", { count });
};

const savedMessage = (t: Translate, count: number, location: string | null): string => {
  if (location) {
    return count === 1 ? t("export.savedTo.one", { location }) : t("export.savedTo.other", { count, location });
  }

  return count === 1 ? t("export.saved.one") : t("export.saved.other", { count });
};

const currentMonthRange = (): [string, string] => {
  const today = dayjs();
  return [today.startOf("month").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
};

export const Export = () => {
  const { trackings } = useSnapshot(state);
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const form = useForm<ExportFormValues>({
    mode: "controlled",
    initialValues: {
      range: currentMonthRange(),
      format: "csv",
    },
    validate: (values) => {
      const rangeError = exportRangeError(values.range[0], values.range[1]);
      return rangeError ? { range: t(rangeMessageKey(rangeError)) } : {};
    },
  });

  const [from, to] = form.values.range;
  const rangeError = exportRangeError(from, to);
  const rangeMessage = rangeError ? t(rangeMessageKey(rangeError)) : null;
  const matchingCount = rangeError == null && from && to ? tracksInDateRange(trackings, from, to).length : null;

  const handleSubmit = async (values: ExportFormValues) => {
    const [rangeFrom, rangeTo] = values.range;
    if (!rangeFrom || !rangeTo || exportRangeError(rangeFrom, rangeTo)) {
      return;
    }

    const exported = buildExport(trackings, rangeFrom, rangeTo, values.format);

    setSaving(true);
    try {
      const result = await saveExportFile(
        exported.filename,
        exported.contents,
        values.format,
        t("export.dialogTitle")
      );
      if (result.status === "cancelled") {
        return;
      }

      const savedToFile = result.location !== exported.filename;
      notifications.show({
        autoClose: 5000,
        message: savedMessage(t, exported.count, savedToFile ? result.location : null),
        color: "teal",
        icon: <IconCheck size={18} />,
      });
    } catch {
      notifications.show({
        autoClose: 5000,
        message: t("export.failed"),
        color: "red",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionTitle subtitle={t("export.subtitle")}>{t("export.title")}</SectionTitle>
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md" maw={560}>
          <DatePickerInput
            type="range"
            label={t("export.dateRange")}
            placeholder={t("export.dateRangePlaceholder")}
            valueFormat="DD MMM YYYY"
            allowSingleDateInRange
            clearable
            value={form.values.range}
            onChange={(range) => form.setFieldValue("range", range)}
            error={rangeMessage ?? undefined}
          />
          <div>
            <Text size="sm" fw={500} mb={6}>
              {t("export.format")}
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
              {t("export.inRange", { label: trackCountLabel(t, matchingCount) })}
            </Text>
          )}
          <Group justify="flex-end">
            <Button type="submit" loading={saving} leftSection={<IconDownload size={16} />}>
              {t("export.submit")}
            </Button>
          </Group>
        </Stack>
      </form>
    </>
  );
};
