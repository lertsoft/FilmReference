<script lang="ts">
	import "../app.css";
	import SiteHeader from "$lib/components/SiteHeader.svelte";
	import Breadcrumbs from "$lib/components/Breadcrumbs.svelte";
	import FeedbackDialog from "$lib/components/FeedbackDialog.svelte";
	import { page } from "$app/state";
	import { onMount } from "svelte";
	import { browser, dev } from "$app/environment";

	let { children } = $props();
	const crumbs = $derived(page.data.breadcrumbs ?? []);

	onMount(() => {
		if (browser && !dev && "serviceWorker" in navigator) {
			// Let the current page finish loading before fetching offline assets.
			const register = () => {
				const start = () => navigator.serviceWorker.register("/service-worker.js").catch(error => console.warn("Offline support could not be registered", error));
				if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 5000 });
				else setTimeout(start, 1500);
			};
			if (document.readyState === 'complete') register();
			else window.addEventListener('load', register, { once: true });
			return () => window.removeEventListener('load', register);
		}
	});
</script>

<SiteHeader />
{#if crumbs.length}<Breadcrumbs items={crumbs} />{/if}
{@render children()}
<FeedbackDialog />
