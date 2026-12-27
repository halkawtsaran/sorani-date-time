import { DateTimeFormat } from "@formatjs/intl-datetimeformat";
import sorani from "./data/ckb.json" with { type: "json" };
import timeZones from "./data/time-zones.json" with { type: "json" };

DateTimeFormat.__addLocaleData(sorani);
DateTimeFormat.__addTZData(timeZones);

export { DateTimeFormat as SoraniDateTimeFormat };
