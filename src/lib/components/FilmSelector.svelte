<script lang="ts">
  import type { FilmStock } from "$lib/data/filmStocks";
  import { getFilmDatasheet, hasFilmDatasheet } from "$lib/data/datasheets";
  import { documentationLabels } from "$lib/data/datasheetAudit";
  import { t } from "$lib/i18n";

  interface Props {
    films: FilmStock[];
    selectedFilms: FilmStock[];
    showReference: boolean;
    onToggleFilm: (film: FilmStock) => void;
    onClearFilms: () => void;
    onToggleReference: () => void;
  }

  let {
    films,
    selectedFilms,
    showReference,
    onToggleFilm,
    onClearFilms,
    onToggleReference,
  }: Props = $props();

  type RailFilter = "all" | "scope" | "C-41" | "E-6" | "ECN-2";
  let activeFilter: RailFilter = $state("all");

  const slotColors = [
    "var(--comparison-1)",
    "var(--comparison-2)",
    "var(--comparison-3)",
  ];

  const filterChips: { id: RailFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "scope", label: "PARVEC" },
    { id: "C-41", label: "C-41" },
    { id: "E-6", label: "E-6" },
    { id: "ECN-2", label: "ECN-2" },
  ];

  const visibleFilms = $derived(
    films.filter((film) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "scope") return Boolean(film.rendition?.approximateOverlay);
      return film.process.includes(activeFilter);
    }),
  );

  function getSlotIndex(film: FilmStock): number {
    return selectedFilms.findIndex((f) => f.id === film.id);
  }

  function isSelected(film: FilmStock): boolean {
    return getSlotIndex(film) >= 0;
  }

  function canSelect(film: FilmStock): boolean {
    return isSelected(film) || selectedFilms.length < 3;
  }

  function getFilmAriaLabel(film: FilmStock): string {
    const selectedState = isSelected(film) ? $t.a11yFilmSelected : $t.a11yFilmDeselected;
    const canSelectState = !canSelect(film) ? `, ${$t.a11yMaxFilmsSelected}` : "";
    return `${film.name}, ${film.speed.label}, ${film.manufacturer}, ${selectedState}${canSelectState}`;
  }
</script>

