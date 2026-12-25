import type { AnswerKey } from '#lib/domain/scoring/answer-key.ts';
import { createSeededRandom } from '#lib/domain/random.ts';

/**
 * Hides the answer key from someone who only looks at the files. This is obfuscation, not
 * encryption: the app has all it needs to read the key (ADR 0006).
 */
function scramble(bytes: Uint8Array, bankVersion: string): Uint8Array<ArrayBuffer> {
	const seed = [...bankVersion].reduce(
		(hash, character) => Math.imul(hash ^ character.charCodeAt(0), 0x01000193),
		0x811c9dc5
	);
	const random = createSeededRandom(seed);
	return Uint8Array.from(bytes, (byte) => byte ^ Math.floor(random() * 256));
}

export function encodeAnswerKey(key: AnswerKey, bankVersion: string): Uint8Array<ArrayBuffer> {
	return scramble(new TextEncoder().encode(JSON.stringify(key)), bankVersion);
}

export function decodeAnswerKey(bytes: Uint8Array, bankVersion: string): AnswerKey {
	return JSON.parse(new TextDecoder().decode(scramble(bytes, bankVersion))) as AnswerKey;
}
