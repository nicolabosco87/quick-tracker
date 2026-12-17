import dayjs from "dayjs";

/** Formats a date for Mantine date inputs (`YYYY-MM-DD`). */
export const toDateInputValue = (date: Date): string => dayjs(date).format("YYYY-MM-DD");

/** Formats a date for native time inputs (`HH:mm`). */
export const toTimeInputValue = (date: Date): string => dayjs(date).format("HH:mm");

/** Builds a local Date from a `YYYY-MM-DD` input value. */
export const applyDateInputValue = (value: string): Date => dayjs(value).toDate();

/**
 * Applies an `HH:mm` (or `HH:mm:ss`) input onto an existing date.
 * The calendar day is preserved so time-only fields stay stable.
 */
export const applyTimeInputValue = (date: Date, time: string): Date => {
  const [hours, minutes] = time.split(":");

  return dayjs(date)
    .hour(Number(hours))
    .minute(Number(minutes))
    .second(0)
    .millisecond(0)
    .toDate();
};
