<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { getResult, type TestResult } from '#lib/application/get-result.ts';
	import Button from '#lib/components/atoms/Button.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import ConfirmDialog from '#lib/components/molecules/ConfirmDialog.svelte';
	import MessagePanel from '#lib/components/molecules/MessagePanel.svelte';
	import FamousPeople from '#lib/components/organisms/FamousPeople.svelte';
	import NormalCurve from '#lib/components/organisms/NormalCurve.svelte';
	import ScoreSummary from '#lib/components/organisms/ScoreSummary.svelte';
	import { closestPeople } from '#lib/domain/scoring/famous-people.ts';
	import { averageBand, bandOf } from '#lib/domain/scoring/score-band.ts';
	import { displayedIqRange, toDisplayedScore } from '#lib/domain/scoring/score-display.ts';
	import { iqMean } from '#lib/domain/scoring/score.ts';
	import { loadFamousPeople } from '#lib/infrastructure/famous-people/file-famous-people.ts';
	import { bankFor, isTestMode } from '#lib/infrastructure/test/bank-files.ts';
	import { environmentFor } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { pageUrl } from '../navigation.ts';

	let result = $state.raw<TestResult>();
	let failed = $state(false);
	let confirming = $state(false);
	let content = $state<HTMLElement>();

	const shown = $derived(result && toDisplayedScore(result.score));

	const format = (value: number, digits: number) =>
		new Intl.NumberFormat(getLocale(), { maximumFractionDigits: digits }).format(value);

	const scoreText = $derived.by(() => {
		if (!shown) return '';
		if (shown.limit === 'orLess') return m.result_or_less({ iq: shown.iq });
		if (shown.limit === 'orMore') return m.result_or_more({ iq: shown.iq });
		return String(shown.iq);
	});
	/** Whole numbers read better in the sentence, except near the ends, where they would be 0 or 100. */
	const sentencePercentile = $derived.by(() => {
		if (!shown) return '';
		const isNearAnEnd = shown.percentile < 1 || shown.percentile > 99;
		return format(shown.percentile, isNearAnEnd ? 1 : 0);
	});

	/** Beyond the limits, the exact score is unknown, so nobody can be close to it. */
	const famousPeople = $derived(
		!shown || shown.limit ? [] : closestPeople(loadFamousPeople(getLocale()), shown.iq)
	);

	async function load() {
		failed = false;
		const { store, questions, score } = environmentFor(page.url);
		try {
			const found = await getResult(store, questions, score);
			if (!found) {
				await goto(pageUrl('/', isTestMode(page.url)), {
					replace: true,
					state: { message: 'noResult' }
				});
				return;
			}
			result = found;
			await tick();
			content?.querySelector('h1')?.focus();
		} catch {
			failed = true;
		}
	}

	onMount(load);

	async function redo() {
		environmentFor(page.url).store.clear();
		await goto(pageUrl('/test/', isTestMode(page.url)));
	}
</script>

<svelte:head>
	<title>{m.result_title_provisional()} · {m.app_name()}</title>
</svelte:head>

<div bind:this={content}>
	{#if failed}
		<MessagePanel title={m.result_error_title()} description={m.load_error_description()} urgent>
			<Button onclick={load}>{m.try_again()}</Button>
		</MessagePanel>
	{:else if !result || !shown}
		<div role="status"><MessagePanel title={m.result_calculating()} /></div>
	{:else}
		<div class="space-y-10">
			<div class="grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
				<ScoreSummary
					title={result.calibration === 'provisional'
						? m.result_title_provisional()
						: m.result_title_calibrated()}
					score={scoreText}
					sentence={m.result_sentence({ percentile: sentencePercentile })}
					details={[
						{ label: m.result_interval(), value: m.result_interval_value(shown.interval) },
						{ label: m.result_percentile(), value: format(shown.percentile, 1) }
					]}
				/>
				<NormalCurve
					iq={shown.iq}
					interval={shown.interval}
					description={m.curve_description({
						...displayedIqRange,
						...shown.interval,
						mean: iqMean,
						iq: scoreText,
						percentile: format(shown.percentile, 1)
					})}
				/>
			</div>
			<div class="space-y-3">
				{#if bankFor(page.url) === 'fictitious'}
					<Notice tone="warning">{m.result_fictitious()}</Notice>
				{/if}
				{#if result.suggestsGuessing}<Notice tone="warning">{m.result_guessing()}</Notice>{/if}
				{#if result.calibration === 'provisional'}
					<Notice tone="warning">{m.result_provisional()}</Notice>
				{/if}
				<Notice>{m.disclaimer()}</Notice>
			</div>
			<div class="grid gap-8 text-pretty md:grid-cols-3">
				<section class="space-y-2">
					<h2 class="font-semibold">{m.band_title()}</h2>
					<p>{m[`band_${bandOf(shown.iq)}`]()}</p>
					<p class="text-muted">{m.band_context(averageBand)}</p>
				</section>
				<section class="space-y-2">
					<h2 class="font-semibold">{m.factors_title()}</h2>
					<p class="text-muted">{m.factors_description()}</p>
				</section>
				<section class="space-y-2">
					<h2 class="font-semibold">{m.limits_title()}</h2>
					<p class="text-muted">{m.limits_description()}</p>
				</section>
			</div>
			{#if famousPeople.length > 0}
				<FamousPeople
					title={m.famous_title()}
					description={m.famous_description()}
					people={famousPeople.map(({ name, iq, type, scale, source }) => ({
						name,
						iq: m.famous_iq({ iq }),
						kind: m[`famous_type_${type}`](),
						scale,
						source: { label: m.famous_source({ title: source.title }), url: source.url }
					}))}
				/>
			{/if}
			<Button variant="secondary" onclick={() => (confirming = true)}>{m.result_redo()}</Button>
		</div>
	{/if}
</div>

<ConfirmDialog
	title={m.redo_title()}
	description={m.redo_description()}
	confirmLabel={m.result_redo()}
	cancelLabel={m.cancel()}
	open={confirming}
	onconfirm={redo}
	oncancel={() => (confirming = false)}
/>
