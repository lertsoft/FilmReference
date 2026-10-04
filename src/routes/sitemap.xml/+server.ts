import { researchFilms } from '$lib/data/filmResearch';
import { canonicalUrl } from '$lib/seo';
import { siteOrigin } from '$lib/server/site';
import type { RequestHandler } from './$types';

const escapeXml = (value: string) => value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);

export const GET: RequestHandler = ({ url }) => {
	const origin = siteOrigin(url);
	const paths = ['/', '/about', '/research', ...researchFilms.map(film => `/research/films/${film.id}`)];
	// No invented lastmod dates: a research-check date is not a page-modification date.
	const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map(path => `  <url><loc>${escapeXml(canonicalUrl(origin, path))}</loc></url>`).join('\n')}\n</urlset>`;
	return new Response(body, { headers: {
		'Content-Type': 'application/xml; charset=utf-8',
		'Cache-Control': 'public, max-age=0, s-maxage=3600'
	} });
};
