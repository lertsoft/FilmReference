<script lang="ts">
  import { openFeedback, type FeedbackTopic } from "$lib/feedback.svelte";
  import { t } from "$lib/i18n";

  interface Props {
    compact?: boolean;
    topic?: FeedbackTopic;
    contextLabel?: string;
    pagePath?: string;
  }

  let {
    compact = false,
    topic = "fix",
    contextLabel = "",
    pagePath = "",
  }: Props = $props();
</script>

<footer class="site-footer" class:compact>
  <div class="footer-inner">
    {#if compact}
      <span class="footer-brand">{$t.footerTitle}</span>
      <span class="footer-sep" aria-hidden="true">/</span>
    {/if}
    <span class="footer-copy">
      {#each $t.madeWith.split("<RONNY>") as part, i}
        <span>{part}</span>
        {#if i < $t.madeWith.split("<RONNY>").length - 1}
          <a href="https://ron.nyc" target="_blank" rel="noopener noreferrer">Ronny</a>
        {/if}
      {/each}
    </span>
    <span class="footer-sep" aria-hidden="true">·</span>
    <button
      type="button"
      class="footer-feedback-btn"
      onclick={() => openFeedback({ topic, contextLabel, pagePath })}
    >
      {$t.feedbackButton}
    </button>
  </div>
</footer>

<style>
  .site-footer {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-secondary);
    padding: 1.15rem 1.5rem;
    flex-shrink: 0;
  }

  .site-footer.compact {
    padding: 0.35rem 1.25rem;
    background: var(--bg-primary);
  }

  .footer-inner {
    max-width: 1240px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.45rem 0.65rem;
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .site-footer.compact .footer-inner {
    max-width: none;
    font-size: 0.72rem;
  }

  .footer-brand {
    color: var(--text-secondary);
    font-weight: 500;
  }

  .footer-sep {
    color: var(--border-strong);
  }

  .footer-copy a,
  .footer-feedback-btn {
    color: var(--accent-primary);
    font-weight: 500;
    font-size: inherit;
    padding: 0;
  }

  .footer-copy a:hover,
  .footer-feedback-btn:hover {
    color: var(--accent-primary-hover);
    text-decoration: underline;
  }
</style>
