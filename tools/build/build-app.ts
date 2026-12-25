import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

/**
 * Build to publish (ADR 0010). `items:generate` writes the real bank only when it is complete and
 * approved. Until then, the app is built with fictitious items and a notice on every screen.
 */
const hasRealBank = existsSync('static/banks/real/questions.json');
if (!hasRealBank)
	console.warn('The real bank is not complete: building the demonstration version (ADR 0010).');

const mode = hasRealBank ? 'production' : 'preview-bank';
const { status, error } = spawnSync('vite', ['build', '--mode', mode], { stdio: 'inherit' });
if (error) throw error;
process.exitCode = status ?? 1;
