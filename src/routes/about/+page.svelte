<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import SiteFooter from "$lib/components/SiteFooter.svelte";
  import { filmFaqs, faqSchema, structuredData } from "$lib/seo";
  import { t } from "$lib/i18n";
  import { openFeedback, FEEDBACK_EMAIL } from "$lib/feedback.svelte";
</script>

<SeoHead
  title="About & Film Photography FAQ | Film Color Reference"
  description="Learn how Film Color Reference compares film stocks, documents sources and handles missing data. Read answers about film color, datasheets and resolution."
/>
<svelte:head>
  {@html `<script type="application/ld+json">${structuredData(faqSchema())}</script>`}
</svelte:head>

<div class="about-container">
  <main id="main-content" class="about-content">
    <header class="hero-section">
      <div class="hero-identity">
        <img
          src="/favicon.svg"
          alt=""
          width="64"
          height="64"
          class="hero-logo"
          aria-hidden="true"
        />
        <div>
          <h1>About Film Color Reference</h1>
          <p class="tagline">{$t.appSubtitle}</p>
        </div>
      </div>

      <nav class="about-jump-nav" aria-label="About sections">
        <a href="#story">Story</a>
        <a href="#standards">How data works</a>
        <a href="#faq">FAQ</a>
        <a href="#credits">Credits &amp; resources</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <section class="content-section" id="story">
      <h2>{$t.whyBuiltTitle}</h2>
      <p>{$t.whyBuiltP1}</p>
      <p>
        {#each $t.whyBuiltP2.split("<LINK>") as part, i}
          <span>{part}</span>
          {#if i < $t.whyBuiltP2.split("<LINK>").length - 1}
            <a
              href="https://www.youtube.com/watch?v=AVFTtE-8C94"
              target="_blank"
              rel="noopener noreferrer"
            >
              {$t.attributionLink}
            </a>
          {/if}
        {/each}
      </p>
      <p>{$t.whyBuiltP3}</p>
    </section>

    <section class="content-section" id="standards">
      <h2>{$t.howItWorksTitle}</h2>
      <p>{$t.howItWorksIntro}</p>
      <ul class="feature-list">
        <li>
          <span class="feature-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </span>
          <div>
            <strong>Manufacturer specs</strong>
            <span>
              ISO/EI, process, formats, film version, and current production status come straight from the makers' own documentation.
            </span>
          </div>
        </li>
        <li>
          <span class="feature-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="3" x2="12" y2="21" />
              <line x1="3" y1="12" x2="21" y2="12" />
            </svg>
          </span>
          <div>
            <strong>Color comparisons</strong>
            <span>
              Every color note stays tied to its workflow and source, so you can see how confident the data is and what remains unknown.
            </span>
          </div>
        </li>
        <li>
          <span class="feature-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </span>
          <div>
            <strong>Direct video timestamps</strong>
            <span>
              PARVEC color observations link back to the exact second in the video, while original video frames stay archived privately unless cleared.
            </span>
          </div>
        </li>
      </ul>
      <p>{$t.howItWorksOutro}</p>
      <div class="research-link-card">
        <a href="/research">
          Explore film datasheets, families &amp; resolution research →
        </a>
      </div>
    </section>

    <section class="content-section" id="faq">
      <h2>Film photography questions</h2>
      <div class="faq-list">
        {#each filmFaqs as faq}
          <details class="faq-item">
            <summary>
              <span>{faq.question}</span>
              <svg class="faq-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </summary>
            <p>{faq.answer}</p>
          </details>
        {/each}
      </div>
      <p class="faq-footer-links">
        <a href="/">Compare film stocks</a> ·
        <a href="/research">Browse datasheets and research</a>
      </p>
    </section>

    <section class="content-section" id="credits">
      <h2>{$t.creditsTitle}</h2>
      <div class="credit-grid">
        <article class="credit-card">
          <div class="credit-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="2" width="20" height="20" rx="2.5" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
          </div>
          <div class="credit-content">
            <h3>{$t.researchData}</h3>
            <p>{$t.researchDataDesc}</p>
          </div>
        </article>

        <article class="credit-card">
          <div class="credit-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <div class="credit-content">
            <h3>{$t.development}</h3>
            <p>{$t.developmentDesc}</p>
          </div>
        </article>

        <article class="credit-card">
          <div class="credit-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <div class="credit-content">
            <h3>{$t.filmKnowledge}</h3>
            <p>{$t.filmKnowledgeDesc}</p>
            <ul class="resource-links">
              <li>
                <a href="https://www.youtube.com/watch?v=TCxoZlFqzwA" target="_blank" rel="noopener noreferrer">
                  How Does Film ACTUALLY Work? (It's MAGIC) [Photos and Development] ↗
                </a>
              </li>
              <li>
                <a href="https://www.youtube.com/watch?v=HQKy1KJpSVc" target="_blank" rel="noopener noreferrer">
                  How Does Kodak Make Film? (Kodak Factory Tour Part 1 of 3) ↗
                </a>
              </li>
              <li>
                <a href="https://www.youtube.com/watch?v=cAAJUHwh9F4" target="_blank" rel="noopener noreferrer">
                  How Does Kodak Make Film? (Kodak Factory Tour Part 2 of 3) ↗
                </a>
              </li>
              <li>
                <a href="https://www.youtube.com/watch?v=mrJP82ZZiag" target="_blank" rel="noopener noreferrer">
                  This Thing is Crazy Fast - Kodak Part 3 ↗
                </a>
              </li>
              <li>
                <a href="https://filmcolors.org" target="_blank" rel="noopener noreferrer">
                  Timeline of Historical Colors in Photography and Film in Chronological Order ↗
                </a>
              </li>
            </ul>
          </div>
        </article>
      </div>
    </section>

    <section class="content-section feedback-section" id="contact">
      <h2>Spotted a mistake or have a suggestion?</h2>
      <p>
        This is an independent project, and film stocks, links, and datasheets change all the time. If you notice a broken PDF, a missing emulsion, a typo, or an idea to make the site more useful, drop a note.
      </p>
      <div class="feedback-actions">
        <button
          type="button"
          class="feedback-primary-btn"
          onclick={() => openFeedback({ topic: "fix", contextLabel: "About page" })}
        >
          Send a note
        </button>
        <span class="feedback-email-text">
          or email <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a>
        </span>
      </div>
    </section>

    <div class="cta-section">
      <a href="/" class="cta-button">
        {$t.startComparing} →
      </a>
    </div>
  </main>

  <SiteFooter topic="idea" contextLabel="About page" pagePath="/about" />
</div>

<style>
  .about-container {
    min-height: calc(100dvh - var(--site-header-height, 54px));
    display: flex;
    flex-direction: column;
  }

  .about-content {
    flex: 1;
    width: 100%;
    max-width: 760px;
    margin: 0 auto;
    padding: 2rem 1.5rem 3.5rem;
  }

  .hero-section {
    padding-bottom: 1.5rem;
    margin-bottom: 2.25rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .hero-identity {
    display: flex;
    align-items: center;
    gap: 1.1rem;
  }

  .hero-logo {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .hero-section h1 {
    font-size: 1.95rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-primary);
    letter-spacing: -0.025em;
  }

  .tagline {
    font-size: 0.96rem;
    color: var(--text-secondary);
    margin: 0.25rem 0 0;
  }

  .about-jump-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1.1rem;
    margin-top: 1.15rem;
    font-size: 0.82rem;
  }

  .about-jump-nav a {
    color: var(--text-secondary);
    font-weight: 500;
  }

  .about-jump-nav a:hover {
    color: var(--accent-primary);
  }

  .content-section {
    margin-bottom: 2.5rem;
    scroll-margin-top: 72px;
  }

  .content-section h2 {
    font-size: 1.28rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.85rem;
  }

  .content-section p {
    font-size: 0.93rem;
    color: var(--text-secondary);
    line-height: 1.72;
    max-width: 68ch;
    margin-bottom: 0.85rem;
  }

  .feature-list {
    list-style: none;
    padding: 0;
    margin: 1.15rem 0;
    display: grid;
    gap: 0.7rem;
  }

  .feature-list li {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    padding: 0.95rem 1.05rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .feature-icon,
  .credit-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: var(--radius-sm);
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    color: var(--accent-primary);
    flex-shrink: 0;
  }

  .feature-list strong {
    display: block;
    color: var(--text-primary);
    font-size: 0.92rem;
    margin-bottom: 0.15rem;
  }

  .feature-list span {
    color: var(--text-secondary);
    font-size: 0.86rem;
    line-height: 1.58;
  }

  .research-link-card {
    margin: 1.15rem 0 0;
    padding: 0.85rem 1.05rem;
    background: var(--accent-primary-tint);
    border: 1px solid var(--accent-primary-border);
    border-radius: var(--radius-md);
  }

  .research-link-card a {
    color: var(--accent-primary);
    font-size: 0.88rem;
    font-weight: 600;
  }

  /* Styled FAQ Accordion */
  .faq-list {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    background: var(--bg-card);
    overflow: hidden;
  }

  .faq-item {
    border-bottom: 1px solid var(--border-subtle);
  }

  .faq-item:last-child {
    border-bottom: 0;
  }

  .faq-item summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.9rem 1.05rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
    cursor: pointer;
    list-style: none;
    transition: background-color var(--transition-fast);
  }

  .faq-item summary::-webkit-details-marker {
    display: none;
  }

  .faq-item summary:hover {
    background: var(--bg-card-hover);
  }

  .faq-chevron {
    color: var(--text-muted);
    flex-shrink: 0;
    transition: transform var(--transition-fast);
  }

  .faq-item[open] .faq-chevron {
    transform: rotate(180deg);
    color: var(--accent-primary);
  }

  .faq-item p {
    padding: 0 1.05rem 0.95rem;
    margin: 0;
    font-size: 0.88rem;
    line-height: 1.65;
    color: var(--text-secondary);
  }

  .faq-footer-links {
    margin-top: 0.85rem;
    font-size: 0.85rem !important;
  }

  .credit-grid {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .credit-card {
    display: flex;
    gap: 0.95rem;
    padding: 1.05rem 1.15rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .credit-content {
    flex: 1;
    min-width: 0;
  }

  .credit-content h3 {
    font-size: 0.96rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.25rem;
  }

  .credit-content p {
    font-size: 0.87rem;
    line-height: 1.6;
    margin: 0;
  }

  .resource-links {
    list-style: none;
    padding: 0;
    margin-top: 0.85rem;
    display: grid;
    gap: 0.45rem;
  }

  .resource-links li a {
    color: var(--text-secondary);
    font-size: 0.84rem;
  }

  .resource-links li a:hover {
    color: var(--accent-primary);
    text-decoration: underline;
  }

  .feedback-section {
    padding: 1.25rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .feedback-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
    margin-top: 0.75rem;
  }

  .feedback-primary-btn,
  .cta-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 42px;
    padding: 0.55rem 1.25rem;
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
    font-size: 0.88rem;
    font-weight: 600;
    border-radius: var(--radius-sm);
    text-decoration: none;
    transition: background-color var(--transition-fast);
  }

  .feedback-primary-btn:hover,
  .cta-button:hover {
    background: var(--accent-primary-hover);
    color: var(--accent-primary-ink);
  }

  .feedback-email-text {
    font-size: 0.85rem;
    color: var(--text-secondary);
  }

  .cta-section {
    margin: 2rem 0 0.5rem;
  }

  @media (max-width: 640px) {
    .about-content {
      padding: 1.5rem 1rem 2.5rem;
    }

    .hero-identity {
      align-items: flex-start;
    }

    .credit-card {
      flex-direction: column;
      gap: 0.65rem;
    }
  }
</style>
