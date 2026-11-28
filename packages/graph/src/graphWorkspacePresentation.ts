/** Compact sheets are mutually exclusive; desktop rail visibility is independent. */
export type CompactGraphSheet = "palette" | "inspector" | null;

export function nextCompactGraphSheet(
  current: CompactGraphSheet,
  sheet: Exclude<CompactGraphSheet, null>,
  open: boolean,
): CompactGraphSheet {
  if (open) return sheet;
  // A late close from an old sheet must not dismiss the newly active sheet.
  return current === sheet ? null : current;
}
