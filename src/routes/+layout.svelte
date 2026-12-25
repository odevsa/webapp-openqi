<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Path } from '$app/types';
	import logo from '#lib/assets/logo.svg';
	import Button from '#lib/components/atoms/Button.svelte';
	import Icon from '#lib/components/atoms/Icon.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import ConfirmDialog from '#lib/components/molecules/ConfirmDialog.svelte';
	import SettingsDialog from '#lib/components/organisms/SettingsDialog.svelte';
	import SiteHeader from '#lib/components/organisms/SiteHeader.svelte';
	import PageTemplate from '#lib/components/templates/PageTemplate.svelte';
	import { usesFictitiousItems } from '#lib/infrastructure/config/build-mode.ts';
	import { automatic } from '#lib/infrastructure/preferences/boot-script.ts';
	import {
		chooseLocale,
		chooseTheme,
		readLocalePreference,
		readThemePreference,
		type LocalePreference,
		type ThemePreference
	} from '#lib/infrastructure/preferences/preferences.ts';
	import { eraseSavedTests } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { baseLocale, locales, localizeHref, type Locale } from '#lib/paraglide/runtime.js';
	import { themes } from '#lib/styles/themes.ts';
	import '#lib/styles/app.css';
	import type { LayoutProps } from './$types';
	import { pageUrl } from './navigation.ts';
	import { createTestMode } from './test-mode.svelte.ts';

	let { children }: LayoutProps = $props();

	const testMode = createTestMode();
	let settingsOpen = $state(false);
	let confirmingErasure = $state(false);
	let localePreference = $state<LocalePreference>(automatic);
	let themePreference = $state<ThemePreference>(automatic);

	const urlOf = (locale: Locale = baseLocale) =>
		resolve(localizeHref(page.url.pathname, { locale }) as Path);

	/** Each language is written in itself, so its speakers recognize it. */
	function nameOf(locale: Locale): string {
		const { language } = new Intl.Locale(locale);
		const name = new Intl.DisplayNames([locale], { type: 'language' }).of(language) ?? locale;
		return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
	}

	const languageOptions = [
		{ value: automatic, label: m.language_auto() },
		...locales.map((locale) => ({ value: locale, label: nameOf(locale) }))
	] as const;
	const themeOptions = [
		{ value: automatic, label: m.theme_auto() },
		...themes.map(({ id }) => ({ value: id, label: m[`theme_${id}`]() }))
	] as const;

	function openSettings() {
		localePreference = readLocalePreference();
		themePreference = readThemePreference();
		settingsOpen = true;
	}

	function handleThemeChange(preference: ThemePreference) {
		themePreference = preference;
		chooseTheme(preference);
	}

	function handleLocaleChange(preference: LocalePreference) {
		localePreference = preference;
		chooseLocale(preference, urlOf);
	}

	/** Leaves the current page, which could save again the test that it shows. */
	async function eraseTests() {
		eraseSavedTests();
		confirmingErasure = false;
		settingsOpen = false;
		await goto(pageUrl('/', testMode.active), { state: { message: 'testsErased' } });
	}
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={logo} />
	{#each locales as locale (locale)}
		<link rel="alternate" hreflang={locale} href={urlOf(locale)} />
	{/each}
</svelte:head>

{#snippet fictitiousItemsNotice()}
	<Notice tone="warning">
		{testMode.active ? m.test_mode_notice() : m.preview_notice()}
	</Notice>
{/snippet}

<PageTemplate
	skipLabel={m.skip_to_content()}
	notice={usesFictitiousItems || testMode.active ? fictitiousItemsNotice : undefined}
>
	{#snippet header()}
		<SiteHeader name={m.app_name()} {logo} homeHref={pageUrl('/', testMode.active)}>
			{#snippet controls()}
				<Button variant="ghost" iconLabel={m.settings_title()} onclick={openSettings}>
					<Icon name="settings" />
				</Button>
			{/snippet}
		</SiteHeader>
	{/snippet}
	{@render children()}
</PageTemplate>

<SettingsDialog
	title={m.settings_title()}
	closeLabel={m.settings_close()}
	open={settingsOpen}
	onclose={() => (settingsOpen = false)}
	language={{
		label: m.language_label(),
		value: localePreference,
		options: languageOptions,
		onchange: handleLocaleChange
	}}
	theme={{
		label: m.theme_label(),
		value: themePreference,
		options: themeOptions,
		onchange: handleThemeChange
	}}
	eraseLabel={m.settings_erase()}
	onerase={() => (confirmingErasure = true)}
/>

<ConfirmDialog
	title={m.settings_erase_title()}
	description={m.settings_erase_description()}
	confirmLabel={m.settings_erase()}
	cancelLabel={m.cancel()}
	open={confirmingErasure}
	onconfirm={eraseTests}
	oncancel={() => (confirmingErasure = false)}
/>
