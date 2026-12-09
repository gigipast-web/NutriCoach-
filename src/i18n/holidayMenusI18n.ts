import { Language } from './translations.ts';
import { HOLIDAY_WEST, type HolidayLocalePack } from './holidayMenusWest.ts';
import { HOLIDAY_NORDIC_EAST } from './holidayMenusNordicEast.ts';
import { HOLIDAY_GLOBAL } from './holidayMenusGlobal.ts';

export type { HolidayLocalePack, HolidayQuickMealItem, HolidayMenusUiStrings } from './holidayMenusWest.ts';

export const HOLIDAY_MENUS_BY_LANG: Record<Language, HolidayLocalePack> = {
  fr: HOLIDAY_WEST.fr,
  en: HOLIDAY_WEST.en,
  es: HOLIDAY_WEST.es,
  de: HOLIDAY_WEST.de,
  it: HOLIDAY_WEST.it,
  pt: HOLIDAY_WEST.pt,
  nl: HOLIDAY_WEST.nl,
  pl: HOLIDAY_NORDIC_EAST.pl,
  no: HOLIDAY_NORDIC_EAST.no,
  sv: HOLIDAY_NORDIC_EAST.sv,
  da: HOLIDAY_NORDIC_EAST.da,
  fi: HOLIDAY_NORDIC_EAST.fi,
  ru: HOLIDAY_NORDIC_EAST.ru,
  uk: HOLIDAY_NORDIC_EAST.uk,
  ja: HOLIDAY_GLOBAL.ja,
  zh: HOLIDAY_GLOBAL.zh,
  ar: HOLIDAY_GLOBAL.ar,
  tr: HOLIDAY_GLOBAL.tr,
  el: HOLIDAY_GLOBAL.el,
  cs: HOLIDAY_GLOBAL.cs,
  ro: HOLIDAY_GLOBAL.ro,
};

export function getHolidayPack(lang: string): HolidayLocalePack {
  return HOLIDAY_MENUS_BY_LANG[lang as Language] || HOLIDAY_MENUS_BY_LANG.en;
}
