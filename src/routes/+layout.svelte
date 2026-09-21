<script lang="ts">
	import "../app.css";
	import { onMount } from "svelte";
	import { browser, dev } from "$app/environment";

	let { children } = $props();

	onMount(() => {
		if (browser && !dev && "serviceWorker" in navigator) {
			navigator.serviceWorker.register("/service-worker.js").catch((error) => {
				console.warn("Offline support could not be registered", error);
			});
		}
	});
</script>

{@render children()}
