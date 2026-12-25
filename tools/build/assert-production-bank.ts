/**
 * Gate of the production build (ADR 0007). The item bank and its validation do not exist yet, so
 * this gate always fails. The item bank specification replaces it with the real validation.
 */
console.error(
	'Production build blocked: the bank does not have the approved items yet.\n' +
		'Use "npm run build:preview" to build with fictitious items.'
);
process.exitCode = 1;
