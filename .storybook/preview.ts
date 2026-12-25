import type { Preview } from '@storybook/sveltekit';
import { themes } from '../src/lib/styles/themes.ts';
import '../src/lib/styles/app.css';

const preview: Preview = {
	globalTypes: {
		theme: { toolbar: { title: 'Theme', items: themes.map(({ id }) => id), dynamicTitle: true } }
	},
	initialGlobals: { theme: themes[0].id },
	parameters: { a11y: { test: 'error' }, backgrounds: { disabled: true } },
	decorators: [
		(story, { globals }) => {
			document.documentElement.dataset.theme = String(globals.theme);
			return story();
		}
	]
};

export default preview;
