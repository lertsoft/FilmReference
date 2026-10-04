<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import { page } from "$app/state";
  import FilmResearchExplorer from "$lib/components/FilmResearchExplorer.svelte";
  import ColorResearchMethods from "$lib/components/ColorResearchMethods.svelte";
  import "$lib/components/research.css";

  const showMethod = $derived(
    page.url.searchParams.get("view") === "sources" ||
      (!page.url.searchParams.has("view") && ["#library", "#methodology"].includes(page.url.hash))
  );
</script>

<SeoHead title="Film Datasheets & Resolution Research | Film Color Reference" description="Browse film datasheets, compare resolution at different frame sizes, and check stock relationships for Kodak, Fujifilm, CineStill and other films." />

<main id="main-content">
  <FilmResearchExplorer />
  {#if showMethod}
    <div class="color-research-heading">
      <h2>Color research &amp; audit</h2>
      <p>The existing rendition investigation, retained alongside the resolution research.</p>
    </div>
    <ColorResearchMethods />
  {/if}
</main>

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
