<script lang="ts">
  import {
    language,
    availableLanguages,
    getLanguageName,
    getLanguageFlag,
    type Language,
    t,
  } from "$lib/i18n";

  let isOpen = $state(false);
  let currentLang = $state<Language>("en");

  $effect(() => {
    const unsubscribe = language.subscribe((value) => {
      currentLang = value;
    });
    return unsubscribe;
  });

  function selectLanguage(lang: Language) {
    language.set(lang);
    isOpen = false;
  }

  function toggleDropdown() {
    isOpen = !isOpen;
  }

  function handleClickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest(".language-switcher")) {
      isOpen = false;
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isOpen) {
      isOpen = false;
      const btn = document.querySelector(".lang-button") as HTMLElement;
      btn?.focus();
    }
  }
</script>

<svelte:window onclick={handleClickOutside} onkeydown={handleKeyDown} />

<div class="language-switcher">
  <button
    type="button"
    class="lang-button"
    onclick={toggleDropdown}
    aria-label={$t.a11yChangeLanguage}
    aria-expanded={isOpen}
    aria-haspopup="listbox"
  >
    <span class="lang-flag" aria-hidden="true">{getLanguageFlag(currentLang)}</span>
    <span class="lang-code">{currentLang.toUpperCase()}</span>
    <svg
      class="chevron"
      class:open={isOpen}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  </button>

  {#if isOpen}
    <div class="dropdown" role="listbox" aria-label={$t.a11yChangeLanguage}>
      {#each availableLanguages as lang}
        <button
          type="button"
          class="dropdown-item"
          class:active={lang === currentLang}
          onclick={() => selectLanguage(lang)}
          role="option"
          aria-selected={lang === currentLang}
        >
          <span class="item-flag" aria-hidden="true">{getLanguageFlag(lang)}</span>
          <span class="item-name">{getLanguageName(lang)}</span>
          {#if lang === currentLang}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          {/if}
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .language-switcher {
    position: relative;
  }

  .lang-button {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-fast);
  }

  .lang-button:hover {
    background: var(--bg-card-hover);
    border-color: var(--accent-primary);
    color: var(--text-primary);
  }

  .lang-flag {
    font-size: 1rem;
    line-height: 1;
  }

  .lang-code {
    letter-spacing: 0.05em;
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    font-weight: 600;
  }

  .chevron {
    transition: transform var(--transition-fast);
    color: var(--text-muted);
  }

  .chevron.open {
    transform: rotate(180deg);
  }

  .dropdown {
    position: absolute;
    top: calc(100% + 0.5rem);
    right: 0;
    min-width: 170px;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    overflow: hidden;
    z-index: 1000;
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    animation: fadeIn 0.15s ease-out;
  }

  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    width: 100%;
    padding: 0.65rem 0.9rem;
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 0.85rem;
    cursor: pointer;
    transition: all var(--transition-fast);
    text-align: left;
  }

  .dropdown-item:hover {
    background: var(--bg-elevated);
    color: var(--text-primary);
  }

  .dropdown-item.active {
    color: var(--accent-primary);
    background: rgba(139, 92, 246, 0.12);
    font-weight: 500;
  }

  .item-flag {
    font-size: 1rem;
  }

  .item-name {
    flex: 1;
  }

  .dropdown-item svg {
    color: var(--accent-primary);
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    .lang-code {
      display: none;
    }

    .lang-button {
      padding: 0.45rem 0.6rem;
    }
  }
</style>
