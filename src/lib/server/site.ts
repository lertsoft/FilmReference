import { env } from '$env/dynamic/public';
import { productionOrigin } from '$lib/seo';

export function siteOrigin(_requestUrl: URL): string {
	const configured = env.PUBLIC_SITE_URL ?? productionOrigin;
	const url = new URL(configured);
	if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
		throw new Error('PUBLIC_SITE_URL must be an HTTPS origin, without a path, query, or credentials.');
	}
	return url.origin;
}
