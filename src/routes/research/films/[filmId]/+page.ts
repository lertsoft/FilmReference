import { error } from "@sveltejs/kit";
import { researchFilmById, researchFilms } from "$lib/data/filmResearch";
export const prerender = true;
export function entries() { return researchFilms.map(film => ({ filmId: film.id })); }
export function load({ params }: { params: { filmId: string } }) {
  if (!researchFilmById.has(params.filmId)) error(404, "Film research record not found");
  return { filmId: params.filmId };
}
