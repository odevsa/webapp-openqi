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

const isBankFile = (path: string) => /(^|\/)banks\//.test(path);

/** Every field that a public package may have. The examples also have a section and a solution. */
const publicFields = new Set(
	'version calibration sections id slots prompt options content type text figure width height shapes path x y size fill stroke dashed'.split(
		' '
	)
);
const exampleFields = new Set([...publicFields, 'section', 'solutionId']);

function hasUnknownField({ path, content }: BuildFile): boolean {
	if (!isBankFile(path) || !path.endsWith('questions.json')) return false;
	const allowed = path.includes('/examples/') ? exampleFields : publicFields;
	const visit = (value: unknown): boolean =>
		typeof value === 'object' &&
		value !== null &&
		Object.entries(value).some(
			([key, child]) => (!Array.isArray(value) && !allowed.has(key)) || visit(child)
		);
	return visit(JSON.parse(content));
}

const leakRules: LeakRule[] = [
	{ reason: 'source map file', matches: ({ path }) => path.endsWith('.map') },
	{
		reason: 'source map reference',
		matches: ({ content }) => /[#@]\s*sourceMappingURL=/.test(content)
	},
	{ reason: 'field that is not public in the questions', matches: hasUnknownField },
	{
		reason: 'readable answer key',
		matches: ({ path, content }) =>
			isBankFile(path) && path.endsWith('.bin') && /optionId|difficulty|parameters/.test(content)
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
