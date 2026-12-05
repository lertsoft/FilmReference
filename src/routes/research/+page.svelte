<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import FilmResearchExplorer from "$lib/components/FilmResearchExplorer.svelte";
  import SiteFooter from "$lib/components/SiteFooter.svelte";
  import "$lib/components/research.css";
</script>

<SeoHead
  title="Film Datasheets & Resolution Research | Film Color Reference"
  description="Browse official film datasheets, compare resolution across frame sizes, and see which stocks share a base emulsion across Kodak, Fujifilm, CineStill, and more."
/>

<main id="main-content">
  <FilmResearchExplorer />
</main>

<SiteFooter topic="datasheet" contextLabel="Research tab" pagePath="/research" />
