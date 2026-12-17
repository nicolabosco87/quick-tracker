import { Combobox, InputBase, useCombobox } from "@mantine/core";
import { FocusEventHandler, ReactNode, useMemo, useState } from "react";
import { useGetUniqueTrackDescriptions } from "../hooks/useGetUniqueTrackDescriptions";

type TrackDescriptionSelectProps = {
  value?: string;
  onChange?: (value: string | null) => void;
  error?: ReactNode;
  label?: string;
  placeholder?: string;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
};

export const TrackDescriptionSelect = ({
  value,
  onChange,
  error,
  label = "Track description",
  placeholder = "What are you working on?",
  onFocus,
  onBlur,
}: TrackDescriptionSelectProps) => {
  const uniqueTracksDescriptions = useGetUniqueTrackDescriptions();
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });
  const [search, setSearch] = useState(value ?? "");
  const [created, setCreated] = useState<string[]>([]);
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setSearch(value ?? "");
  }

  const options = useMemo(() => {
    const merged = [...uniqueTracksDescriptions, ...created];
    return [...new Set(merged)].sort((left, right) => left.localeCompare(right));
  }, [created, uniqueTracksDescriptions]);

  const normalizedSearch = search.trim().toLowerCase();
  const exactOptionMatch = options.some((item) => item === search);
  const filteredOptions = exactOptionMatch
    ? options
    : options.filter((item) => item.toLowerCase().includes(normalizedSearch));

  const selectValue = (nextValue: string) => {
    onChange?.(nextValue);
    setSearch(nextValue);
    combobox.closeDropdown();
  };

  return (
    <Combobox
      store={combobox}
      onOptionSubmit={(optionValue) => {
        if (optionValue === "$create") {
          setCreated((current) => [...current, search.trim()]);
          selectValue(search.trim());
          return;
        }

        selectValue(optionValue);
      }}
    >
      <Combobox.Target>
        <InputBase
          label={label || undefined}
          aria-label={label || "Track description"}
          placeholder={placeholder}
          error={error}
          rightSection={<Combobox.Chevron />}
          rightSectionPointerEvents="none"
          value={search}
          onChange={(event) => {
            combobox.openDropdown();
            combobox.updateSelectedOptionIndex();
            setSearch(event.currentTarget.value);
          }}
          onClick={() => combobox.openDropdown()}
          onFocus={(event) => {
            combobox.openDropdown();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            combobox.closeDropdown();
            setSearch(value || "");
            onBlur?.(event);
          }}
        />
      </Combobox.Target>

      <Combobox.Dropdown>
        <Combobox.Options>
          {filteredOptions.map((item) => (
            <Combobox.Option value={item} key={item}>
              {item}
            </Combobox.Option>
          ))}
          {!exactOptionMatch && search.trim().length > 0 ? (
            <Combobox.Option value="$create">+ Create {search.trim()}</Combobox.Option>
          ) : null}
          {filteredOptions.length === 0 && search.trim().length === 0 ? (
            <Combobox.Empty>No descriptions yet</Combobox.Empty>
          ) : null}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
};
