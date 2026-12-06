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

  const parentEdges = $derived(
    own
      ? own.targetIds.length
        ? own.targetIds.map((id) => ({ id, relation: own }))
        : [{ id: "", relation: own }]
      : [],
  );

  const childEdges = $derived(
    stockRelationships
      .filter((r) => r.filmId !== focusedId && r.targetIds.includes(focusedId))
      .map((r) => ({ id: r.filmId, relation: r })),
  );

  const confirmedChildren = $derived(childEdges.filter((e) => e.relation.established));
  const suspectedChildren = $derived(childEdges.filter((e) => !e.relation.established));

  function focus(id: string) {
    updateResearchUrl({ family: id });
  }

  const featuredFamilies = [
    "kodak_vision3_500t",
    "kodak_vision3_250d",
    "kodak_aerocolor_iv_2460",
    "kodak_portra_400",
    "kodak_ektachrome_100d",
    "cinestill_800t",
  ];

  function countLinks(id: string): number {
    const outgoing = relationshipByFilmId.get(id)?.targetIds.length ?? 0;
    const incoming = stockRelationships.filter((r) => r.filmId !== id && r.targetIds.includes(id)).length;
    return outgoing + incoming;
  }
</script>

<div class="family-explorer">
  {#if !filmId}
    <div class="toolbar-card family-toolbar">
      <div class="family-toolbar-top">
        <label class="family-select" style="margin:0;">
          Inspect film lineage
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
        <p class="family-legend">
          <span><span class="line-key solid"></span> Confirmed respool</span>
          <span><span class="line-key dashed"></span> Suspected / community-discussed</span>
        </p>
      </div>

      <div class="family-shortcuts" role="group" aria-label="Major emulsion families">
        {#each featuredFamilies as id}
          {@const item = researchFilmById.get(id)}
          {#if item}
            <button
              type="button"
              class="chip-btn"
              class:active={focusedId === id}
              onclick={() => focus(id)}
            >
              {item.name}
              <span class="chip-count tabular-nums">{countLinks(id)}</span>
            </button>
          {/if}
        {/each}
      </div>
    </div>
  {/if}

  <!-- Parent / Base Stock Row -->
  {#if parentEdges.length > 0}
    <div class="lineage-tier">
      <h3 class="tier-label">Parent / Base Emulsion</h3>
      <div class="lineage-grid">
        {#each parentEdges as edge}
          {@const targetFilm = edge.id ? researchFilmById.get(edge.id) : undefined}
          <article class="lineage-node" class:established={edge.relation.established} class:suspected={!edge.relation.established}>
            <div class="node-head">
              <div class="node-id-group">
                {#if targetFilm?.image}
                  <img src={targetFilm.image} alt="" width="34" height="34" class="node-thumb" loading="lazy" />
                {/if}
                <div>
                  {#if edge.id && !filmId}
                    <button type="button" class="node-button" onclick={() => focus(edge.id)}>
                      {targetFilm?.name ?? edge.relation.candidate} ↗
                    </button>
                  {:else if edge.id}
                    <a class="node-button" href={`/research?view=family&family=${edge.id}`}>
                      {targetFilm?.name ?? edge.relation.candidate} ↗
                    </a>
                  {:else}
                    <h4>{edge.relation.candidate}</h4>
                  {/if}
                  {#if targetFilm}
                    <span class="node-meta">{targetFilm.manufacturer} · {targetFilm.process}</span>
                  {/if}
                </div>
              </div>
              <span class="pill" class:established={edge.relation.established} class:proposed={!edge.relation.established}>
                {edge.relation.label}
              </span>
            </div>
            <p class="node-finding">{edge.relation.finding}</p>
            <details>
              <summary>Sources ({edge.relation.sourceIds.length})</summary>
              <ul>
                {#each edge.relation.sourceIds as sid}
                  {@const source = researchSourceById.get(sid)}
                  {#if source}
                    <li><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>
                  {/if}
                {/each}
              </ul>
              {#if edge.relation.nextEvidence}
                <p class="fine">What would confirm this: {edge.relation.nextEvidence}</p>
              {/if}
            </details>
          </article>
        {/each}
      </div>
      <div class="tier-connector" class:dashed={!parentEdges.some((e) => e.relation.established)} aria-hidden="true"></div>
    </div>
  {/if}

  <!-- Focused Hub Card -->
  <div class="family-root">
    <div class="root-identity">
      {#if film.image}
        <img src={film.image} alt={`${film.name} packaging`} width="48" height="48" class="root-thumb" loading="lazy" />
      {/if}
      <div>
        <h3>{film.name}</h3>
        <p class="root-meta">
          {film.manufacturer} · {film.process} · {film.scope === "catalog" ? "Catalog film" : "Reference film"}
        </p>
      </div>
    </div>
    <div class="root-actions">
      <a class="card-link-primary" href={`/research/films/${film.id}`}>Full research →</a>
      <a href={`/?film=${film.id}`}>Compare color</a>
      <a href={`/research?view=resolution&film1=${film.id}`}>Compare resolution</a>
    </div>
  </div>

  <!-- Confirmed Respools / Variants -->
  {#if confirmedChildren.length > 0}
    <div class="lineage-tier">
      <div class="tier-connector" aria-hidden="true"></div>
      <h3 class="tier-label">Confirmed respools &amp; variants ({confirmedChildren.length})</h3>
      <div class="lineage-grid">
        {#each confirmedChildren as edge}
          {@const childFilm = researchFilmById.get(edge.id)}
          <article class="lineage-node established">
            <div class="node-head">
              <div class="node-id-group">
                {#if childFilm?.image}
                  <img src={childFilm.image} alt="" width="34" height="34" class="node-thumb" loading="lazy" />
                {/if}
                <div>
                  {#if !filmId}
                    <button type="button" class="node-button" onclick={() => focus(edge.id)}>
                      {childFilm?.name ?? edge.id} ↗
                    </button>
                  {:else}
                    <a class="node-button" href={`/research?view=family&family=${edge.id}`}>
                      {childFilm?.name ?? edge.id} ↗
                    </a>
                  {/if}
                  {#if childFilm}
                    <span class="node-meta">{childFilm.manufacturer} · {childFilm.process}</span>
                  {/if}
                </div>
              </div>
              <span class="pill established">{edge.relation.label}</span>
            </div>
            <p class="node-finding">{edge.relation.finding}</p>
            <details>
              <summary>Sources ({edge.relation.sourceIds.length})</summary>
              <ul>
                {#each edge.relation.sourceIds as sid}
                  {@const source = researchSourceById.get(sid)}
                  {#if source}
                    <li><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>
                  {/if}
                {/each}
              </ul>
            </details>
          </article>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Suspected / Community-Discussed Links -->
  {#if suspectedChildren.length > 0}
    <div class="lineage-tier">
      <div class="tier-connector dashed" aria-hidden="true"></div>
      <h3 class="tier-label">Suspected or unconfirmed links ({suspectedChildren.length})</h3>
      <div class="lineage-grid">
        {#each suspectedChildren as edge}
          {@const childFilm = researchFilmById.get(edge.id)}
          <article class="lineage-node suspected">
            <div class="node-head">
              <div class="node-id-group">
                {#if childFilm?.image}
                  <img src={childFilm.image} alt="" width="34" height="34" class="node-thumb" loading="lazy" />
                {/if}
                <div>
                  {#if !filmId}
                    <button type="button" class="node-button" onclick={() => focus(edge.id)}>
                      {childFilm?.name ?? edge.id} ↗
                    </button>
                  {:else}
                    <a class="node-button" href={`/research?view=family&family=${edge.id}`}>
                      {childFilm?.name ?? edge.id} ↗
                    </a>
                  {/if}
                  {#if childFilm}
                    <span class="node-meta">{childFilm.manufacturer} · {childFilm.process}</span>
                  {/if}
                </div>
              </div>
              <span class="pill proposed">{edge.relation.label}</span>
            </div>
            <p class="node-finding">{edge.relation.finding}</p>
            {#if edge.relation.userProposal}
              <details>
                <summary>Hypothesis notes</summary>
                <p>{edge.relation.userProposal}</p>
              </details>
            {/if}
            <details>
              <summary>Sources ({edge.relation.sourceIds.length})</summary>
              <ul>
                {#each edge.relation.sourceIds as sid}
                  {@const source = researchSourceById.get(sid)}
                  {#if source}
                    <li><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>
                  {/if}
                {/each}
              </ul>
              {#if edge.relation.nextEvidence}
                <p class="fine">What would confirm this: {edge.relation.nextEvidence}</p>
              {/if}
            </details>
          </article>
        {/each}
      </div>
    </div>
  {/if}

  {#if parentEdges.length === 0 && childEdges.length === 0}
    <p class="empty-message">
      No recorded base film or respool links for {film.name}. That does not guarantee an exclusive emulsion—only that no documented link is recorded here.
    </p>
  {/if}

  <p class="fine" style="margin-top:1.25rem;">
    Solid connections denote brand-confirmed shared base films; they do not imply identical coating batch, remjet state, or C-41 vs. ECN-2 output.
  </p>
</div>
