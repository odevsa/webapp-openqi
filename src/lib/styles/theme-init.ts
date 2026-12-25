import { themes, themeStorageKey } from './themes.ts';

/**
 * Runs inline before the first paint, so the wrong theme never flashes. The saved choice wins;
 * without one, the system preference decides. Its hash is allowed in the content security policy.
 */
export const themeInitScript = `(() => {
	const themes = ${JSON.stringify(themes)};
	let saved = null;
	try { saved = localStorage.getItem(${JSON.stringify(themeStorageKey)}); } catch { /* blocked storage */ }
	const scheme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	const theme = themes.find(({ id }) => id === saved) ?? themes.find(({ colorScheme }) => colorScheme === scheme);
	document.documentElement.dataset.theme = theme.id;
})()`;
