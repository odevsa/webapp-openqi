/** Single registry of themes. The tokens of each one are in themes.css. */
export const themes = [
	{ id: 'light', colorScheme: 'light' },
	{ id: 'dark', colorScheme: 'dark' }
] as const;

export type ThemeId = (typeof themes)[number]['id'];

export const themeStorageKey = 'openqi.theme';

export function isThemeId(value: unknown): value is ThemeId {
	return themes.some((theme) => theme.id === value);
}
