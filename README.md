# Sorani date and time formatting

Format Gregorian dates and times in Central Kurdish (Sorani, `ckb`) across JavaScript runtimes that may have different native locale data. This package uses the standalone FormatJS formatter for Sorani and leaves global `Intl` and `Date` methods untouched. Other locales use the runtime's native formatter.

## Install and test

Use Node.js 22 or later. From this directory, install the pinned dependency and run the tests.

```sh
npm ci
npm test
```

```js
import { dateTimeFormatter, prepareDateLocale } from "./src/index.js";

const locale = "ckb-IQ";
await prepareDateLocale(locale);

const formatter = dateTimeFormatter(locale, {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Baghdad",
});

console.log(formatter.format(new Date("2026-09-30T13:05:00Z")));
```

`prepareDateLocale(locale)` lazy-loads the bundled Sorani and time-zone data. Await it before creating a Sorani formatter. `dateTimeFormatter(locale, options)` supports the usual `Intl.DateTimeFormat` options and operations such as `format`, `formatToParts`, and `formatRange`. Specify an IANA time zone for deterministic output across machines. Without one, the formatter uses the runtime's current zone.

## Data and provenance

The formatter was extracted from the MY HEALTHBOOK localization layer. The bundled locale and time-zone datasets are from `@formatjs/intl-datetimeformat@7.8.0`. The upstream MIT license is preserved in `src/data/LICENSE.md`. The original resource paths and checksums are in `src/data/source.json`.

The bundled time-zone data covers transitions through 2100. Review the pinned dependency and its datasets together when updating them.

## License

The project code is licensed under the [MIT License](LICENSE). The bundled FormatJS data retains its [upstream MIT license](src/data/LICENSE.md).
