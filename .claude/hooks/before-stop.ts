import { spawnSync } from 'node:child_process';
import { block, projectDir, readInput } from './input.ts';

const maxOutput = 6000;
const run = (command: string, args: string[]) =>
	spawnSync(command, args, { cwd: projectDir, encoding: 'utf8' });

// Claude is already continuing because of this hook: let it stop, to avoid an endless loop.
const alreadyBlocked = readInput().stop_hook_active === true;
const hasChanges = run('git', ['status', '--porcelain']).stdout.trim() !== '';

if (!alreadyBlocked && hasChanges) {
	const result = run('npm', ['run', '--silent', 'verify:quick']);
	if (result.status !== 0)
		block(
			`verify:quick failed. Fix the cause before finishing.\n${result.stdout.slice(-maxOutput)}`
		);
}
