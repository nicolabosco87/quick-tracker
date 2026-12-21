import { Button, Group, SimpleGrid, Stack, Text, Tooltip } from "@mantine/core";
import { useForm } from "@mantine/form";
import { emit } from "@tauri-apps/api/event";
import { getAllWindows } from "@tauri-apps/api/window";
import { useCallback } from "react";
import { useSnapshot } from "valtio";
import * as Yup from "yup";
import { TrackDescriptionSelect } from "../components/TrackDescriptionSelect";
import { useTranslation } from "../hooks/useTranslation";
import { useGetUniqueTrackDescriptions } from "../hooks/useGetUniqueTrackDescriptions";
import { yupFormValidator } from "../lib/yup-form";
import { state } from "../state/state";

interface IFormValues {
  track: string;
}

const schema = Yup.object({
  track: Yup.string().required(),
});

export const Track = () => {
  const form = useForm<IFormValues>({
    mode: "controlled",
    initialValues: {
      track: "",
    },
    validate: yupFormValidator(schema),
  });
  const {
    settings: { frequency, maxSuggestions },
  } = useSnapshot(state);

  const uniqueTracksDescriptions = useGetUniqueTrackDescriptions();
  const { t } = useTranslation();

  const minimizeAndReturn = async () => {
    const windows = await getAllWindows();
    const popupWindow = windows.find((window) => window.label === "popup");

    if (popupWindow) {
      await popupWindow.close();
    }
  };

  const addTrackAndCallback = useCallback(
    (track: string) => {
      emit("addTrack", {
        track,
        frequency,
      });
      form.reset();
      minimizeAndReturn();
    },
    [form, frequency]
  );

  const onSubmit = useCallback(
    (values: IFormValues) => {
      addTrackAndCallback(values.track);
    },
    [addTrackAndCallback]
  );

  const suggestions = uniqueTracksDescriptions.slice(0, maxSuggestions);

  return (
    <Stack gap="md">
      <div>
        <Text fw={600} size="lg">
          {t("popup.title")}
        </Text>
        <Text size="sm" c="dimmed">
          {t("popup.subtitle")}
        </Text>
      </div>

      {suggestions.length > 0 ? (
        <SimpleGrid cols={2} spacing="xs">
          {suggestions.map((description) => (
            <Tooltip label={description} key={description} openDelay={600}>
              <Button variant="light" color="teal" fullWidth onClick={() => addTrackAndCallback(description)}>
                {description}
              </Button>
            </Tooltip>
          ))}
        </SimpleGrid>
      ) : null}

      <form onSubmit={form.onSubmit(onSubmit)}>
        <TrackDescriptionSelect {...form.getInputProps("track")} />

        <Group justify="space-between" mt="md">
          <Button variant="default" onClick={minimizeAndReturn}>
            {t("popup.skip")}
          </Button>
          <Button type="submit">{t("popup.add")}</Button>
        </Group>
      </form>
    </Stack>
  );
};
