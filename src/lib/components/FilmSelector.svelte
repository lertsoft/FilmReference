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
    onToggleReference: () => void;
  }

  let {
    films,
    selectedFilms,
    showReference,
    onToggleFilm,
    onToggleReference,
  }: Props = $props();

  function isSelected(film: FilmStock): boolean {
    return selectedFilms.some((f) => f.id === film.id);
  }

  function canSelect(film: FilmStock): boolean {
    return isSelected(film) || selectedFilms.length < 3;
  }

  function getFilmColor(film: FilmStock): string {
    const index = selectedFilms.findIndex((f) => f.id === film.id);
    const colors = ["#ef4444", "#f59e0b", "#8b5cf6"];
    return colors[index] || "var(--accent-primary)";
  }

  function getFilmAriaLabel(film: FilmStock): string {
    const selectedState = isSelected(film) ? $t.a11yFilmSelected : $t.a11yFilmDeselected;
    const canSelectState = !canSelect(film) ? `, ${$t.a11yMaxFilmsSelected}` : "";
    return `${film.name}, ${film.speed.label}, ${film.manufacturer}, ${selectedState}${canSelectState}`;
  }
</script>

<div class="selector-container">
  <div class="selector-header">
    <h3>{$t.selectFilms}</h3>
    <span class="film-count">{selectedFilms.length} / 3</span>
  </div>

  <div class="film-list" role="listbox" aria-label={$t.selectFilms}>
    <!-- Reference Toggle -->
    <button
      type="button"
      class="film-item reference"
      class:selected={showReference}
      onclick={onToggleReference}
      aria-label="{$t.a11yToggleReference}: {showReference ? $t.a11yReferenceEnabled : $t.a11yReferenceDisabled}"
      role="option"
      aria-selected={showReference}
    >
      <div
        class="film-indicator"
        style="background: {showReference ? '#10b981' : 'transparent'}; border-color: {showReference ? '#10b981' : '#6b7280'};"
        aria-hidden="true"
      ></div>
      <div class="film-info">
        <span class="film-name">{$t.reference}</span>
        <span class="film-meta">{$t.digitalTargetBaseline}</span>
      </div>
      <div class="check-icon" class:visible={showReference} aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M13.5 4.5L6.5 11.5L3 8"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </button>

    <div class="divider"></div>

    <!-- Film List -->
    {#each films as film}
      <button
        type="button"
        class="film-item"
        class:selected={isSelected(film)}
        class:disabled={!canSelect(film)}
        onclick={() => onToggleFilm(film)}
        disabled={!canSelect(film)}
        aria-label={getFilmAriaLabel(film)}
        role="option"
        aria-selected={isSelected(film)}
      >
        <div
          class="film-image-wrapper"
          class:selected={isSelected(film)}
          style="--selection-color: {isSelected(film) ? getFilmColor(film) : 'var(--border-subtle)'};"
          aria-hidden="true"
        >
          {#if film.image}
            <img src={film.image} alt={`${film.name} film packaging`} width="160" height="160" decoding="async" class="film-image" loading="lazy" />
          {:else}
            <span class="film-placeholder">{film.name.slice(0, 2).toUpperCase()}</span>
          {/if}
        </div>
        <div class="film-info">
          <div class="film-name-row">
            <span class="film-name">{film.name}</span>
          </div>
          <div class="film-meta-row">
            <span class="film-meta">{film.speed.label} • {film.manufacturer}</span>
            {#if film.rendition?.approximateOverlay || hasFilmDatasheet(film.id)}
              <span class="film-badges">
                {#if film.rendition?.approximateOverlay}
                  <span class="scope-tag" title="Approximate visual transcription from PARVEC Part 1 video">Scope</span>
                {/if}
                {#if hasFilmDatasheet(film.id)}
                  <span class="spec-tag" title={documentationLabels[getFilmDatasheet(film.id)!.documentKind]}>Spec</span>
                {/if}
              </span>
            {/if}
          </div>
        </div>
        <div class="check-icon" class:visible={isSelected(film)} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M13.5 4.5L6.5 11.5L3 8"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </button>
    {:else}
      <div class="empty-films">
        <p>{$t.a11ySearchResults}: 0</p>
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
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.85rem;
    padding-bottom: 0.65rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .selector-header h3 {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  .film-count {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--accent-primary);
    background: rgba(139, 92, 246, 0.15);
    padding: 0.2rem 0.6rem;
    border-radius: var(--radius-full);
  }

  .film-list {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    overflow-y: auto;
    flex: 1 1 0;
    min-block-size: 0;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    padding-right: 0.35rem;
    -webkit-overflow-scrolling: touch;
  }

  .film-item {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-md);
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    cursor: pointer;
    transition: all var(--transition-fast);
    text-align: left;
    width: 100%;
    -webkit-tap-highlight-color: transparent;
  }

  .film-item:hover:not(.disabled) {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .film-item.selected {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .film-item.disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .film-item.reference {
    background: transparent;
    border-style: dashed;
  }

  .film-item.reference.selected {
    background: rgba(16, 185, 129, 0.08);
    border-color: rgba(16, 185, 129, 0.4);
  }

  .film-indicator {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid var(--border-medium);
    flex-shrink: 0;
    transition: all var(--transition-fast);
  }

  .film-image-wrapper {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;
    border: 2px solid var(--selection-color);
    transition: all var(--transition-fast);
    background: var(--bg-elevated);
  }

  .film-image-wrapper.selected {
    box-shadow: 0 0 0 2px var(--selection-color);
  }

  .film-image {
    width: 100%;
    height: 100%;
    object-fit: contain;
    padding: 2px;
    transition: transform var(--transition-fast);
  }

  .film-placeholder {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    color: var(--text-muted);
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.7rem;
  }

  .film-item:hover .film-image {
    transform: scale(1.05);
  }

  .film-info {
    flex: 1;
    min-width: 0;
  }

  .film-name-row {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-width: 0;
  }

  .film-meta-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.3rem 0.45rem;
    margin-top: 0.25rem;
  }

  .film-badges {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }

  .scope-tag {
    font-size: 0.64rem;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 600;
    padding: 0.12rem 0.42rem;
    background: rgba(6, 182, 212, 0.15);
    color: var(--accent-secondary);
    border: 1px solid rgba(6, 182, 212, 0.3);
    border-radius: 4px;
    letter-spacing: 0.03em;
    flex-shrink: 0;
    line-height: 1.15;
  }

  .spec-tag {
    font-size: 0.64rem;
    font-family: 'JetBrains Mono', monospace;
    font-weight: 600;
    padding: 0.12rem 0.42rem;
    background: rgba(139, 92, 246, 0.15);
    color: #a78bfa;
    border: 1px solid rgba(139, 92, 246, 0.3);
    border-radius: 4px;
    letter-spacing: 0.03em;
    flex-shrink: 0;
    line-height: 1.15;
  }

  .film-name {
    display: block;
    font-size: 0.88rem;
    line-height: 1.28;
    font-weight: 600;
    color: var(--text-primary);
    white-space: normal;
  }

  .film-meta {
    display: block;
    font-size: 0.75rem;
    line-height: 1.3;
    color: var(--text-secondary);
    margin-top: 0;
  }

  .check-icon {
    display: none;
    color: var(--accent-success);
    margin-left: 0.15rem;
  }

  .check-icon.visible {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .divider {
    height: 1px;
    background: var(--border-subtle);
    margin: 0.4rem 0;
  }

  .empty-films {
    padding: 1.5rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.85rem;
  }

  @media (max-width: 768px) {
    .film-item {
      padding: 0.75rem;
    }
  }
</style>
