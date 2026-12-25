import { afterEach, describe, expect, it, vi } from 'vitest';
import { canShareFile, shareFile } from './browser-file-sharing.ts';

const file = new File(['image'], 'result.png', { type: 'image/png' });

afterEach(() => vi.unstubAllGlobals());

describe('canShareFile', () => {
	it.each([true, false])('asks the browser about the file: %s', (supported) => {
		const canShare = vi.fn(() => supported);
		vi.stubGlobal('navigator', { canShare });
		expect(canShareFile(file)).toBe(supported);
		expect(canShare).toHaveBeenCalledWith({ files: [file] });
	});

	it('is false without support for sharing', () => {
		vi.stubGlobal('navigator', {});
		expect(canShareFile(file)).toBe(false);
	});
});

describe('shareFile', () => {
	it('shares the file', async () => {
		const share = vi.fn(() => Promise.resolve());
		vi.stubGlobal('navigator', { share });
		expect(await shareFile(file)).toBe('shared');
		expect(share).toHaveBeenCalledWith({ files: [file] });
	});

	it.each([
		['AbortError', 'cancelled'],
		['NotAllowedError', 'failed']
	])('turns %s into %s', async (name, outcome) => {
		vi.stubGlobal('navigator', { share: () => Promise.reject(new DOMException('', name)) });
		expect(await shareFile(file)).toBe(outcome);
	});
});
