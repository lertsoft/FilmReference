<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import { researchFilms, researchFilmById, stockRelationships, relationshipByFilmId, researchSourceById } from "$lib/data/filmResearch";
  let { filmId }: { filmId?: string } = $props();
  const focusedId = $derived(filmId ?? readResearchState(page.url.searchParams).family);
  const film = $derived(researchFilmById.get(focusedId)!);
  const own = $derived(relationshipByFilmId.get(focusedId));
  const edges = $derived([
    ...(own ? own.targetIds.length ? own.targetIds.map(id => ({ id, relation: own, incoming: false })) : [{ id: "", relation: own, incoming: false }] : []),
    ...stockRelationships.filter(r => r.filmId !== focusedId && r.targetIds.includes(focusedId)).map(r => ({ id: r.filmId, relation: r, incoming: true }))
  ]);
  function focus(id: string) { updateResearchUrl({ family: id }); }
</script>
<div class="family-explorer">
  <div class="section-heading"><div><p class="kicker">04 / STOCK FAMILIES</p><h2>Film stock relationships</h2></div><p>Follow a connection to explore another stock.</p></div>
  {#if !filmId}<label class="family-select">Explore a film<select aria-label="Family explorer film" value={focusedId} onchange={e => focus(e.currentTarget.value)}>{#each researchFilms as f}<option value={f.id}>{f.name}{f.scope !== "catalog" ? " · supplement" : ""}</option>{/each}</select></label>{/if}
  <p class="family-legend"><span class="line-key solid"></span>Established relationship <span class="line-key dashed"></span>Proposed or unresolved identity</p>
  <div class="family-root"><span class="kicker">SELECTED FILM</span><h3>{film.name}</h3><p>{film.process} · {film.scope === "catalog" ? "Catalog film" : "Research supplement"}</p><a href={`/research/films/${film.id}`}>Full research →</a></div>
  {#if edges.length}<ul class="family-branches">{#each edges as edge}
    <li class:established={edge.relation.established}>
      <span class="connection" aria-hidden="true"></span>
      <div class="family-node">
        <p class="kicker">{edge.incoming ? "RELATED RETAIL FILM → SELECTED STOCK" : "SELECTED FILM → BASE / FAMILY"}</p>
        {#if edge.id && !filmId}<button class="node-button" onclick={() => focus(edge.id)}>{researchFilmById.get(edge.id)?.name ?? edge.relation.candidate} <span>↗</span></button>{:else if edge.id}<a class="node-button" href={`/research?view=family&family=${edge.id}`}>{researchFilmById.get(edge.id)?.name ?? edge.relation.candidate} ↗</a>{:else}<h3>{edge.relation.candidate}</h3>{/if}
        <span class="pill">{edge.relation.label}</span><p>{edge.relation.finding}</p>
        {#if edge.relation.userProposal}<details><summary>Proposed identification</summary><p>{edge.relation.userProposal}</p></details>{/if}
        <details><summary>Relationship evidence</summary><ul>{#each edge.relation.sourceIds as id}{@const source = researchSourceById.get(id)}{#if source}<li><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>{/if}{/each}</ul>{#if edge.relation.nextEvidence}<p>Still needed: {edge.relation.nextEvidence}</p>{/if}</details>
      </div>
    </li>
  {/each}</ul>{:else}<p class="empty-message">No underlying-stock relationship is recorded for this film. This does not establish that its formulation is unique.</p>{/if}
  <p class="fine">A solid connection establishes the stated relationship, such as a respool or family variant. It does not establish unchanged resolution, processing or coating generation. Dashed connections retain the identity uncertainty.</p>
  {#if !filmId}<div class="family-shortcuts"><span class="kicker">TRY A FAMILY</span>{#each ["kodak_vision3_500t", "kodak_portra_400", "kodak_aerocolor_iv_2460", "lomochrome_color_92"] as id}<button onclick={() => focus(id)}>{researchFilmById.get(id)?.name}</button>{/each}</div>{/if}
</div>
