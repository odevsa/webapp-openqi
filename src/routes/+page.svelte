<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { findSavedTest } from '#lib/application/take-test.ts';
	import Button from '#lib/components/atoms/Button.svelte';
	import Notice from '#lib/components/atoms/Notice.svelte';
	import ConfirmDialog from '#lib/components/molecules/ConfirmDialog.svelte';
	import { estimatedMinutes, questionCount } from '#lib/domain/test/blueprint.ts';
	import { environmentFor } from '#lib/infrastructure/test/environment.ts';
	import { m } from '#lib/paraglide/messages.js';
	import { pageUrl } from './navigation.ts';
	import { createTestMode } from './test-mode.svelte.ts';

	const testMode = createTestMode();
	let saved = $state<ReturnType<typeof findSavedTest>>('none');
	let canSave = $state(true);
	let confirming = $state(false);

	// The data can also be erased with this page open.
	afterNavigate(() => {
		const { store } = environmentFor(page.url);
		saved = findSavedTest(store);
		canSave = store.isPersistent;
	});

	const testUrl = $derived(pageUrl('/test/', testMode.active));
	const facts = [
		m.home_fact_size({ questions: questionCount, ...estimatedMinutes }),
		m.home_fact_place(),
		m.home_fact_adults(),
		m.home_fact_estimate(),
		m.home_fact_screen_reader()
	];

	async function restart() {
		environmentFor(page.url).store.clear();
		await goto(testUrl);
	}
</script>

<svelte:head>
	<title>{m.app_name()}</title>
	<meta name="description" content={m.home_description()} />
</svelte:head>

<div class="grid gap-10 py-4 sm:py-8 lg:grid-cols-[3fr_2fr] lg:gap-16">
	<div class="space-y-6">
		<h1 class="text-display text-balance">{m.home_title()}</h1>
		<p class="text-lg text-pretty text-muted">{m.home_description()}</p>
		{#if page.state.message === 'noResult'}<Notice>{m.no_result()}</Notice>{/if}
		<div aria-live="polite" class="empty:hidden">
			{#if page.state.message === 'testsErased'}
				<Notice tone="success">{m.settings_erase_done()}</Notice>
			{/if}
		</div>
		{#if saved === 'discarded'}<Notice tone="warning">{m.saved_discarded()}</Notice>{/if}
		{#if !canSave}<Notice tone="warning">{m.storage_blocked()}</Notice>{/if}
		{#if saved === 'inProgress'}<p class="font-medium">{m.home_in_progress()}</p>{/if}
		{#if saved === 'finished'}<p class="font-medium">{m.home_finished()}</p>{/if}
		<div class="flex flex-wrap gap-3">
			{#if saved === 'inProgress'}
				<Button href={testUrl}>{m.home_continue()}</Button>
				<Button variant="secondary" onclick={() => (confirming = true)}>{m.home_restart()}</Button>
			{:else if saved === 'finished'}
				<Button href={pageUrl('/result/', testMode.active)}>{m.home_see_result()}</Button>
			{:else}
				<Button href={testUrl}>{m.home_start()}</Button>
			{/if}
			<Button variant="ghost" href={pageUrl('/how-it-works/', testMode.active)}>
				{m.how_title()}
			</Button>
		</div>
		<p class="text-sm text-muted">{m.home_privacy()}</p>
	</div>
	<section class="space-y-4 self-start rounded-panel border border-border bg-surface p-5 sm:p-6">
		<h2 class="font-semibold">{m.home_facts_title()}</h2>
		<ul class="divide-y divide-border text-pretty text-muted">
			{#each facts as fact (fact)}<li class="py-3 first:pt-0 last:pb-0">{fact}</li>{/each}
		</ul>
	</section>
</div>

<ConfirmDialog
	title={m.restart_title()}
	description={m.restart_description()}
	confirmLabel={m.restart_confirm()}
	cancelLabel={m.cancel()}
	open={confirming}
	onconfirm={restart}
	oncancel={() => (confirming = false)}
/>
