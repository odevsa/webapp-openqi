import { isThemeId, themeStorageKey, type ThemeId } from '#lib/styles/themes.ts';

/** The theme applied to the page by theme-init before the first paint. */
export function readDocumentTheme(): ThemeId | undefined {
	const theme = document.documentElement.dataset.theme;
	return isThemeId(theme) ? theme : undefined;
}

/** Applies the theme and tries to remember it. Returns false when the browser blocks storage. */
export function chooseTheme(theme: ThemeId): boolean {
	document.documentElement.dataset.theme = theme;
	try {
		localStorage.setItem(themeStorageKey, theme);
		return true;
	} catch {
		return false;
	}
}
