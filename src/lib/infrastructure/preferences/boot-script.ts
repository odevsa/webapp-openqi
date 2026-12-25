import inlang from '../../../../project.inlang/settings.json' with { type: 'json' };
import { themes } from '../../styles/themes.ts';

export const automatic = 'auto';
export const storageKeys = { theme: 'openqi.theme', locale: 'openqi.locale' };
export const themeChangeEvent = 'openqi:theme';

const config = JSON.stringify({
	themes,
	locales: inlang.locales,
	baseLocale: inlang.baseLocale,
	storageKeys,
	themeChangeEvent
});

/**
 * Runs inline before the first paint and is the only implementation of the automatic theme and
 * language (ADR 0009). Its hash is allowed in the content security policy.
 */
export const bootScript = `(() => {
	const { themes, locales, baseLocale, storageKeys, themeChangeEvent } = ${config};
	const root = document.documentElement;
	const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };

	const dark = matchMedia('(prefers-color-scheme: dark)');
	let chosenTheme = read(storageKeys.theme);
	const applyTheme = () => {
		const scheme = dark.matches ? 'dark' : 'light';
		const theme = themes.find(({ id }) => id === chosenTheme) ?? themes.find(({ colorScheme }) => colorScheme === scheme);
		root.dataset.theme = theme.id;
	};
	applyTheme();
	dark.addEventListener('change', applyTheme);
	addEventListener(themeChangeEvent, ({ detail }) => { chosenTheme = detail; applyTheme(); });

	const languageOf = (tag) => tag.toLowerCase().split('-')[0];
	const supported = (tag) =>
		locales.find((locale) => locale.toLowerCase() === tag.toLowerCase()) ??
		locales.find((locale) => languageOf(locale) === languageOf(tag));
	const chosenLocale = locales.find((locale) => locale === read(storageKeys.locale));
	const systemLocale = navigator.languages.map(supported).find(Boolean) ?? baseLocale;
	const wanted = chosenLocale ?? (root.lang === baseLocale ? systemLocale : root.lang);
	const alternate = wanted !== root.lang && document.querySelector('link[rel="alternate"][hreflang="' + wanted + '"]');
	if (alternate) location.replace(alternate.href + location.search + location.hash);
})()`;