<div class="selector-container">
  <div class="selector-header">
    <div class="header-title-row">
      <h3>{$t.selectFilms}</h3>
      <span class="film-count">{selectedFilms.length} / 3</span>
    </div>

    <!-- Pinned Selected Comparison Slots -->
    {#if selectedFilms.length > 0}
      <div class="pinned-slots" aria-label="Active comparison slots">
        {#each selectedFilms as film, i}
          <div class="pinned-slot">
            <span class="slot-dot" style="background: {slotColors[i]}" aria-hidden="true"></span>
            <span class="slot-num">0{i + 1}</span>
            <span class="slot-name">{film.name}</span>
            <button
              type="button"
              class="slot-remove"
              onclick={() => onToggleFilm(film)}
              aria-label={`Remove ${film.name}`}
            >
              ×
            </button>
          </div>
        {/each}
        <button type="button" class="clear-all-btn" onclick={onClearFilms}>
          Clear selection
        </button>
      </div>
    {/if}

    <!-- Filter Pills & Reference Switch -->
    <div class="rail-controls">
      <div class="filter-pills" role="group" aria-label="Filter film list">
        {#each filterChips as chip}
          <button
            type="button"
            class="filter-pill"
            class:active={activeFilter === chip.id}
            onclick={() => (activeFilter = chip.id)}
          >
            {chip.label}
          </button>
        {/each}
      </div>

      <button
        type="button"
        class="ref-toggle"
        class:active={showReference}
        onclick={onToggleReference}
        role="switch"
        aria-checked={showReference}
        aria-label="{$t.a11yToggleReference}: {showReference ? $t.a11yReferenceEnabled : $t.a11yReferenceDisabled}"
      >
        <span class="ref-dot" aria-hidden="true"></span>
        <span class="ref-label">{$t.reference} (1.0× target)</span>
        <span class="ref-state">{showReference ? "ON" : "OFF"}</span>
      </button>
    </div>
  </div>

  <div class="film-list" role="listbox" aria-label={$t.selectFilms}>
    {#each visibleFilms as film (film.id)}
      {@const slotIdx = getSlotIndex(film)}
      {@const selected = slotIdx >= 0}
      <button
        type="button"
        class="film-item"
        class:selected
        class:disabled={!canSelect(film)}
        style={selected ? `--selection-color: ${slotColors[slotIdx]}` : undefined}
        onclick={() => onToggleFilm(film)}
        disabled={!canSelect(film)}
        aria-label={getFilmAriaLabel(film)}
        role="option"
        aria-selected={selected}
      >
        <div class="film-image-wrapper" class:selected aria-hidden="true">
          {#if film.image}
            <img
              src={film.image}
              alt=""
              width="34"
              height="34"
              decoding="async"
              class="film-image"
              loading="lazy"
            />
          {:else}
            <span class="film-placeholder">{film.name.slice(0, 2).toUpperCase()}</span>
          {/if}
        </div>
        <div class="film-info">
          <div class="film-name-row">
            <span class="film-name">{film.name}</span>
          </div>
          <div class="film-meta-row">
            <span class="film-meta">{film.speed.label} · {film.process}</span>
            {#if film.rendition?.approximateOverlay || hasFilmDatasheet(film.id)}
              <span class="film-badges">
                {#if film.rendition?.approximateOverlay}
                  <span class="micro-tag scope" title="PARVEC Part 1 video vectorscope reading">Scope</span>
                {/if}
                {#if hasFilmDatasheet(film.id)}
                  <span class="micro-tag pdf" title={documentationLabels[getFilmDatasheet(film.id)!.documentKind]}>PDF</span>
                {/if}
              </span>
            {/if}
          </div>
        </div>
        {#if selected}
          <span class="slot-indicator" style="background: {slotColors[slotIdx]}" aria-hidden="true">
            {slotIdx + 1}
          </span>
        {/if}
      </button>
    {:else}
      <div class="empty-films">
        <p>No films match this filter.</p>
        {#if activeFilter !== "all"}
          <button type="button" class="reset-filter-btn" onclick={() => (activeFilter = "all")}>
            Show all films
          </button>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  .selector-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }

  .selector-header {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    margin-bottom: 0.65rem;
    padding-bottom: 0.65rem;
    border-bottom: 1px solid var(--border-subtle);
    flex-shrink: 0;
  }

  .header-title-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .header-title-row h3 {
    font-size: 0.74rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .film-count {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--accent-primary);
    background: var(--accent-primary-tint);
    border: 1px solid var(--accent-primary-border);
    padding: 0.12rem 0.5rem;
    border-radius: var(--radius-full);
  }

  .pinned-slots {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 0.45rem;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .pinned-slot {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.76rem;
    padding: 0.22rem 0.35rem;
    border-radius: var(--radius-sm);
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
  }

  .slot-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .slot-num {
    font-family: var(--font-mono);
    font-size: 0.66rem;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .slot-name {
    flex: 1;
    min-width: 0;
    font-weight: 500;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .slot-remove {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 4px;
    font-size: 0.9rem;
    line-height: 1;
    color: var(--text-muted);
    flex-shrink: 0;
  }

  .slot-remove:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }

  .clear-all-btn {
    align-self: flex-end;
    font-size: 0.7rem;
    color: var(--text-muted);
    padding: 0.1rem 0.25rem;
  }

  .clear-all-btn:hover {
    color: var(--accent-primary);
    text-decoration: underline;
  }

  .rail-controls {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .filter-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }

  .filter-pill {
    font-family: var(--font-mono);
    font-size: 0.67rem;
    font-weight: 500;
    padding: 0.2rem 0.48rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .filter-pill:hover {
    color: var(--text-primary);
    border-color: var(--border-medium);
  }

  .filter-pill.active {
    background: var(--accent-primary-tint);
    border-color: var(--accent-primary-border);
    color: var(--accent-primary);
    font-weight: 600;
  }

  .ref-toggle {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    width: 100%;
    padding: 0.34rem 0.55rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    font-size: 0.73rem;
    color: var(--text-secondary);
    transition: border-color var(--transition-fast), background-color var(--transition-fast), color var(--transition-fast);
  }

  .ref-toggle:hover {
    border-color: var(--border-medium);
    color: var(--text-primary);
  }

  .ref-toggle.active {
    border-color: var(--border-medium);
    color: var(--text-primary);
  }

  .ref-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: 1.5px dashed var(--chart-reference);
    background: transparent;
    flex-shrink: 0;
  }

  .ref-toggle.active .ref-dot {
    border-style: solid;
    border-color: var(--accent-success);
    background: var(--accent-success);
  }

  .ref-label {
    flex: 1;
    text-align: left;
  }

  .ref-state {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .ref-toggle.active .ref-state {
    color: var(--accent-success);
  }

  .film-list {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    overflow-y: auto;
    flex: 1 1 0;
    min-block-size: 0;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding-right: 0.25rem;
    -webkit-overflow-scrolling: touch;
  }

  .film-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.48rem 0.58rem;
    border-radius: var(--radius-md);
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    text-align: left;
    width: 100%;
    transition: background-color var(--transition-fast), border-color var(--transition-fast);
    -webkit-tap-highlight-color: transparent;
  }

  .film-item:hover:not(.disabled) {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .film-item.selected {
    background: var(--bg-card-hover);
    border-color: var(--selection-color, var(--border-strong));
  }

  .film-item.disabled {
    opacity: 0.42;
    cursor: not-allowed;
  }

  .film-image-wrapper {
    width: 34px;
    height: 34px;
    border-radius: 7px;
    overflow: hidden;
    flex-shrink: 0;
    border: 1px solid var(--border-subtle);
    background: var(--bg-elevated);
  }

  .film-image-wrapper.selected {
    border-color: var(--selection-color, var(--accent-primary));
  }

  .film-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 2px;
  }

  .film-placeholder {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: 0.68rem;
  }

  .film-info {
    flex: 1;
    min-width: 0;
  }

  .film-name-row {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .film-name {
    display: block;
    font-size: 0.83rem;
    line-height: 1.25;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .film-meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
    margin-top: 0.16rem;
  }

  .film-meta {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    line-height: 1.25;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .film-badges {
    display: inline-flex;
    align-items: center;
    gap: 0.22rem;
    flex-shrink: 0;
  }

  .micro-tag {
    font-family: var(--font-mono);
    font-size: 0.6rem;
    font-weight: 600;
    padding: 0.08rem 0.34rem;
    border-radius: 4px;
    line-height: 1.2;
    letter-spacing: 0.02em;
  }

  .micro-tag.scope {
    background: rgba(79, 176, 193, 0.14);
    color: var(--accent-secondary);
  }

  .micro-tag.pdf {
    background: var(--bg-elevated);
    color: var(--text-secondary);
  }

  .slot-indicator {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 700;
    color: #ffffff;
    flex-shrink: 0;
  }

  .empty-films {
    padding: 1.5rem 0.75rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.82rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }

  .reset-filter-btn {
    font-size: 0.76rem;
    font-weight: 500;
    color: var(--accent-primary);
    padding: 0.25rem 0.6rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--accent-primary-border);
    background: var(--accent-primary-tint);
  }

  @media (max-width: 768px) {
    .film-item {
      padding: 0.65rem 0.7rem;
    }
  }
</style>
