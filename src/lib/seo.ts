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
		answer: 'Select up to three films on the comparison page to see their specifications and available color research. Use the research library to find technical sheets, check stock relationships, or compare resolution at the same frame size and test criterion.'
	},
	{
		question: 'Does a film stock have one fixed color palette?',
		answer: 'Exposure, lighting, development and scanning all affect color. The observations here describe a particular source and workflow. They do not predict the exact colors of your photographs.'
	},
	{
		question: 'Can film resolution be converted to megapixels?',
		answer: 'A published spatial frequency can be converted to an ideal two-sample equivalent for a chosen frame size. The result depends on the test contrast and development conditions. It is not a measured digital-camera rating; ISO and grain alone cannot supply the calculation.'
	},
	{
		question: 'Why do some films have no datasheet or resolution value?',
		answer: 'The reviewed sources did not establish a matching document or usable resolution input for every film. Missing values remain unavailable. Related-stock documents are labeled separately because they do not establish the retail film’s performance.'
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
