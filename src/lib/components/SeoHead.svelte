<script lang="ts">
	import { page } from '$app/state';
	import { canonicalUrl, siteName } from '$lib/seo';
	let { title, description }: { title: string; description: string } = $props();
	const canonical = $derived(canonicalUrl(page.data.siteOrigin, page.url.pathname));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
</svelte:head>
