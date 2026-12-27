const soraniLocale = /^ckb(?:-|$)/i;
let soraniConstructor;

export async function prepareDateLocale(locale) {
  if (soraniLocale.test(locale)) {
    const { SoraniDateTimeFormat } = await import("./sorani.js");
    soraniConstructor = SoraniDateTimeFormat;
  }
}

export function dateTimeFormatter(locale, options = {}) {
  if (!soraniLocale.test(locale)) {
    return new Intl.DateTimeFormat(locale, options);
  }

  if (!soraniConstructor) {
    throw new Error("Call and await prepareDateLocale before formatting Sorani dates");
  }

  return new soraniConstructor(locale, {
    calendar: "gregory",
    ...options,
    timeZone: options.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}
