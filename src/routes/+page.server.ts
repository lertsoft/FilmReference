import type { PageServerLoad } from './$types';

const DEFAULT_COMPARE_FILMS = ['kodak_portra_400', 'kodak_ultramax_400'];

export const load: PageServerLoad = ({ cookies, url }) => {
	const filmsParam = url.searchParams.get('films');
	const singleFilmParam = url.searchParams.get('film');

	let initialFilms: string[];
	if (filmsParam === 'none') {
		initialFilms = [];
	} else if (filmsParam) {
		initialFilms = filmsParam
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean)
			.slice(0, 3);
	} else if (singleFilmParam) {
		initialFilms = [singleFilmParam.trim()].filter(Boolean);
	} else {
		initialFilms = DEFAULT_COMPARE_FILMS;
	}

	return {
		bannerDismissed: cookies.get('attribution-banner-dismissed') === 'true',
		initialFilms
	};
};
