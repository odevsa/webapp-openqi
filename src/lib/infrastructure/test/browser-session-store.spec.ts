import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createBrowserSessionStore } from './browser-session-store.ts';

let saved: Map<string, string>;

beforeEach(() => {
	saved = new Map([['openqi.theme', 'dark']]);
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => saved.get(key) ?? null,
		setItem: (key: string, value: string) => saved.set(key, value),
		removeItem: (key: string) => saved.delete(key)
	});
});
afterEach(() => vi.unstubAllGlobals());

it('clears the test but remembers the items already shown', () => {
	const store = createBrowserSessionStore('real');
	store.addSeen('item');
	saved.set('openqi.session.real', '{}');
	store.clear();
	expect(store.read()).toBeNull();
	expect([...store.readSeen()]).toEqual(['item']);
});

it('erases everything about its bank, and only that', () => {
	const store = createBrowserSessionStore('real');
	store.addSeen('item');
	createBrowserSessionStore('fictitious').addSeen('other');
	saved.set('openqi.session.real', '{}');
	store.eraseAll();
	expect([...saved.keys()].sort()).toEqual(['openqi.seen.fictitious', 'openqi.theme']);
});

it('erases the memory when the browser blocks storage', () => {
	vi.stubGlobal('localStorage', undefined);
	const store = createBrowserSessionStore('real');
	store.addSeen('item');
	store.eraseAll();
	expect(store.readSeen().size).toBe(0);
});
