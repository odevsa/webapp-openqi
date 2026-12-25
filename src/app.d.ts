// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** Message for the start page after a redirect. */
			message?: 'noResult' | 'testsErased';
		}
		// interface Platform {}
	}
}

export {};
