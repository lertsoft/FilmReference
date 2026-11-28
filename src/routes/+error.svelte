<script lang="ts">
	import { page } from '$app/state';
	import { openFeedback } from '$lib/feedback.svelte';
</script>

<svelte:head><title>{page.status} | Film Color Reference</title></svelte:head>
<main id="main-content" class="error-page">
	<h1>{page.status === 404 ? 'Page not found' : 'This page could not load'}</h1>
	<p>{page.status === 404 ? 'Double-check the address, or head over to the Research library to find the film you were looking for.' : 'Something went wrong loading this page. Try refreshing in a moment.'}</p>
	<p>
		<a href="/research">Browse film research</a> ·
		<a href="/">Compare films</a> ·
		<button type="button" class="inline-feedback-btn" onclick={() => openFeedback({ topic: 'bug', contextLabel: `HTTP ${page.status}` })}>
			Report a broken link
		</button>
	</p>
</main>
<style>
	.error-page { max-width: 800px; margin: 60px auto; padding: 24px; }
	p { margin-top: 16px; }
	.inline-feedback-btn { color: var(--accent-primary); font: inherit; padding: 0; }
	.inline-feedback-btn:hover { text-decoration: underline; }
</style>
