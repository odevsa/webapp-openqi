import { resolve } from '$app/paths';
import type { Path } from '$app/types';
import { testModeParameter } from '#lib/infrastructure/test/bank-files.ts';
import { localizeHref } from '#lib/paraglide/runtime.js';

/** Address of a page in the current language. It keeps the test mode. */
export function pageUrl(
	path: '/' | '/test/' | '/result/' | '/how-it-works/',
	testMode: boolean
): string {
	const url = resolve(localizeHref(path) as Path);
	return testMode ? `${url}?${testModeParameter}` : url;
}
