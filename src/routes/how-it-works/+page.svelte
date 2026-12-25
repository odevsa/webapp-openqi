<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import Button from '#lib/components/atoms/Button.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import TextLink from '#lib/components/atoms/TextLink.svelte';
	import ConfirmDialog from '#lib/components/molecules/ConfirmDialog.svelte';
	import SolvedExample from '#lib/components/molecules/SolvedExample.svelte';
	import NormalCurve from '#lib/components/organisms/NormalCurve.svelte';
	import { abilityGrid } from '#lib/domain/scoring/ability.ts';
	import { averageBand } from '#lib/domain/scoring/score-band.ts';
	import { displayedIqRange, toDisplayedScore } from '#lib/domain/scoring/score-display.ts';
	import {
		intervalWidth,
		iqMean,
		iqStandardDeviation,
		toScore
	} from '#lib/domain/scoring/score.ts';
	import {
		bankSize,
		estimatedMinutes,
		itemsPerSlot,
		levels,
		questionCount,
		sections
	} from '#lib/domain/test/blueprint.ts';
	import type { Example, Statements } from '#lib/domain/test/question-bank.ts';
	import { generalParameters } from '#lib/infrastructure/scoring/general-parameters.ts';
	import { environmentFor, eraseSavedTests } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { describeCurve } from '../describe-curve.ts';
	import { formatNumber } from '../format-number.ts';
	import { pageUrl } from '../navigation.ts';
	import { createTestMode } from '../test-mode.svelte.ts';
	import { references } from './references.ts';

	const testMode = createTestMode();
	let loaded = $state.raw<{ examples: Example[]; statements: Statements }>();
	let failed = $state(false);
	let confirming = $state(false);
	let erased = $state(false);

	const sampleScore = toDisplayedScore(toScore({ theta: 0.5, standardError: 0.3 }));
	const scale = { mean: iqMean, deviation: iqStandardDeviation };
	const parameters = [
		{
			label: m.how_parameter_discrimination(),
			value: formatNumber(generalParameters.discrimination, 2)
		},
		...levels.map((level) => ({
			label: m.how_parameter_difficulty({ level }),
			value: formatNumber(generalParameters.difficultyByLevel[level], 2)
		})),
		...sections.map(({ id }) => ({
			label: m.how_parameter_guessing({ section: m[`section_${id}`]() }),
			value: formatNumber(generalParameters.guessingBySection[id], 3)
		}))
	];
	const questionKinds = $derived(
		sections.map(({ id, slotCount, optionsPerQuestion }) => ({
			id,
			title: m[`section_${id}`](),
			description: `${m[`section_${id}_description`]()} ${m.how_section_size({
				questions: slotCount,
				bank: slotCount * itemsPerSlot,
				options: optionsPerQuestion
			})}`,
			example: loaded?.examples.find(({ section }) => section === id)
		}))
	);
	const optionLabel = (number: number) => m.option_number({ number });
	const limits = [
		m.how_limits_calibration(),
		m.how_limits_age(),
		m.how_limits_supervision(),
		m.how_limits_practice(),
		m.how_limits_answers()
	];
	const parts: { id: string; title: string; content: Snippet }[] = $derived([
		{ id: 'iq', title: m.how_iq_title(), content: iq },
		{ id: 'measures', title: m.how_measures_title(), content: measures },
		{ id: 'sections', title: m.how_sections_title(), content: kinds },
		{ id: 'draw', title: m.how_draw_title({ questions: questionCount }), content: draw },
		{ id: 'score', title: m.how_score_title(), content: score },
		{ id: 'read', title: m.how_read_title(), content: read },
		{ id: 'time', title: m.how_time_title(), content: time },
		{ id: 'limits', title: m.how_limits_title(), content: limitations },
		{ id: 'professional', title: m.how_professional_title(), content: professional },
		{ id: 'privacy', title: m.how_privacy_title(), content: privacy },
		{ id: 'references', title: m.how_references_title(), content: bibliography }
	]);

	async function loadExamples() {
		failed = false;
		const { questions } = environmentFor(page.url);
		try {
			const [examples, statements] = await Promise.all([
				questions.loadExamples(),
				questions.loadExampleStatements()
			]);
			loaded = { examples, statements };
		} catch {
			failed = true;
		}
	}

	onMount(loadExamples);

	function erase() {
		eraseSavedTests();
		confirming = false;
		erased = true;
	}
</script>

<svelte:head>
	<title>{m.how_title()} · {m.app_name()}</title>
	<meta name="description" content={m.how_description()} />
</svelte:head>

