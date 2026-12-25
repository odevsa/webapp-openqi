<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { getResult, type TestResult } from '#lib/application/get-result.ts';
	import logo from '#lib/assets/logo.svg';
	import Button from '#lib/components/atoms/Button.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import ConfirmDialog from '#lib/components/molecules/ConfirmDialog.svelte';
	import Dialog from '#lib/components/molecules/Dialog.svelte';
	import MessagePanel from '#lib/components/molecules/MessagePanel.svelte';
	import FamousPeople from '#lib/components/organisms/FamousPeople.svelte';
	import NormalCurve from '#lib/components/organisms/NormalCurve.svelte';
	import ResultCard from '#lib/components/organisms/ResultCard.svelte';
	import ScoreSummary from '#lib/components/organisms/ScoreSummary.svelte';
	import { closestPeople } from '#lib/domain/scoring/famous-people.ts';
	import { averageBand, bandOf } from '#lib/domain/scoring/score-band.ts';
	import { toDisplayedScore } from '#lib/domain/scoring/score-display.ts';
	import { loadFamousPeople } from '#lib/infrastructure/famous-people/file-famous-people.ts';
	import {
		canShareFile,
		downloadFile,
		shareFile
	} from '#lib/infrastructure/sharing/browser-file-sharing.ts';
	import { bankFor, isTestMode } from '#lib/infrastructure/test/bank-files.ts';
	import { environmentFor } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { describeCurve } from '../describe-curve.ts';
	import { formatNumber } from '../format-number.ts';
	import { pageUrl } from '../navigation.ts';

	let result = $state.raw<TestResult>();
	let failed = $state(false);
	let confirming = $state(false);
	let content = $state<HTMLElement>();
	let sharing = $state(false);
	let cardFile = $state.raw<File>();
	let sharingError = $state('');
	const canShare = $derived(cardFile !== undefined && canShareFile(cardFile));

	const shown = $derived(result && toDisplayedScore(result.score));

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
		return formatNumber(shown.percentile, isNearAnEnd ? 1 : 0);
	});

	const title = $derived(
		result?.calibration === 'calibrated'
			? m.result_title_calibrated()
			: m.result_title_provisional()
	);
	const sentence = $derived(m.result_sentence({ percentile: sentencePercentile }));
	const isFictitious = $derived(bankFor(page.url) === 'fictitious');
	const card = $derived(
		shown && {
			appName: m.app_name(),
			logo,
			title,
			score: scoreText,
			sentence,
			intervalText: `${m.result_interval()}: ${m.result_interval_value(shown.interval)}`,
			disclaimer: m.share_card_disclaimer(),
			domain: page.url.host,
			warning: isFictitious ? m.result_fictitious() : undefined,
			iq: shown.iq,
			interval: shown.interval,
			curveDescription: describeCurve(shown, scoreText)
		}
	);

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

	function openSharing() {
		cardFile = undefined;
		sharingError = '';
		sharing = true;
	}

	/** The file is ready before the click, because browsers refuse to share after a wait. */
	function keepCard(image: Blob) {
		cardFile = new File([image], `${m.share_file_name()}.png`, { type: image.type });
	}

	function download() {
		if (cardFile) downloadFile(cardFile);
	}

	async function share() {
		if (!cardFile) return;
		sharingError = '';
		if ((await shareFile(cardFile)) === 'failed') sharingError = m.share_failed();
	}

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
					{title}
					score={scoreText}
					{sentence}
					details={[
						{ label: m.result_interval(), value: m.result_interval_value(shown.interval) },
						{ label: m.result_percentile(), value: formatNumber(shown.percentile, 1) }
					]}
				>
					{#snippet actions()}
						<Button onclick={openSharing}>{m.share_title()}</Button>
					{/snippet}
				</ScoreSummary>
				<NormalCurve
					iq={shown.iq}
					interval={shown.interval}
					description={describeCurve(shown, scoreText)}
				/>
			</div>
			<div class="space-y-3">
				{#if isFictitious}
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
			<div class="flex flex-wrap gap-3">
				<Button variant="secondary" onclick={() => (confirming = true)}>{m.result_redo()}</Button>
				<Button variant="ghost" href={pageUrl('/how-it-works/', isTestMode(page.url))}>
					{m.how_title()}
				</Button>
			</div>
		</div>
	{/if}
</div>

<Dialog
	title={m.share_title()}
	closeLabel={m.share_close()}
	open={sharing}
	onclose={() => (sharing = false)}
>
	{#if sharing && card}
		<div class="space-y-4">
			<ResultCard
				content={card}
				onrender={keepCard}
				onerror={() => (sharingError = m.share_card_failed())}
			/>
			<p class="text-sm text-muted">{m.share_hint()}</p>
			<div aria-live="polite">
				{#if sharingError}<Notice tone="danger">{sharingError}</Notice>{/if}
			</div>
			<div class="flex flex-wrap gap-3">
				{#if canShare}
					<Button onclick={share}>{m.share_action()}</Button>
				{/if}
				<Button variant="secondary" disabled={!cardFile} onclick={download}>
					{m.share_download()}
				</Button>
			</div>
		</div>
	{/if}
</Dialog>

<ConfirmDialog
	title={m.redo_title()}
	description={m.redo_description()}
	confirmLabel={m.result_redo()}
	cancelLabel={m.cancel()}
	open={confirming}
	onconfirm={redo}
	oncancel={() => (confirming = false)}
/>
