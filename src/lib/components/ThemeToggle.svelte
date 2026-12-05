<script lang="ts">
  import { onMount } from "svelte";
  import { t } from "$lib/i18n";

  let isDark = $state(true);

  onMount(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme) {
        isDark = savedTheme === "dark";
      } else {
        isDark =
          !document.documentElement.classList.contains("light") &&
          window.matchMedia("(prefers-color-scheme: dark)").matches;
      }
    } catch {
      isDark = !document.documentElement.classList.contains("light");
    }
    applyTheme();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystem = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {}
      if (!saved) {
        isDark = e.matches;
        applyTheme();
      }
    };
    media.addEventListener("change", syncSystem);
    return () => media.removeEventListener("change", syncSystem);
  });

  function applyTheme() {
    if (isDark) {
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
    }
  }

  function toggleTheme() {
    isDark = !isDark;
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {}
    applyTheme();
  }
</script>

<button
  type="button"
  class="theme-toggle"
  onclick={toggleTheme}
  role="switch"
  aria-checked={isDark}
  aria-label={isDark ? $t.a11ySwitchToLightMode : $t.a11ySwitchToDarkMode}
  title={isDark ? "Switch to 5000K Lightbox mode" : "Switch to Calibrated Darkroom mode"}
>
  {#if isDark}
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  {:else}
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.5" />
      <line x1="12" y1="2" x2="12" y2="4.5" />
      <line x1="12" y1="19.5" x2="12" y2="22" />
      <line x1="4.93" y1="4.93" x2="6.7" y2="6.7" />
      <line x1="17.3" y1="17.3" x2="19.07" y2="19.07" />
      <line x1="2" y1="12" x2="4.5" y2="12" />
      <line x1="19.5" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="19.07" x2="6.7" y2="17.3" />
      <line x1="17.3" y1="6.7" x2="19.07" y2="4.93" />
    </svg>
  {/if}
</button>

<style>
  .theme-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    background: var(--bg-card);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
  }

  .theme-toggle:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-strong);
    color: var(--accent-primary);
  }
</style>
