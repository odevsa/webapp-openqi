export interface BuildFile {
	path: string;
	content: string;
}

interface LeakRule {
	reason: string;
	matches: (file: BuildFile) => boolean;
}

/** Field names used only by the item tools and the protected answer key. */
const forbiddenFields = ['correctOptionId', 'distractorError', 'itemFamily', 'itemSeed'];

const leakRules: LeakRule[] = [
	{ reason: 'source map file', matches: ({ path }) => path.endsWith('.map') },
	{
		reason: 'source map reference',
		matches: ({ content }) => /[#@]\s*sourceMappingURL=/.test(content)
	},
	{ reason: 'item tools', matches: ({ content }) => content.includes('tools/items') },
	...forbiddenFields.map((field) => ({
		reason: `forbidden field "${field}"`,
		matches: ({ content }: BuildFile) => content.includes(field)
	}))
];

export function findLeaks(files: BuildFile[]): string[] {
	return files.flatMap((file) =>
		leakRules.filter((rule) => rule.matches(file)).map((rule) => `${file.path}: ${rule.reason}`)
	);
}
