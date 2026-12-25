import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');

function runHook(name: string, input: object, project = root): number | null {
	return spawnSync('node', [`${import.meta.dirname}/${name}.ts`], {
		input: JSON.stringify(input),
		env: { ...process.env, CLAUDE_PROJECT_DIR: project }
	}).status;
}

const allowed = 0;
const blocked = 2;

describe('before-edit', () => {
	it.each([
		['src/routes/+page.svelte', allowed],
		['.env.example', allowed],
		['.env', blocked],
		['.env.local', blocked],
		['src/lib/paraglide/runtime.js', blocked],
		['package-lock.json', blocked]
	])('%s exits with %i', (path, status) => {
		expect(runHook('before-edit', { tool_input: { file_path: `${root}/${path}` } })).toBe(status);
	});
});

describe('before-command', () => {
	it.each([
		['npm run verify', allowed],
		['rm -rf build .svelte-kit', allowed],
		['rm notes.txt', allowed],
		['git push --force-with-lease', allowed],
		['rm -rf src', blocked],
		['cd src && rm -r lib', blocked],
		['git push --force origin main', blocked],
		['git reset --hard HEAD~1', blocked],
		['git clean -fd', blocked]
	])('"%s" exits with %i', (command, status) => {
		expect(runHook('before-command', { tool_input: { command } })).toBe(status);
	});
});

describe('after-edit', () => {
	const project = mkdtempSync(join(tmpdir(), 'hooks-'));
	symlinkSync(`${root}/node_modules`, `${project}/node_modules`);
	afterAll(() => rmSync(project, { recursive: true }));

	it.each([
		['valid.json', '{"a":1}', allowed],
		['invalid.json', '{"a":', blocked]
	])('%s with %s exits with %i', (name, content, status) => {
		const file_path = `${project}/${name}`;
		writeFileSync(file_path, content);
		expect(runHook('after-edit', { tool_input: { file_path } }, project)).toBe(status);
	});
});

describe('before-stop', () => {
	it('does not block twice in a row', () => {
		expect(runHook('before-stop', { stop_hook_active: true })).toBe(allowed);
	});
});
