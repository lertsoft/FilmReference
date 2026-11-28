<script lang="ts">
  import { page } from "$app/state";
  import { readResearchState } from "$lib/data/researchState";
  import { updateResearchUrl } from "./researchUrl";
  import {
    researchFilms,
    researchFilmById,
    stockRelationships,
    relationshipByFilmId,
    researchSourceById,
  } from "$lib/data/filmResearch";

  let { filmId }: { filmId?: string } = $props();
  const focusedId = $derived(filmId ?? readResearchState(page.url.searchParams).family);
  const film = $derived(researchFilmById.get(focusedId)!);
  const own = $derived(relationshipByFilmId.get(focusedId));
  const edges = $derived([
    ...(own
      ? own.targetIds.length
        ? own.targetIds.map((id) => ({ id, relation: own, incoming: false }))
        : [{ id: "", relation: own, incoming: false }]
      : []),
    ...stockRelationships
      .filter((r) => r.filmId !== focusedId && r.targetIds.includes(focusedId))
      .map((r) => ({ id: r.filmId, relation: r, incoming: true })),
  ]);

  function focus(id: string) {
    updateResearchUrl({ family: id });
  }

  const featuredFamilies = [
    "kodak_vision3_500t",
    "kodak_portra_400",
    "kodak_aerocolor_iv_2460",
    "kodak_ektachrome_100d",
    "lomochrome_color_92",
    "cinestill_800t",
  ];
</script>

<div class="family-explorer">
  <div class="section-heading">
    <div>
      <p class="kicker">RESPOOLS &amp; BASE FILMS</p>
      <h2>Film family explorer</h2>
    </div>
    <p>Solid lines mark manufacturer-confirmed respools; dashed lines show suspected or community-discussed links.</p>
  </div>

  {#if !filmId}
    <div class="toolbar-card family-toolbar">
      <label class="family-select" style="margin:0;">
        Select any film stock
        <select
          aria-label="Family explorer film"
          value={focusedId}
          onchange={(e) => focus(e.currentTarget.value)}
        >
          {#each researchFilms as f}
            <option value={f.id}>{f.name}{f.scope !== "catalog" ? " · reference" : ""}</option>
          {/each}
        </select>
      </label>
      <div class="family-shortcuts">
        <span class="kicker" style="margin-right:0.25rem;">POPULAR FAMILIES</span>
        {#each featuredFamilies as id}
          <button
            type="button"
            class="chip-btn"
            class:active={focusedId === id}
            onclick={() => focus(id)}
          >
            {researchFilmById.get(id)?.name}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <p class="family-legend">
    <span class="line-key solid"></span> Confirmed by manufacturer
    <span class="line-key dashed"></span> Suspected or unconfirmed
  </p>

  <div class="family-root">
    <span class="kicker">SELECTED FILM</span>
    <h3>{film.name}</h3>
    <p>{film.process} · {film.scope === "catalog" ? "Catalog film" : "Reference film"}</p>
    <div class="card-actions" style="margin-top:0.65rem;">
      <a class="card-link-primary" href={`/research/films/${film.id}`}>Full film research →</a>
      <a href={`/research?view=resolution&film1=${film.id}`}>Compare resolution</a>
    </div>
  </div>

  {#if edges.length}
    <ul class="family-branches">
      {#each edges as edge}
        <li class:established={edge.relation.established}>
          <span class="connection" aria-hidden="true"></span>
          <div class="family-node">
            <div class="node-top-row">
              <p class="kicker">
                {edge.incoming ? "RESPOOL OR VARIANT OF THIS FILM" : "BASE OR PARENT FILM"}
              </p>
              <span class="pill" class:established={edge.relation.established} class:proposed={!edge.relation.established}>
                {edge.relation.label}
              </span>
            </div>
            {#if edge.id && !filmId}
              <button type="button" class="node-button" onclick={() => focus(edge.id)}>
                {researchFilmById.get(edge.id)?.name ?? edge.relation.candidate} ↗
              </button>
            {:else if edge.id}
              <a class="node-button" href={`/research?view=family&family=${edge.id}`}>
                {researchFilmById.get(edge.id)?.name ?? edge.relation.candidate} ↗
              </a>
            {:else}
              <h3>{edge.relation.candidate}</h3>
            {/if}
            <p>{edge.relation.finding}</p>
            {#if edge.relation.userProposal}
              <details>
                <summary>Notes on this hypothesis</summary>
                <p>{edge.relation.userProposal}</p>
              </details>
            {/if}
            <details>
              <summary>Sources ({edge.relation.sourceIds.length})</summary>
              <ul>
                {#each edge.relation.sourceIds as id}
                  {@const source = researchSourceById.get(id)}
                  {#if source}
                    <li><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>
                  {/if}
                {/each}
              </ul>
              {#if edge.relation.nextEvidence}
                <p>What would confirm this: {edge.relation.nextEvidence}</p>
              {/if}
            </details>
          </div>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="empty-message">
      We don't have a recorded base film for {film.name}. That doesn't necessarily mean its emulsion is completely unique—just that no confirmed link is documented here.
    </p>
  {/if}

  <p class="fine" style="margin-top:1.25rem;">
    A solid line means the brand confirmed a shared base film—it doesn't guarantee identical resolution, coating batch, or C-41 vs. ECN-2 results.
  </p>
</div>
