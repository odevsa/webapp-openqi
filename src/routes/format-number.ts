import { getLocale } from '#lib/paraglide/runtime.js';

/** Writes a number in the current language. */
export const formatNumber = (value: number, maximumFractionDigits: number) =>
	new Intl.NumberFormat(getLocale(), { maximumFractionDigits }).format(value);
