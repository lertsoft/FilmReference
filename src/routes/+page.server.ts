import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ cookies, url }) => ({
	bannerDismissed: cookies.get('attribution-banner-dismissed') === 'true',
	initialFilm: url.searchParams.get('film') ?? ''
});
