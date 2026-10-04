import { redirect, type Handle } from '@sveltejs/kit';

const retiredDocuments: Record<string, string> = {
	// These old files mislabeled base-stock sheets as product datasheets.
	// The product page explains document scope instead of substituting a PDF.
	'/datasheets/flic_elektra_100.pdf': '/research/films/flic_elektra_100',
	'/datasheets/santacolor_100.pdf': '/research/films/santacolor_100'
};

export const handle: Handle = ({ event, resolve }) => {
	const replacement = retiredDocuments[event.url.pathname];
	if (replacement) redirect(308, replacement);
	return resolve(event, {
		// The HTML already contains the page. Give it priority over the large
		// research catalogs; normal module imports still hydrate every control.
		preload: ({ type }) => type !== 'js'
	});
};
