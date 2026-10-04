<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} | Film Color Reference</title></svelte:head>
<main id="main-content" class="error-page">
	<h1>{page.status === 404 ? 'Page not found' : 'This page could not load'}</h1>
	<p>{page.status === 404 ? 'Check the address or find the film in the research library.' : 'Please try again in a moment.'}</p>
	<p><a href="/research">Browse film research</a> · <a href="/">Compare films</a></p>
</main>
<style>.error-page { max-width: 800px; margin: 60px auto; padding: 24px; } p { margin-top: 16px; }</style>
