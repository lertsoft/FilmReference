import adapter from '@sveltejs/adapter-vercel';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		// Global icons/manifests must keep working after client-side navigation.
		paths: { relative: false },
		// Ship the small page styles with HTML to avoid a mobile render waterfall.
		inlineStyleThreshold: 40_000,
		prerender: { origin: process.env.PUBLIC_SITE_URL || 'https://filmreference.ron.nyc' },
		// Pin a Vercel-supported runtime so builds are reproducible even when the
		// local Node release is newer than Vercel's automatic runtime mapping.
		adapter: adapter({ runtime: 'nodejs24.x' })
	}
};

export default config;
