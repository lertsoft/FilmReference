import adapter from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		// Pin a Vercel-supported runtime so builds are reproducible even when the
		// local Node release is newer than Vercel's automatic runtime mapping.
		adapter: adapter({ runtime: 'nodejs24.x' })
	}
};

export default config;
