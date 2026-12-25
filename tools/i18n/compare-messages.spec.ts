import { describe, expect, it } from 'vitest';
import { compareMessages } from './compare-messages.ts';

describe('compareMessages', () => {
	it('accepts the same keys and variables', () => {
		expect(compareMessages({ a: 'Hi {name}' }, { a: 'Oi {name}' })).toEqual([]);
	});

	it.each([
		['missing key', { a: 'x', b: 'y' }, { a: 'x' }, 'missing key "b"'],
		['unknown key', { a: 'x' }, { a: 'x', b: 'y' }, 'unknown key "b"'],
		['empty message', { a: 'x' }, { a: '' }, 'empty message "a"'],
		['different variables', { a: '{n}' }, { a: '{m}' }, 'different variables in "a"']
	])('reports %s', (_name, base, locale, problem) => {
		expect(compareMessages(base, locale)).toEqual([problem]);
	});
});
