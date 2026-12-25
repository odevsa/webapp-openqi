import { describe, expect, it } from 'vitest';
import { findLeaks } from './find-leaks.ts';

describe('findLeaks', () => {
	it('accepts a clean file', () => {
		expect(findLeaks([{ path: 'app.js', content: 'const a = 1;' }])).toEqual([]);
	});

	it('accepts the public fields, and the solution only in the examples', () => {
		const example = { path: 'banks/examples/questions.json', content: '[{"solutionId":"a"}]' };
		expect(findLeaks([example])).toEqual([]);
		expect(findLeaks([{ ...example, path: 'banks/real/questions.json' }])).toHaveLength(1);
	});

	it.each([
		['app.js.map', '{}', 'source map file'],
		['app.js', '//# sourceMappingURL=app.js.map', 'source map reference'],
		['app.js', 'import "../tools/items/generators/x"', 'item tools'],
		['banks/real/questions.json', '{"level":1}', 'field that is not public in the questions'],
		['banks/real/v1.bin', '{"optionId":"x"}', 'readable answer key'],
		['items.json', '{"correctOptionId":"x"}', 'forbidden field "correctOptionId"']
	])('rejects %s containing %s', (path, content, reason) => {
		expect(findLeaks([{ path, content }])).toEqual([`${path}: ${reason}`]);
	});
});
