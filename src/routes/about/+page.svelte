<script lang="ts">
  import SeoHead from "$lib/components/SeoHead.svelte";
  import { filmFaqs, faqSchema, structuredData } from "$lib/seo";
  import { t } from "$lib/i18n";
  import { openFeedback, FEEDBACK_EMAIL } from "$lib/feedback.svelte";
</script>

<SeoHead title="About & Film Photography FAQ | Film Color Reference" description="Learn how Film Color Reference compares film stocks, documents sources and handles missing data. Read answers about film color, datasheets and resolution." />
<svelte:head>
  {@html `<script type="application/ld+json">${structuredData(faqSchema())}</script>`}
</svelte:head>

<div class="about-container">
  <main id="main-content" class="about-content">
    <div class="hero-section">
      <div class="hero-icon" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="2" width="20" height="20" rx="4" />
          <line x1="7" y1="2" x2="7" y2="22" />
          <line x1="17" y1="2" x2="17" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <circle cx="12" cy="7" r="1.5" fill="currentColor" />
          <circle cx="12" cy="17" r="1.5" fill="currentColor" />
        </svg>
      </div>
      <p class="about-kicker">THE STORY BEHIND THE REFERENCE</p>
      <h1>About Film Color Reference</h1>
      <p class="tagline">{$t.appSubtitle}</p>
    </div>

    <section class="content-section">
      <h2>{$t.whyBuiltTitle}</h2>
      <p>{$t.whyBuiltP1}</p>
      <p>
        {#each $t.whyBuiltP2.split("<LINK>") as part, i}
          <span>{part}</span>
          {#if i < $t.whyBuiltP2.split("<LINK>").length - 1}
            <a
              href="https://www.youtube.com/watch?v=AVFTtE-8C94"
              target="_blank"
              rel="noopener noreferrer">{$t.attributionLink}</a
            >
          {/if}
        {/each}
      </p>
      <p>{$t.whyBuiltP3}</p>
    </section>

    <section class="content-section">
      <h2>{$t.howItWorksTitle}</h2>
      <p>{$t.howItWorksIntro}</p>
      <ul class="feature-list">
        <li>
          <span class="color-dot" style="background: var(--accent-primary);"></span>
          <div>
            <strong>Manufacturer specs</strong>
            <span>ISO/EI, process, formats, film version, and current production status come straight from the makers' own docs.</span>
          </div>
        </li>
        <li>
          <span class="color-dot" style="background: var(--accent-secondary);"></span>
          <div>
            <strong>Color comparisons</strong>
            <span>Every color note stays tied to its workflow and source, so you can see how confident the data is and what's still unknown.</span>
          </div>
        </li>
        <li>
          <span class="color-dot" style="background: var(--accent-success);"></span>
          <div>
            <strong>Direct video timestamps</strong>
            <span>PARVEC color observations link right back to the exact second in the video, while original video frames stay private unless cleared.</span>
          </div>
        </li>
      </ul>
      <p>{$t.howItWorksOutro}</p>
      <div class="research-link-card">
        <a href="/research">Explore film datasheets, families &amp; resolution research →</a>
      </div>
    </section>

    <section class="content-section" id="faq">
      <h2>Film photography questions</h2>
      {#each filmFaqs as faq}
        <details><summary>{faq.question}</summary><p>{faq.answer}</p></details>
      {/each}
      <p><a href="/">Compare film stocks</a> or <a href="/research">browse datasheets and research</a>.</p>
    </section>

    <section class="content-section">
      <h2>{$t.creditsTitle}</h2>
      <div class="credit-card">
        <div class="credit-icon" aria-hidden="true">📽️</div>
        <div class="credit-content">
          <h3>{$t.researchData}</h3>
          <p>{$t.researchDataDesc}</p>
        </div>
      </div>
      <div class="credit-card">
        <div class="credit-icon" aria-hidden="true">👨‍💻</div>
        <div class="credit-content">
          <h3>{$t.development}</h3>
          <p>{$t.developmentDesc}</p>
        </div>
      </div>
      <div class="credit-card">
        <div class="credit-icon" aria-hidden="true">🎞️</div>
        <div class="credit-content">
          <h3>{$t.filmKnowledge}</h3>
          <p>{$t.filmKnowledgeDesc}</p>
          <ul class="resource-links">
            <li>
              <a
                href="https://www.youtube.com/watch?v=TCxoZlFqzwA"
                target="_blank"
                rel="noopener noreferrer"
              >
                How Does Film ACTUALLY Work? (It's MAGIC) [Photos and Development] ↗
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/watch?v=HQKy1KJpSVc"
                target="_blank"
                rel="noopener noreferrer"
              >
                How Does Kodak Make Film? (Kodak Factory Tour Part 1 of 3) ↗
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/watch?v=cAAJUHwh9F4"
                target="_blank"
                rel="noopener noreferrer"
              >
                How Does Kodak Make Film? (Kodak Factory Tour Part 2 of 3) ↗
              </a>
            </li>
            <li>
              <a
                href="https://www.youtube.com/watch?v=mrJP82ZZiag"
                target="_blank"
                rel="noopener noreferrer"
              >
                This Thing is Crazy Fast - Kodak Part 3 ↗
              </a>
            </li>
            <li>
              <a
                href="https://filmcolors.org"
                target="_blank"
                rel="noopener noreferrer"
              >
                Timeline of Historical Colors in Photography and Film in Chronological Order ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="content-section feedback-section" id="contact">
      <h2>Spotted a mistake or have a suggestion?</h2>
      <p>
        This is an independent project, and film stocks, links, and datasheets change all the time. If you notice a broken PDF, a missing emulsion, a typo, or an idea to make the site more useful, drop me a note.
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
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
        {$t.startComparing}
      </a>
    </div>
  </main>

  <footer class="about-footer">
    <p>
      {#each $t.madeWith.split("<RONNY>") as part, i}
        <span>{part}</span>
        {#if i < $t.madeWith.split("<RONNY>").length - 1}
          <a href="https://ron.nyc" target="_blank" rel="noopener noreferrer">Ronny</a>
        {/if}
      {/each}
      <span class="footer-dot">•</span>
      <button
        type="button"
        class="footer-feedback-btn"
        onclick={() => openFeedback({ topic: "idea", contextLabel: "About page" })}
      >
        {$t.feedbackButton}
      </button>
    </p>
  </footer>
</div>

<style>
  .about-container {
    min-height: calc(100vh - 60px);
    display: flex;
    flex-direction: column;
  }

  .about-content {
    flex: 1;
    width: 100%;
    max-width: 800px;
    margin: 0 auto;
    padding: 3rem 1.5rem 4rem;
  }

  .hero-section {
    text-align: center;
    margin-bottom: 3.5rem;
    padding-bottom: 2.5rem;
    border-bottom: 1px solid var(--border-subtle);
  }

  .hero-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    background: linear-gradient(135deg, #4c1d95 0%, #4338ca 100%);
    border-radius: var(--radius-lg);
    color: #ffffff;
    margin-bottom: 1.25rem;
    box-shadow: 0 8px 30px rgba(139, 92, 246, 0.35);
  }

  .about-kicker {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.725rem;
    letter-spacing: 0.14em;
    color: var(--accent-primary);
    text-transform: uppercase;
    font-weight: 600;
  }

  .hero-section h1 {
    font-size: clamp(2.2rem, 5vw, 3rem);
    font-weight: 700;
    margin: 0.75rem 0 0.5rem;
    color: var(--text-primary);
    letter-spacing: -0.03em;
  }

  .tagline {
    font-size: 1.1rem;
    color: var(--text-secondary);
    max-width: 600px;
    margin: 0 auto;
  }

  .content-section {
    margin-bottom: 3rem;
  }

  .content-section h2 {
    font-size: 1.4rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 1.25rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid var(--accent-primary);
    display: inline-block;
  }

  .content-section p {
    font-size: 0.95rem;
    color: var(--text-secondary);
    line-height: 1.8;
    margin-bottom: 1rem;
  }

  .feature-list {
    list-style: none;
    padding: 0;
    margin: 1.5rem 0;
    display: grid;
    gap: 0.85rem;
  }

  .feature-list li {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem 1.25rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    transition: all var(--transition-fast);
  }

  .feature-list li:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .color-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-top: 6px;
    flex-shrink: 0;
  }

  .feature-list strong {
    display: block;
    color: var(--text-primary);
    font-size: 0.95rem;
    margin-bottom: 0.2rem;
  }

  .feature-list span {
    color: var(--text-secondary);
    font-size: 0.875rem;
    line-height: 1.6;
  }

  .research-link-card {
    margin: 1.5rem 0;
    padding: 1rem 1.25rem;
    background: rgba(139, 92, 246, 0.08);
    border: 1px solid rgba(139, 92, 246, 0.25);
    border-radius: var(--radius-md);
  }

  .research-link-card a {
    color: var(--accent-primary);
    font-size: 0.9rem;
    font-weight: 500;
  }

  .credit-card {
    display: flex;
    gap: 1.25rem;
    padding: 1.25rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    margin-bottom: 1rem;
    transition: all var(--transition-fast);
  }

  .credit-card:hover {
    background: var(--bg-card-hover);
    border-color: var(--border-medium);
  }

  .credit-icon {
    font-size: 1.5rem;
    line-height: 1;
    flex-shrink: 0;
  }

  .credit-content {
    flex: 1;
  }

  .credit-content h3 {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.35rem;
  }

  .credit-content p {
    font-size: 0.9rem;
    color: var(--text-secondary);
    line-height: 1.6;
    margin: 0;
  }

  .resource-links {
    list-style: none;
    padding: 0;
    margin-top: 1rem;
    display: grid;
    gap: 0.6rem;
  }

  .resource-links li a {
    color: var(--text-secondary);
    font-size: 0.85rem;
    transition: color var(--transition-fast);
  }

  .resource-links li a:hover {
    color: var(--accent-primary);
    text-decoration: underline;
  }

  .cta-section {
    text-align: center;
    margin: 3.5rem 0 2rem;
  }

  .cta-button {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.85rem 2rem;
    background: linear-gradient(135deg, var(--accent-primary) 0%, #6366f1 100%);
    color: #ffffff;
    font-size: 0.95rem;
    font-weight: 600;
    border-radius: var(--radius-md);
    text-decoration: none;
    transition: all var(--transition-fast);
    box-shadow: 0 4px 16px rgba(139, 92, 246, 0.3);
  }

  .cta-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 24px rgba(139, 92, 246, 0.45);
    color: #ffffff;
  }

  .about-footer {
    text-align: center;
    padding: 1.5rem 2rem;
    border-top: 1px solid var(--border-subtle);
    background: var(--glass-bg);
    margin-top: auto;
  }

  .about-footer p {
    font-size: 0.85rem;
    color: var(--text-muted);
    margin: 0;
  }

  .about-footer a {
    color: var(--accent-primary);
  }

  .footer-dot {
    margin: 0 0.45rem;
    color: var(--border-medium);
  }

  .footer-feedback-btn {
    color: var(--accent-primary);
    font-size: inherit;
    font-weight: 500;
    padding: 0;
  }

  .footer-feedback-btn:hover {
    text-decoration: underline;
  }

  .feedback-section {
    padding: 1.5rem;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  .feedback-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.9rem;
    margin-top: 0.75rem;
  }

  .feedback-primary-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.6rem 1.25rem;
    background: var(--accent-primary);
    color: #ffffff;
    font-size: 0.9rem;
    font-weight: 600;
    border-radius: var(--radius-sm);
    transition: background var(--transition-fast);
  }

  .feedback-primary-btn:hover {
    background: var(--accent-primary-hover);
  }

  .feedback-email-text {
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  .feedback-email-text a {
    color: var(--accent-primary);
    font-weight: 500;
  }

  @media (max-width: 640px) {
    .about-content {
      padding: 2rem 1rem 3rem;
    }

    .hero-icon {
      width: 56px;
      height: 56px;
    }

    .hero-icon svg {
      width: 28px;
      height: 28px;
    }

    .credit-card {
      flex-direction: column;
      gap: 0.75rem;
    }
  }
</style>
