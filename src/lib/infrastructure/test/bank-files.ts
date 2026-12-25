import { asset } from '$app/paths';
import type { AssetPath } from '$app/types';
import { usesFictitiousItems } from '#lib/infrastructure/config/build-mode.ts';

export const bankIds = ['real', 'fictitious'] as const;
export type BankId = (typeof bankIds)[number];

/** The part of a URL that chooses the bank. SvelteKit gives a read-only URL. */
export interface PageUrl {
	searchParams: Pick<URLSearchParams, 'has'>;
}

/** Query parameter that opens the app with the fictitious bank (ADR 0007). */
export const testModeParameter = 'test';

export const isTestMode = (url: PageUrl) => url.searchParams.has(testModeParameter);

export const bankFor = (url: PageUrl): BankId =>
	usesFictitiousItems || isTestMode(url) ? 'fictitious' : 'real';

export const bankFileUrl = (path: string) =>
	new URL(asset(`banks/${path}` as AssetPath), location.href).href;

export class DownloadError extends Error {
	override name = 'DownloadError';
}
