import { isLocale, type Locale } from '#lib/paraglide/runtime.js';
import { isThemeId, type ThemeId } from '#lib/styles/themes.ts';
import { automatic, storageKeys, themeChangeEvent } from './boot-script.ts';

export type Automatic = typeof automatic;
export type ThemePreference = ThemeId | Automatic;
export type LocalePreference = Locale | Automatic;

/** Browsers may block storage; a preference is then valid only until the page reloads. */
function readItem(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function writePreference(key: string, value: string): void {
	try {
		if (value === automatic) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		// Nothing to undo: the choice still applies to the open page.
	}
}

export function readThemePreference(): ThemePreference {
	const saved = readItem(storageKeys.theme);
	return isThemeId(saved) ? saved : automatic;
}

export function chooseTheme(preference: ThemePreference): void {
	writePreference(storageKeys.theme, preference);
	dispatchEvent(new CustomEvent(themeChangeEvent, { detail: preference }));
}

export function readLocalePreference(): LocalePreference {
	const saved = readItem(storageKeys.locale);
	return isLocale(saved) ? saved : automatic;
}

/**
 * Saves the language and opens the page in it. For the automatic choice, `urls.base` lets the
 * boot script pick the language of the system.
 */
export function chooseLocale(
	preference: LocalePreference,
	urlOf: (locale?: Locale) => string
): void {
	writePreference(storageKeys.locale, preference);
	const url = new URL(preference === automatic ? urlOf() : urlOf(preference), location.href);
	url.search = location.search;
	url.hash = location.hash;
	if (url.href === location.href) location.reload();
	else location.assign(url);
}
