import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { block, projectDir, projectPath, readInput } from './input.ts';

function run(tool: string, args: string[]): void {
	const result = spawnSync(`node_modules/.bin/${tool}`, args, {
		cwd: projectDir,
		encoding: 'utf8'
	});
	if (result.status !== 0) block(`${tool} failed:\n${result.stdout ?? ''}${result.stderr ?? ''}`);
}

const path = projectPath(readInput());
if (path && existsSync(`${projectDir}/${path}`)) {
	run('prettier', ['--write', '--ignore-unknown', path]);
	if (/\.(ts|js|svelte)$/.test(path)) run('eslint', ['--no-warn-ignored', path]);
}
