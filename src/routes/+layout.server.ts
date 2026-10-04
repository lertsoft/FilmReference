import { siteOrigin } from '$lib/server/site';
import { researchFilmById } from '$lib/data/filmResearch';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ url, params }) => {
	const home = { name: 'Home', path: '/' };
	const research = { name: 'Film research', path: '/research' };
	const film = researchFilmById.get(params.filmId ?? '');
	return {
		siteOrigin: siteOrigin(url),
		breadcrumbs: film ? [home, research, { name: film.name, path: `/research/films/${film.id}` }]
			: url.pathname === '/research' ? [home, research]
			: url.pathname === '/about' ? [home, { name: 'About', path: '/about' }] : []
	};
};
