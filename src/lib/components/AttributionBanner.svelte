<script lang="ts">
  import { browser } from "$app/environment";
  import { untrack } from "svelte";
  import { t } from "$lib/i18n";

  let { initiallyDismissed = false }: { initiallyDismissed?: boolean } = $props();
  let dismissed = $state(untrack(() => initiallyDismissed));

  function dismissBanner() {
    dismissed = true;
    if (browser) {
      document.cookie =
        "attribution-banner-dismissed=true; Path=/; Max-Age=31536000; SameSite=Lax";
    }
  }
</script>

{#if !dismissed}
  <div class="attribution-banner" role="region" aria-label="Source attribution">
    <div class="banner-content">
      <svg
        class="banner-icon"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="2.5" />
        <line x1="7" y1="2" x2="7" y2="22" />
        <line x1="17" y1="2" x2="17" y2="22" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <line x1="2" y1="7" x2="7" y2="7" />
        <line x1="2" y1="17" x2="7" y2="17" />
        <line x1="17" y1="17" x2="22" y2="17" />
        <line x1="17" y1="7" x2="22" y2="7" />
      </svg>
      <p>
        {$t.attributionText}
        <a
          href="https://www.youtube.com/watch?v=AVFTtE-8C94"
          target="_blank"
          rel="noopener noreferrer"
        >
          {$t.attributionLink}
        </a>
        — {$t.attributionAuthor}
      </p>
    </div>
    <button
      type="button"
      class="dismiss-btn"
      onclick={dismissBanner}
      aria-label={$t.a11yDismissBanner}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    </button>
  </div>
{/if}

<style>
  .attribution-banner {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.34rem 1.25rem;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-subtle);
  }

  .banner-content {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex: 1;
    min-width: 0;
  }

  .banner-icon {
    color: var(--accent-primary);
    flex-shrink: 0;
  }

  .banner-content p {
    font-size: 0.77rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.35;
  }

  .banner-content a {
    color: var(--accent-primary);
    font-weight: 500;
  }

  .banner-content a:hover {
    text-decoration: underline;
  }

  .dismiss-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    flex-shrink: 0;
    transition: background-color var(--transition-fast), color var(--transition-fast);
  }

  .dismiss-btn:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
  }

  @media (max-width: 768px) {
    .attribution-banner {
      padding: 0.45rem 0.9rem;
    }

    .banner-icon {
      display: none;
    }
  }
</style>
