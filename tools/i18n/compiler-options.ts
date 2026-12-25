import type { CompilerOptions } from '@inlang/paraglide-js';

/** Shared by the Vite plugin and by compile-messages.ts. */
export const compilerOptions = {
	project: './project.inlang',
	outdir: './src/lib/paraglide',
	strategy: ['url', 'baseLocale'],
	emitTsDeclarations: true,
	// The default changes between build and development. Checks that run at the same time would then
	// delete the files of each other.
	outputStructure: 'message-modules',
	cleanOutdir: false
} satisfies CompilerOptions;
