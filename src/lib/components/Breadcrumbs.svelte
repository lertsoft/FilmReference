<script lang="ts">
  import { page } from "$app/state";
  import { breadcrumbSchema, structuredData, type Breadcrumb } from "$lib/seo";
  let { items }: { items: Breadcrumb[] } = $props();
</script>

<svelte:head>
  {@html `<script type="application/ld+json">${structuredData(breadcrumbSchema(page.data.siteOrigin, items))}</script>`}
</svelte:head>

<nav class="breadcrumbs" aria-label="Breadcrumb">
  <ol>
    {#each items as item, index}
      <li>
        {#if index < items.length - 1}
          <a href={item.path}>{item.name}</a>
        {:else}
          <span aria-current="page">{item.name}</span>
        {/if}
      </li>
    {/each}
  </ol>
</nav>

<style>
  .breadcrumbs {
    max-width: 1240px;
    margin: 0 auto;
    padding: 0.75rem 1.5rem 0.15rem;
    font-size: 0.78rem;
    color: var(--text-muted);
  }

  ol {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    list-style: none;
  }

  li + li::before {
    content: "/";
    margin-right: 0.4rem;
    color: var(--border-strong);
  }

  a {
    color: var(--text-secondary);
  }

  a:hover {
    color: var(--accent-primary);
    text-decoration: underline;
  }

  span[aria-current="page"] {
    color: var(--text-primary);
    font-weight: 500;
  }

  @media (max-width: 640px) {
    .breadcrumbs {
      padding: 0.65rem 1rem 0.1rem;
    }
  }
</style>
