import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { findLeaks } from './find-leaks.ts';

const directory = process.argv[2];
if (!directory) throw new Error('Usage: scan-build.ts <directory>');

const files = readdirSync(directory, { recursive: true, withFileTypes: true })
	.filter((entry) => entry.isFile())
	.map((entry) => join(entry.parentPath, entry.name))
	.map((path) => ({ path, content: readFileSync(path, 'latin1') }));

if (files.length === 0) throw new Error(`No files found in ${directory}`);

const leaks = findLeaks(files);
if (leaks.length > 0) {
	console.error(`Leaks found in the build:\n${leaks.join('\n')}`);
	process.exitCode = 1;
} else {
	console.log(`No leaks in ${files.length} files`);
}