{#snippet iq()}
	<p>{m.how_iq_text({ ...scale, ...averageBand })}</p>
{/snippet}

{#snippet measures()}
	<p>{m.how_measures_yes()}</p>
	<p>{m.how_measures_no()}</p>
	<p>{m.how_screen_reader()}</p>
{/snippet}

{#snippet kinds()}
	<p>{m.how_sections_text()}</p>
	{#if failed}
		<div role="alert" class="space-y-3">
			<Notice tone="danger">{m.how_examples_error()}</Notice>
			<Button variant="secondary" onclick={loadExamples}>{m.try_again()}</Button>
		</div>
	{/if}
	{#each questionKinds as { id, title, description, example } (id)}
		{#if loaded && example}
			<SolvedExample
				{title}
				{description}
				headingLevel={3}
				{example}
				explanation={m[`example_${id}_explanation`]()}
				statements={loaded.statements}
				figureLabel={m.question_figure()}
				optionsLabel={m.options_label()}
				{optionLabel}
			/>
		{:else}
			<div class="space-y-1">
				<h3 class="font-semibold">{title}</h3>
				<p class="text-muted">{description}</p>
			</div>
		{/if}
	{/each}
{/snippet}

{#snippet draw()}
	<p>{m.how_draw_length({ questions: questionCount, ...estimatedMinutes })}</p>
	<p>{m.how_draw_text({ questions: questionCount, bank: bankSize, perSlot: itemsPerSlot })}</p>
{/snippet}

{#snippet formula(text: string)}
	<p class="rounded-control bg-highlight px-4 py-3 font-mono text-sm">{text}</p>
{/snippet}

{#snippet score()}
	<p>{m.how_score_model()}</p>
	<p>{m.how_score_estimate()}</p>
	<details class="rounded-panel border border-border bg-surface">
		<summary class="cursor-pointer px-4 py-3 font-medium sm:px-6">{m.how_formulas_title()}</summary>
		<div class="space-y-4 border-t border-border p-4 sm:p-6">
			<p>{m.how_formula_probability()}</p>
			{@render formula('P(θ) = c + (1 − c) / (1 + exp(−a × (θ − b)))')}
			<p>{m.how_formula_estimate(abilityGrid)}</p>
			<p>{m.how_formula_conversion()}</p>
			{@render formula(m.how_formula_iq(scale))}
			{@render formula(m.how_formula_interval({ ...scale, width: formatNumber(intervalWidth, 2) }))}
			<h3 class="font-semibold">{m.how_parameters_title()}</h3>
			<dl class="divide-y divide-border">
				{#each parameters as { label, value } (label)}
					<div class="flex justify-between gap-4 py-2">
						<dt class="text-muted">{label}</dt>
						<dd class="font-mono">{value}</dd>
					</div>
				{/each}
			</dl>
		</div>
	</details>
{/snippet}

{#snippet read()}
	<NormalCurve
		iq={sampleScore.iq}
		interval={sampleScore.interval}
		description={describeCurve(sampleScore, String(sampleScore.iq))}
	/>
	<p>
		{m.how_read_percentile({
			iq: sampleScore.iq,
			percentile: formatNumber(sampleScore.percentile, 0)
		})}
	</p>
	<p>{m.how_read_interval(sampleScore.interval)}</p>
	<p>{m.how_read_curve(displayedIqRange)}</p>
{/snippet}

{#snippet time()}
	<p>{m.how_time_text()}</p>
	<p>{m.how_time_warning()}</p>
{/snippet}

{#snippet limitations()}
	<ul class="list-disc space-y-2 pl-5">
		{#each limits as limit (limit)}<li>{limit}</li>{/each}
	</ul>
{/snippet}

{#snippet professional()}
	<p>{m.how_professional_text()}</p>
	<Notice>{m.disclaimer()}</Notice>
{/snippet}

{#snippet privacy()}
	<p>{m.how_privacy_text()}</p>
	<Button variant="secondary" onclick={() => (confirming = true)}>{m.how_erase()}</Button>
	<div role="status">
		{#if erased}<Notice tone="success">{m.how_erase_done()}</Notice>{/if}
	</div>
{/snippet}

{#snippet bibliography()}
	<p>{m.how_references_text()}</p>
	<ul class="space-y-3">
		{#each references as { citation, doi } (doi)}
			<li lang="en">
				{citation}
				<span class="break-words">
					<TextLink href={`https://doi.org/${doi}`} external>doi.org/{doi}</TextLink>
				</span>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="space-y-10 sm:space-y-14">
	<div class="max-w-2xl space-y-4">
		<h1 class="text-display text-balance">{m.how_title()}</h1>
		<p class="text-lg text-pretty text-muted">{m.how_description()}</p>
	</div>
	<div class="grid items-start gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
		<nav aria-labelledby="contents" class="space-y-3 lg:sticky lg:top-8">
			<h2 id="contents" class="font-semibold">{m.how_contents()}</h2>
			<ul class="space-y-2">
				{#each parts as { id, title } (id)}
					<li><TextLink href={`#${id}`}>{title}</TextLink></li>
				{/each}
			</ul>
		</nav>
		<div class="min-w-0 space-y-12">
			{#each parts as { id, title, content } (id)}
				<section aria-labelledby={id} class="space-y-4 text-pretty">
					<h2 {id} class="scroll-mt-6 text-2xl font-semibold text-balance">{title}</h2>
					{@render content()}
				</section>
			{/each}
			<Button href={pageUrl('/', testMode.active)}>{m.error_back_home()}</Button>
		</div>
	</div>
</div>

<ConfirmDialog
	title={m.how_erase_title()}
	description={m.how_erase_description()}
	confirmLabel={m.how_erase()}
	cancelLabel={m.cancel()}
	open={confirming}
	onconfirm={erase}
	oncancel={() => (confirming = false)}
/>
