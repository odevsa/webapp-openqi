import { spawn } from 'node:child_process';

/** Runs npm scripts at the same time and prints the output of each one when it ends. */
function run(script: string): Promise<boolean> {
	return new Promise((resolve) => {
		const startedAt = performance.now();
		const child = spawn('npm', ['run', '--silent', script], { env: process.env });
		let output = '';
		child.stdout.on('data', (chunk: Buffer) => (output += chunk.toString()));
		child.stderr.on('data', (chunk: Buffer) => (output += chunk.toString()));
		child.on('error', (error) => (output += error.message));
		child.on('close', (code) => {
			const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
			const passed = code === 0;
			process.stdout.write(`\n${passed ? 'PASS' : 'FAIL'} ${script} (${seconds}s)\n`);
			if (!passed) process.stdout.write(output);
			resolve(passed);
		});
	});
}

const scripts = process.argv.slice(2);
if (scripts.length === 0) throw new Error('Usage: run-parallel.ts <npm script>...');

const results = await Promise.all(scripts.map(run));
process.exitCode = results.every(Boolean) ? 0 : 1;
