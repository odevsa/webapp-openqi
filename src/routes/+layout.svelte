<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Path } from '$app/types';
	import favicon from '#lib/assets/favicon.svg';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import Select from '#lib/components/atoms/Select.svelte';
	import LanguageLinks from '#lib/components/molecules/LanguageLinks.svelte';
	import SiteHeader from '#lib/components/organisms/SiteHeader.svelte';
	import PageTemplate from '#lib/components/templates/PageTemplate.svelte';
	import { usesFictitiousItems } from '#lib/infrastructure/config/build-mode.ts';
	import { chooseTheme, readDocumentTheme } from '#lib/infrastructure/theme/document-theme.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale, locales, localizeHref } from '#lib/paraglide/runtime.js';
	import { themes, type ThemeId } from '#lib/styles/themes.ts';
	import '#lib/styles/app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let theme = $state<ThemeId>();
	onMount(() => {
		theme = readDocumentTheme();
	});

	const themeOptions = themes.map(({ id }) => ({ value: id, label: m[`theme_${id}`]() }));
	const languageLinks = $derived(
		locales.map((locale) => ({
			locale,
			href: resolve(localizeHref(page.url.pathname, { locale }) as Path),
			current: locale === getLocale()
		}))
	);

	function handleThemeChange(id: ThemeId) {
		theme = id;
		chooseTheme(id);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#snippet fictitiousItemsNotice()}
	<Notice tone="warning">{m.preview_notice()}</Notice>
{/snippet}

<PageTemplate
	skipLabel={m.skip_to_content()}
	notice={usesFictitiousItems ? fictitiousItemsNotice : undefined}
>
	{#snippet header()}
		<SiteHeader name={m.app_name()} homeHref={resolve(localizeHref('/') as Path)}>
			{#snippet controls()}
				<LanguageLinks label={m.language_label()} links={languageLinks} />
				<Select
					label={m.theme_label()}
					options={themeOptions}
					value={theme}
					compact
					onchange={handleThemeChange}
				/>
			{/snippet}
		</SiteHeader>
	{/snippet}
	{@render children()}
</PageTemplate>
