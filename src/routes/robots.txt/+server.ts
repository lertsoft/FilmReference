import { siteOrigin } from '$lib/server/site';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ url }) => new Response(
	`User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin(url)}/sitemap.xml\n`,
	{ headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600' } }
);
