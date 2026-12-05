<script lang="ts">
  import { page } from "$app/state";
  import { openFeedback } from "$lib/feedback.svelte";
</script>

<svelte:head>
  <title>{page.status} | Film Color Reference</title>
</svelte:head>

<main id="main-content" class="error-page">
  <div class="error-card">
    <span class="status-code tabular-nums">HTTP {page.status}</span>
    <h1>{page.status === 404 ? "Page not found" : "This page could not load"}</h1>
    <p>
      {page.status === 404
        ? "Double-check the address, or browse the Research library to locate the film stock or datasheet you need."
        : "Something went wrong loading this view. Try refreshing in a moment."}
    </p>
    <div class="error-actions">
      <a class="btn-primary" href="/">Compare film stocks</a>
      <a class="btn-secondary" href="/research">Browse film research</a>
      <button
        type="button"
        class="btn-link"
        onclick={() =>
          openFeedback({ topic: "bug", contextLabel: `HTTP ${page.status}` })}
      >
        Report a broken link
      </button>
    </div>
  </div>
</main>

<style>
  .error-page {
    max-width: 680px;
    margin: 4rem auto;
    padding: 0 1.5rem;
  }

  .error-card {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: 1.75rem;
  }

  .status-code {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 0.74rem;
    font-weight: 600;
    padding: 0.16rem 0.5rem;
    border-radius: 4px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-medium);
    color: var(--accent-primary);
    margin-bottom: 0.75rem;
  }

  h1 {
    font-size: 1.55rem;
    margin: 0 0 0.5rem;
  }

  p {
    font-size: 0.92rem;
    color: var(--text-secondary);
    max-width: 56ch;
  }

  .error-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.65rem;
    margin-top: 1.35rem;
  }

  .btn-primary,
  .btn-secondary {
    display: inline-flex;
    align-items: center;
    min-height: 38px;
    padding: 0.45rem 0.9rem;
    border-radius: var(--radius-sm);
    font-size: 0.84rem;
    font-weight: 600;
  }

  .btn-primary {
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
  }

  .btn-primary:hover {
    background: var(--accent-primary-hover);
    color: var(--accent-primary-ink);
  }

  .btn-secondary {
    background: var(--bg-secondary);
    border: 1px solid var(--border-medium);
    color: var(--text-primary);
  }

  .btn-secondary:hover {
    background: var(--bg-card-hover);
  }

  .btn-link {
    font-size: 0.84rem;
    font-weight: 500;
    color: var(--accent-primary);
    padding: 0.35rem 0.25rem;
  }

  .btn-link:hover {
    text-decoration: underline;
  }
</style>
