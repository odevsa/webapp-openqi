import { compile } from '@inlang/paraglide-js';
import { compilerOptions } from './compiler-options.ts';

/** Generates the message functions, needed by lint and type checks before the first build. */
await compile(compilerOptions);
