/**
 * Pure 24-hour option generation shared by TimePicker and its tests.
 * No React/DOM dependency; preserve existing off-grid canonical persisted times.
 */
export function validateMinuteStep(minuteStep: number): number {
  if (
    !Number.isInteger(minuteStep) ||
    minuteStep < 1 ||
    minuteStep > 60 ||
    60 % minuteStep !== 0
  ) {
    throw new RangeError(
      "TimePicker minuteStep must be an integer divisor of 60 between 1 and 60.",
    );
  }
  return minuteStep;
}

/** Keep an existing 24-hour value visible when an owner changes minuteStep. */
const isCanonicalTime = (time: string): boolean =>
  /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);

export const generateTimeOptions = (
  minuteStep: number,
  selectedTime?: string,
) => {
  const step = validateMinuteStep(minuteStep);
  const options: string[] = [];
  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += step) {
      options.push(
        `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`,
      );
    }
  }
  // The chosen value may come from a persisted record or a previously finer
  // minute step. Radix Select cannot display a value missing from its items.
  if (
    selectedTime &&
    isCanonicalTime(selectedTime) &&
    !options.includes(selectedTime)
  ) {
    options.push(selectedTime);
    options.sort(); // canonical HH:mm strings sort chronologically
  }
  return options;
};
