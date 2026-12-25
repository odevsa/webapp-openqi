/** Rules shared by the hooks. Each function returns the reason to block, or null to allow. */

const generatedPaths = [
	/^src\/lib\/paraglide\//,
	/^static\/banks\//,
	/^build\//,
	/^storybook-static\//,
	/^\.svelte-kit\//,
	/^node_modules\//,
	/^package-lock\.json$/
];

const secretPaths = [
	/(^|\/)\.env(\.(?!example$)[^/]+)?$/,
	/\.(pem|key|p12|pfx)$/,
	/(^|\/)id_(rsa|ed25519)$/
];

const removableDirectories =
	/^(\.\/)?(build|storybook-static|\.svelte-kit|node_modules|test-results|playwright-report)\/?$/;

const destructiveCommands: [RegExp, string][] = [
	[/\bgit\s+push\b.*(\s--force(?!-with-lease)|\s-f\b)/, 'force push'],
	[/\bgit\s+reset\s+.*--hard\b/, 'git reset --hard'],
	[/\bgit\s+clean\s+.*-\w*f/, 'git clean -f'],
	[/\bgit\s+(checkout|restore)\s+(--\s+)?\.(\s|$)/, 'discarding every local change'],
	[/\bgit\s+branch\s+.*-D\b/, 'git branch -D'],
	[/\b(mkfs(\.\w+)?|shred)\b/, 'disk or file destruction'],
	[/\bdd\s+.*\bof=\/dev\//, 'writing to a device']
];

export function reasonToBlockEdit(relativePath: string): string | null {
	if (secretPaths.some((pattern) => pattern.test(relativePath)))
		return `${relativePath} may hold secrets. The app must not need any.`;
	if (generatedPaths.some((pattern) => pattern.test(relativePath)))
		return `${relativePath} is generated. Change its source and run the matching npm script.`;
	return null;
}

function removesProtectedDirectory(command: string): boolean {
	return command.split(/&&|\|\||[;|\n]/).some((part) => {
		const words = part.trim().split(/\s+/);
		const start = words.indexOf('rm');
		if (start === -1) return false;
		const args = words.slice(start + 1);
		const recursive = args.some((arg) => /^-\w*[rR]/.test(arg) || arg === '--recursive');
		const targets = args.filter((arg) => !arg.startsWith('-'));
		return recursive && !targets.every((target) => removableDirectories.test(target));
	});
}

export function reasonToBlockCommand(command: string): string | null {
	const match = destructiveCommands.find(([pattern]) => pattern.test(command));
	if (match) return `Destructive operation: ${match[1]}. Ask the user to run it.`;
	if (removesProtectedDirectory(command))
		return 'Recursive removal is allowed only for generated folders. Ask the user to run it.';
	return null;
}
