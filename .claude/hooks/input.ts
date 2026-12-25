import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

export interface HookInput {
	tool_input?: { file_path?: string; notebook_path?: string; command?: string };
	stop_hook_active?: boolean;
}

export const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

export const readInput = () => JSON.parse(readFileSync(0, 'utf8')) as HookInput;

/** Path relative to the project, or null when the file is outside it. */
export function projectPath(input: HookInput): string | null {
	const path = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
	if (!path) return null;
	const relativePath = relative(projectDir, path);
	return relativePath.startsWith('..') ? null : relativePath;
}

/** Exit code 2 tells Claude Code to block and to show the message to Claude. */
export function block(message: string): never {
	process.stderr.write(`${message}\n`);
	process.exit(2);
}
