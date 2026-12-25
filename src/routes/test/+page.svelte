<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { openTest, saveProgress, type OpenedTest } from '#lib/application/take-test.ts';
	import Button from '#lib/components/atoms/Button.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import Skeleton from '#lib/components/atoms/Skeleton.svelte';
	import MessagePanel from '#lib/components/molecules/MessagePanel.svelte';
	import QuestionPanel from '#lib/components/organisms/QuestionPanel.svelte';
	import SectionIntro from '#lib/components/organisms/SectionIntro.svelte';
	import { questionCount, sections } from '#lib/domain/test/blueprint.ts';
	import type { Example, Statements } from '#lib/domain/test/question-bank.ts';
	import * as transitions from '#lib/domain/test/session.ts';
	import type { TestSession } from '#lib/domain/test/session.ts';
	import { isTestMode } from '#lib/infrastructure/test/bank-files.ts';
	import { environmentFor } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { pageUrl } from '../navigation.ts';

	interface Loaded extends Pick<OpenedTest, 'bank' | 'discarded'> {
		statements: Statements;
		examples: Example[];
	}

	let loaded = $state.raw<Loaded>();
	let session = $state.raw<TestSession>();
	let failed = $state(false);
	let canSave = $state(true);
	let content = $state<HTMLElement>();
	let shownAt = 0;

	const section = $derived(session && sections[session.section]);
	const example = $derived(loaded?.examples.find((candidate) => candidate.section === section?.id));
	const item = $derived.by(() => {
		if (!loaded || session?.phase !== 'questions') return undefined;
		const id = transitions.currentItemId(session);
		return loaded.bank.sections
			.flatMap((bankSection) => bankSection.slots[session!.position - sectionStart] ?? [])
			.find((candidate) => candidate.id === id);
	});
	const sectionStart = $derived(session ? transitions.sectionRange(session.section).start : 0);

	const optionLabel = (number: number) => m.option_number({ number });

	async function load() {
		failed = false;
		const { store, questions } = environmentFor(page.url);
		try {
			const [opened, statements, examples] = await Promise.all([
				openTest(store, questions, Math.random),
				questions.loadStatements(),
				questions.loadExamples()
			]);
			loaded = { ...opened, statements, examples };
			canSave = store.isPersistent;
			await show(opened.session);
		} catch {
			failed = true;
		}
	}

	onMount(load);

	/** Saves and shows a new state, and moves the focus to its title. */
	async function show(next: TestSession) {
		session = next;
		saveProgress(environmentFor(page.url).store, next);
		shownAt = performance.now();
		if (next.phase === 'finished') {
			await goto(pageUrl('/result/', isTestMode(page.url)), { replace: true });
			return;
		}
		await tick();
		scrollTo({ top: 0 });
		content?.querySelector('h1')?.focus();
	}

	/** Adds the time since the last change to the question on the screen. */
	function timed(current: TestSession): TestSession {
		const now = performance.now();
		const spent = transitions.spendTime(current, now - shownAt);
		shownAt = now;
		return spent;
	}

	function handleAnswer(optionId: string) {
		if (!session) return;
		session = transitions.answer(timed(session), optionId);
		saveProgress(environmentFor(page.url).store, session);
	}
</script>

<svelte:head>
	<title>{m.test_title()} · {m.app_name()}</title>
</svelte:head>

<div bind:this={content} class="space-y-6">
	{#if loaded?.discarded}<Notice tone="warning">{m.saved_discarded()}</Notice>{/if}
	{#if !canSave}<Notice tone="warning">{m.storage_blocked()}</Notice>{/if}

	{#if failed}
		<MessagePanel title={m.load_error_title()} description={m.load_error_description()} urgent>
			<Button onclick={load}>{m.try_again()}</Button>
		</MessagePanel>
	{:else if !loaded || !session || !section || !example || session.phase === 'finished'}
		<Skeleton label={m.loading()} />
	{:else if session.phase === 'instructions'}
		<SectionIntro
			progress={`${m.section_progress({ section: session.section + 1, total: sections.length })} · ${m.section_size({ questions: section.slotCount })}`}
			title={m[`section_${section.id}`]()}
			description={m[`section_${section.id}_description`]()}
			advice={m.section_guess()}
			exampleTitle={m.example_title()}
			{example}
			explanation={m[`example_${section.id}_explanation`]()}
			statements={loaded.statements}
			figureLabel={m.question_figure()}
			optionsLabel={m.options_label()}
			{optionLabel}
			startLabel={m.section_start()}
			onstart={() => session && show(transitions.startSection(session))}
		/>
	{:else if session.phase === 'transition'}
		<MessagePanel
			title={m.transition_title({ section: session.section + 1, total: sections.length })}
			description={m.transition_description()}
		>
			<Button onclick={() => session && show(transitions.openNextSection(session))}>
				{m.transition_continue()}
			</Button>
		</MessagePanel>
	{:else if item}
		{#key item.id}
			<QuestionPanel
				title={m.question_number({ number: session.position + 1, total: questionCount })}
				sectionName={m[`section_${section.id}`]()}
				progress={{ value: session.position, max: questionCount }}
				{item}
				statements={loaded.statements}
				answer={session.answers[item.id]}
				figureLabel={m.question_figure()}
				optionsLabel={m.options_label()}
				{optionLabel}
				backLabel={m.question_back()}
				nextLabel={transitions.isLastOfSection(session)
					? m.question_finish_section()
					: m.question_next()}
				hint={transitions.isLastOfSection(session) ? m.question_finish_hint() : undefined}
				canGoBack={!transitions.isFirstOfSection(session)}
				onanswer={handleAnswer}
				onback={() => session && show(transitions.goBack(timed(session)))}
				onnext={() => session && show(transitions.goForward(timed(session)))}
			/>
		{/key}
	{/if}
</div>
