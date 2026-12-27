/** Load the portable locale and time-zone data for Sorani (ckb). */
export function prepareDateLocale(locale: string): Promise<void>;

/** Create a local formatter without altering the global Intl constructor. */
export function dateTimeFormatter(
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat;
