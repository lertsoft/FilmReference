<script lang="ts">
	import { page } from '$app/state';
	import { breadcrumbSchema, structuredData, type Breadcrumb } from '$lib/seo';
	let { items }: { items: Breadcrumb[] } = $props();
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${structuredData(breadcrumbSchema(page.data.siteOrigin, items))}</script>`}
</svelte:head>
<nav class="breadcrumbs" aria-label="Breadcrumb">
	<ol>
		{#each items as item, index}
			<li>
				{#if index < items.length - 1}<a href={item.path}>{item.name}</a>
				{:else}<span aria-current="page">{item.name}</span>{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	.breadcrumbs { max-width: 1380px; margin: 0 auto; padding: 14px 24px; font-size: 13px; color: var(--text-secondary); }
	ol { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; }
	li + li::before { content: '/'; margin-right: 8px; color: var(--text-muted); }
</style>
