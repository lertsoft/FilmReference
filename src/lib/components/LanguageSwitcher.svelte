<script lang="ts">
  import {
    language,
    availableLanguages,
    getLanguageName,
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
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
    <span class="lang-code">{currentLang.toUpperCase()}</span>
    <svg
      class="chevron"
      class:open={isOpen}
      width="12"
      height="12"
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
          <span class="item-code">{lang.toUpperCase()}</span>
          <span class="item-name">{getLanguageName(lang)}</span>
          {#if lang === currentLang}
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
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
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 34px;
    padding: 0 0.6rem;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 0.78rem;
    font-weight: 500;
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .lang-button:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }

  .lang-code {
    letter-spacing: 0.04em;
    font-family: var(--font-mono);
    font-size: 0.72rem;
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
    top: calc(100% + 6px);
    right: 0;
    min-width: 158px;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-lg);
    padding: 0.3rem;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    width: 100%;
    padding: 0.5rem 0.65rem;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 0.82rem;
    text-align: left;
    transition: background-color var(--transition-fast), color var(--transition-fast);
  }

  .dropdown-item:hover {
    background: var(--bg-card-hover);
    color: var(--text-primary);
  }

  .dropdown-item.active {
    color: var(--accent-primary);
    background: var(--accent-primary-tint);
    font-weight: 600;
  }

  .item-code {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--text-muted);
    width: 1.5rem;
  }

  .dropdown-item.active .item-code {
    color: var(--accent-primary);
  }

  .item-name {
    flex: 1;
  }

  .dropdown-item svg {
    color: var(--accent-primary);
    flex-shrink: 0;
  }
</style>
