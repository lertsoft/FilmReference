export const siteName = 'Film Color Reference';
export const productionOrigin = 'https://filmreference.ron.nyc';

export function canonicalUrl(origin: string, pathname: string): string {
	const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
	return new URL(path, origin).href;
}

// Escape HTML delimiters before embedding JSON in a script element.
export function structuredData(value: unknown): string {
	return JSON.stringify(value).replace(/</g, '\\u003c');
}

export interface Breadcrumb { name: string; path: string; }

export function breadcrumbSchema(origin: string, items: Breadcrumb[]) {
	return {
		'@context': 'https://schema.org', '@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem', position: index + 1, name: item.name,
			item: canonicalUrl(origin, item.path)
		}))
	};
}

export const filmFaqs = [
	{
		question: 'How do I compare film stocks?',
		answer: 'Pick up to three films on the comparison page to view their specs, datasheets, and color notes side by side. Head to the Research tab when you want to read the original PDFs, check which films share a base emulsion, or compare resolution at different frame sizes.'
	},
	{
		question: 'Does a film stock have one fixed color palette?',
		answer: 'Not really—lighting, exposure, lab chemistry, and how a negative is scanned and inverted all change the final colors. The notes here show how a stock behaved in a specific test or datasheet, not a rigid rule for every roll you shoot.'
	},
	{
		question: 'Can film resolution be converted to megapixels?',
		answer: 'Sort of, as a ballpark figure. If a manufacturer publishes an MTF or resolving-power number in cycles/mm, you can convert it to an ideal 2× Nyquist pixel equivalent for a given frame size. That number depends heavily on target contrast and developer—and ISO or visible grain alone cannot give you a megapixel figure.'
	},
	{
		question: 'Why do some films have no datasheet or resolution value?',
		answer: 'Many smaller brands and rebadged films don’t publish full technical sheets or MTF curves. Rather than guessing, we leave those fields blank and keep base-film datasheets clearly labeled so they aren’t confused with an independent test of the retail roll.'
	}
];

export function faqSchema() {
	return {
		'@context': 'https://schema.org', '@type': 'FAQPage',
		mainEntity: filmFaqs.map(faq => ({
			'@type': 'Question', name: faq.question,
			acceptedAnswer: { '@type': 'Answer', text: faq.answer }
		}))
	};
}
