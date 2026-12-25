import { onMount } from 'svelte';
import { page } from '$app/state';
import { isTestMode } from '#lib/infrastructure/test/bank-files.ts';

/**
 * Whether the address asks for the fictitious bank. The prerendered page does not know the query,
 * so the value is false until the page is mounted.
 */
export function createTestMode() {
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	return {
		get active() {
			return mounted && isTestMode(page.url);
		}
	};
}
