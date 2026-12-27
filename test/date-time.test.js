import assert from "node:assert/strict";
import { test } from "node:test";
import { dateTimeFormatter, prepareDateLocale } from "../src/index.js";

const nativeDateTimeFormat = Intl.DateTimeFormat;

test("loads Sorani on demand and reuses the formatter for regional locales", async () => {
  await prepareDateLocale("en");
  assert.throws(() => dateTimeFormatter("ckb"), /prepareDateLocale/);

  await Promise.all([prepareDateLocale("ckb"), prepareDateLocale("ckb-IQ")]);
  const date = new Date("2026-09-30T13:05:00Z");
  const options = { dateStyle: "full", timeStyle: "short", timeZone: "UTC" };
  const formatted = dateTimeFormatter("ckb-IQ", options).format(date);

  assert.match(formatted, /ئەیلوول/);
  assert.match(formatted, /چوارشەممە/);
  assert.doesNotMatch(formatted, /September/);
  assert.equal(formatted, dateTimeFormatter("ckb", options).format(date));
});

test("preserves timestamps across time zones and daylight saving changes", () => {
  const cases = [
    ["Asia/Baghdad", "2026-09-30T22:15:30Z"],
    ["Asia/Kathmandu", "2026-12-31T20:15:30Z"],
    ["America/New_York", "2026-03-08T06:59:30Z"],
    ["America/New_York", "2026-03-08T07:01:30Z"],
    ["America/New_York", "2026-11-01T05:30:00Z"],
    ["America/New_York", "2026-11-01T06:30:00Z"],
    ["Europe/Istanbul", "2024-02-29T23:15:00Z"],
    ["Pacific/Chatham", "2026-09-30T23:15:00Z"],
  ];
  const fields = ["year", "month", "day", "hour", "minute", "second"];
  const selectFields = (parts) => Object.fromEntries(
    parts.filter(({ type }) => fields.includes(type)).map(({ type, value }) => [type, value]),
  );

  for (const [timeZone, iso] of cases) {
    const instant = new Date(iso);
    const options = {
      calendar: "gregory",
      numberingSystem: "latn",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      timeZone,
    };
    const actual = dateTimeFormatter("ckb", options).formatToParts(instant);
    const expected = new nativeDateTimeFormat("en-GB", options).formatToParts(instant);
    assert.deepEqual(selectFields(actual), selectFields(expected), `${timeZone}, ${iso}`);
  }
});

test("uses the runtime zone by default and leaves other locales native", () => {
  const zone = new nativeDateTimeFormat().resolvedOptions().timeZone;
  assert.equal(dateTimeFormatter("ckb").resolvedOptions().timeZone, zone);
  assert.equal(Intl.DateTimeFormat, nativeDateTimeFormat);

  const date = new Date("2026-09-30T13:05:00Z");
  const options = { dateStyle: "full", timeZone: "UTC" };
  for (const locale of ["en", "ar", "tr"]) {
    assert.equal(
      dateTimeFormatter(locale, options).format(date),
      new nativeDateTimeFormat(locale, options).format(date),
    );
  }
});

test("formats Sorani on runtimes whose native formatter falls back to English", (context) => {
  context.mock.method(Intl, "DateTimeFormat", function (locale, options) {
    return new nativeDateTimeFormat(String(locale).startsWith("ckb") ? "en-US" : locale, options);
  });

  const date = new Date("2026-09-30T13:05:00Z");
  const options = { dateStyle: "long", timeZone: "UTC" };
  assert.match(new Intl.DateTimeFormat("ckb", options).format(date), /September/);
  assert.match(dateTimeFormatter("ckb", options).format(date), /ئەیلوول/);
});

test("formats ranges across Sorani months and rejects an invalid zone", () => {
  const formatter = dateTimeFormatter("ckb", { dateStyle: "long", timeZone: "UTC" });
  const rendered = formatter.formatRange(
    new Date("2026-09-30T00:00:00Z"),
    new Date("2026-10-02T00:00:00Z"),
  );
  assert.match(rendered, /ئەیلوول/);
  assert.match(rendered, /تشرینی یەکەم/);
  assert.throws(() => dateTimeFormatter("ckb", { timeZone: "Invalid/Zone" }), RangeError);
});
