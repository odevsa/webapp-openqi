import { describe, expect, it } from 'vitest';
import { findLeaks } from './find-leaks.ts';

describe('findLeaks', () => {
	it('accepts a clean file', () => {
		expect(findLeaks([{ path: 'app.js', content: 'const a = 1;' }])).toEqual([]);
	});

	it.each([
		['app.js.map', '{}', 'source map file'],
		['app.js', '//# sourceMappingURL=app.js.map', 'source map reference'],
		['app.js', 'import "../tools/items/generators/x"', 'item tools'],
		['items.json', '{"correctOptionId":"x"}', 'forbidden field "correctOptionId"']
	])('rejects %s containing %s', (path, content, reason) => {
		expect(findLeaks([{ path, content }])).toEqual([`${path}: ${reason}`]);
	});
});
