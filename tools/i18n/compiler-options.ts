import type { CompilerOptions } from '@inlang/paraglide-js';

/** Shared by the Vite plugin and by compile-messages.ts. */
export const compilerOptions = {
	project: './project.inlang',
	outdir: './src/lib/paraglide',
	strategy: ['url', 'baseLocale'],
	emitTsDeclarations: true,
	// Checks run at the same time and read these files, so they are replaced, never removed first.
	cleanOutdir: false
} satisfies CompilerOptions;
