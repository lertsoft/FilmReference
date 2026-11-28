<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import { page } from "$app/state";
  import FilmResearchExplorer from "$lib/components/FilmResearchExplorer.svelte";
  import ColorResearchMethods from "$lib/components/ColorResearchMethods.svelte";
  import { openFeedback } from "$lib/feedback.svelte";
  import { t } from "$lib/i18n";
  import "$lib/components/research.css";

  const showMethod = $derived(
    page.url.searchParams.get("view") === "sources" ||
      (!page.url.searchParams.has("view") && ["#library", "#methodology"].includes(page.url.hash))
  );
</script>

<SeoHead title="Film Datasheets & Resolution Research | Film Color Reference" description="Browse official film datasheets, compare resolution across frame sizes, and see which stocks share a base emulsion across Kodak, Fujifilm, CineStill, and more." />

<main id="main-content">
  <FilmResearchExplorer />
  {#if showMethod}
    <div class="color-research-heading">
      <h2>Color research &amp; methodology</h2>
      <p>How we handle color comparisons, PARVEC video readings, and estimates alongside the datasheets above.</p>
    </div>
    <ColorResearchMethods />
  {/if}
</main>

<footer class="research-footer">
  <p>
    {#each $t.madeWith.split("<RONNY>") as part, i}
      <span>{part}</span>
      {#if i < $t.madeWith.split("<RONNY>").length - 1}
        <a href="https://ron.nyc" target="_blank" rel="noopener noreferrer">Ronny</a>
      {/if}
    {/each}
    <span class="footer-dot">•</span>
    <button
      type="button"
      class="footer-feedback-btn"
      onclick={() => openFeedback({ topic: "datasheet", contextLabel: "Research tab" })}
    >
      {$t.feedbackButton}
    </button>
  </p>
</footer>

<style>
  .color-research-heading {
    max-width: 1240px;
    margin: 3rem auto 1rem;
    padding: 0 1.5rem;
  }
  .color-research-heading h2 {
    font-size: 1.65rem;
    font-weight: 700;
    color: var(--text-primary);
  }
  .color-research-heading p {
    font-size: 0.925rem;
    color: var(--text-muted);
    margin: 0.4rem 0 1.5rem;
  }
  @media (max-width: 640px) {
    .color-research-heading {
      padding: 0 1rem;
    }
  }
</style>
