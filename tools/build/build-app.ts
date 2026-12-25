import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

/**
 * Build to publish (ADR 0012). `items:generate` writes the real bank only when it is complete and
 * approved. Without it the build fails, so the site never goes back to fictitious items.
 */
if (!existsSync('static/banks/real/questions.json')) {
	console.error('The real bank is not complete. Review the new items, or use build:preview.');
	process.exitCode = 1;
} else {
	const { status, error } = spawnSync('vite', ['build'], { stdio: 'inherit' });
	if (error) throw error;
	process.exitCode = status ?? 1;
}
