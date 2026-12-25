import type { SessionStore } from '#lib/application/ports.ts';
import type { BankId } from './bank-files.ts';

/** Reads JSON that anyone may have changed. Anything unreadable becomes undefined. */
function parse(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch {
		return undefined;
	}
}

/** Uses localStorage and falls back to memory when the browser blocks it. */
export function createBrowserSessionStore(bankId: BankId): SessionStore {
	const keys = { session: `openqi.session.${bankId}`, seen: `openqi.seen.${bankId}` };
	const memory = new Map<string, string>();
	let isPersistent = true;

	function access<T>(useStorage: () => T, useMemory: () => T): T {
		if (isPersistent) {
			try {
				return useStorage();
			} catch {
				isPersistent = false;
			}
		}
		return useMemory();
	}

	const read = (key: string) =>
		access(
			() => localStorage.getItem(key),
			() => memory.get(key) ?? null
		);

	function write(key: string, value: unknown): void {
		const text = JSON.stringify(value);
		// Memory always has the last state, in case the storage starts to fail.
		memory.set(key, text);
		access(
			() => localStorage.setItem(key, text),
			() => undefined
		);
	}

	function erase(key: string): void {
		memory.delete(key);
		access(
			() => localStorage.removeItem(key),
			() => undefined
		);
	}

	function readSeen(): Set<string> {
		const seen = parse(read(keys.seen) ?? '[]');
		return new Set(Array.isArray(seen) ? seen.filter((id) => typeof id === 'string') : []);
	}

	return {
		get isPersistent() {
			read(keys.session);
			return isPersistent;
		},
		read() {
			const saved = read(keys.session);
			return saved === null ? null : parse(saved);
		},
		write: (session) => write(keys.session, session),
		clear: () => erase(keys.session),
		eraseAll: () => Object.values(keys).forEach(erase),
		readSeen,
		addSeen(itemId) {
			const seen = readSeen();
			if (!seen.has(itemId)) write(keys.seen, [...seen, itemId]);
		}
	};
}
