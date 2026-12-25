<script lang="ts">
	interface Props {
		label: string;
		links: readonly { locale: string; href: string; current: boolean }[];
	}

	let { label, links }: Props = $props();

	/** Each language is written in its own language, so its speakers recognize it. */
	const nameOf = (locale: string) =>
		new Intl.DisplayNames([locale], { type: 'language', languageDisplay: 'standard' }).of(
			new Intl.Locale(locale).language
		);
</script>

<nav aria-label={label}>
	<ul class="-ml-2 flex gap-1 text-sm">
		{#each links as { locale, href, current } (locale)}
			<li>
				<!-- A full load applies the new language to the whole document. -->
				<a
					{href}
					hreflang={locale}
					lang={locale}
					aria-current={current ? 'true' : undefined}
					data-sveltekit-reload
					class={[
						'inline-flex min-h-11 items-center px-2 capitalize underline-offset-4 transition-colors hover:text-primary',
						current ? 'font-medium text-foreground underline' : 'text-muted'
					]}
				>
					{nameOf(locale)}
				</a>
			</li>
		{/each}
	</ul>
</nav>
