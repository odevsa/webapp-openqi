import { expect, it } from 'vitest';
import { decodeAnswerKey, encodeAnswerKey } from './answer-key-codec.ts';

const key = {
	'item-a': {
		optionId: 'option-b',
		parameters: { discrimination: 1.3, difficulty: 0, guessing: 0.125 }
	}
};

it('reads back the key, which has no readable text in the file', () => {
	const bytes = encodeAnswerKey(key, 'v1');
	expect(decodeAnswerKey(bytes, 'v1')).toEqual(key);
	expect(new TextDecoder('latin1').decode(bytes)).not.toMatch(/item|option|difficulty/);
});

it('does not read the key of another version', () => {
	expect(() => decodeAnswerKey(encodeAnswerKey(key, 'v1'), 'v2')).toThrow(SyntaxError);
});
