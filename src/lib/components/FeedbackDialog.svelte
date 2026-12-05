<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { t } from "$lib/i18n";
  import {
    FEEDBACK_EMAIL,
    feedbackState,
    closeFeedback,
    buildFeedbackParts,
    type FeedbackTopic,
  } from "$lib/feedback.svelte";

  let dialogEl: HTMLDialogElement | undefined = $state();
  let textareaEl: HTMLTextAreaElement | undefined = $state();

  let topic: FeedbackTopic = $state("fix");
  let contextLabel = $state("");
  let message = $state("");
  let touched = $state(false);
  let submitAttempted = $state(false);
  let statusNotice = $state("");
  let copyStatus = $state("");

  const trimmedLength = $derived(message.trim().length);
  const showError = $derived((touched || submitAttempted) && trimmedLength < 8);
  const errorText = $derived(
    trimmedLength === 0
      ? $t.feedbackErrorEmpty
      : $t.feedbackErrorShort,
  );

  const pageUrl = $derived(
    typeof window !== "undefined"
      ? `${window.location.origin}${feedbackState.pagePath || page.url.pathname + page.url.search}`
      : `https://filmreference.ron.nyc${feedbackState.pagePath || page.url.pathname}`,
  );

  const parts = $derived(
    buildFeedbackParts({
      topic,
      contextLabel,
      pageUrl,
      message,
    }),
  );

  const topicOptions = $derived([
    { id: "fix" as const, label: $t.feedbackTopicFix },
    { id: "datasheet" as const, label: $t.feedbackTopicDatasheet },
    { id: "bug" as const, label: $t.feedbackTopicBug },
    { id: "idea" as const, label: $t.feedbackTopicIdea },
  ]);

  $effect(() => {
    if (!dialogEl) return;
    if (feedbackState.open) {
      topic = feedbackState.topic;
      contextLabel = feedbackState.contextLabel;
      touched = false;
      submitAttempted = false;
      statusNotice = "";
      copyStatus = "";
      if (!dialogEl.open) {
        dialogEl.showModal();
      }
    } else if (dialogEl.open) {
      dialogEl.close();
    }
  });

  onMount(() => {
    if (!dialogEl) return;

    // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialogEl!.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        if (dialogEl?.open) {
          pressedOutside = outside(e);
        }
      };
      const onPointerUp = (e: PointerEvent) => {
        if (dialogEl?.open && pressedOutside && outside(e)) {
          dialogEl.close();
        }
        pressedOutside = false;
      };
      dialogEl.addEventListener("pointerdown", onPointerDown);
      dialogEl.addEventListener("pointerup", onPointerUp);
      return () => {
        dialogEl?.removeEventListener("pointerdown", onPointerDown);
        dialogEl?.removeEventListener("pointerup", onPointerUp);
      };
    }
  });

  function handleDialogClose() {
    if (dialogEl) {
      dialogEl.returnValue = "";
    }
    closeFeedback();
  }

  function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    submitAttempted = true;
    if (trimmedLength < 8) {
      textareaEl?.focus();
      return;
    }
    window.location.href = parts.mailtoUrl;
    statusNotice = $t.feedbackOpenedHint;
  }

  async function copyText(text: string, label: string) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      copyStatus = label;
    } catch {
      copyStatus = FEEDBACK_EMAIL;
    }
  }
</script>

<!-- Native modal dialog: no role="dialog" or aria-modal needed -->
<dialog
  bind:this={dialogEl}
  class="feedback-dialog"
  aria-labelledby="feedback-dialog-title"
  onclose={handleDialogClose}
  {...({ closedby: "any" } as Record<string, string>)}
>
  <div class="dialog-inner">
    <header class="dialog-header">
      <div>
        <h1 id="feedback-dialog-title">{$t.feedbackTitle}</h1>
        <p class="dialog-subtitle">{$t.feedbackIntro}</p>
      </div>
      <button
        type="button"
        class="close-btn"
        aria-label={$t.feedbackClose}
        onclick={() => dialogEl?.close()}
      >
        <svg
          width="18"
          height="18"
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
    </header>

    <form class="feedback-form" onsubmit={handleSubmit} novalidate>
      <fieldset class="topic-fieldset">
        <legend>{$t.feedbackTopicLabel}</legend>
        <div class="topic-grid">
          {#each topicOptions as opt}
            <label class="topic-option" class:selected={topic === opt.id}>
              <input
                type="radio"
                name="topic"
                value={opt.id}
                checked={topic === opt.id}
                onchange={() => (topic = opt.id)}
              />
              <span>{opt.label}</span>
            </label>
          {/each}
        </div>
      </fieldset>

      <div class="form-field">
        <label for="feedback-context">{$t.feedbackContextLabel}</label>
        <input
          id="feedback-context"
          name="context"
          type="text"
          bind:value={contextLabel}
          placeholder={$t.feedbackContextPlaceholder}
          autocomplete="off"
        />
      </div>

      <div class="form-field">
        <label for="feedback-message">
          {$t.feedbackMessageLabel} <span class="req" aria-hidden="true">*</span>
        </label>
        <!-- svelte-ignore a11y_autofocus -->
        <textarea
          bind:this={textareaEl}
          id="feedback-message"
          name="message"
          rows="4"
          required
          minlength="8"
          autofocus
          bind:value={message}
          placeholder={$t.feedbackMessagePlaceholder}
          aria-invalid={showError ? "true" : undefined}
          aria-describedby={showError ? "feedback-message-error" : "feedback-message-hint"}
          onblur={() => (touched = true)}
          oninput={() => {
            if (trimmedLength >= 8 && submitAttempted) {
              submitAttempted = false;
            }
          }}
        ></textarea>
        {#if showError}
          <p id="feedback-message-error" class="field-error" role="alert">
            {errorText}
          </p>
        {:else}
          <p id="feedback-message-hint" class="field-hint">
            {$t.feedbackMessageHint}
          </p>
        {/if}
      </div>

      <div class="dialog-actions">
        <button type="submit" class="submit-btn">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span>{$t.feedbackSubmit}</span>
        </button>

        <div class="secondary-actions">
          <button
            type="button"
            class="helper-btn"
            onclick={() => copyText(FEEDBACK_EMAIL, $t.feedbackCopiedEmail)}
          >
            {$t.feedbackCopyEmail}
          </button>
          {#if trimmedLength > 0}
            <button
              type="button"
              class="helper-btn"
              onclick={() =>
                copyText(
                  `To: ${FEEDBACK_EMAIL}\nSubject: ${parts.subject}\n\n${parts.body}`,
                  $t.feedbackCopiedNote,
                )}
            >
              {$t.feedbackCopyNote}
            </button>
          {/if}
        </div>
      </div>

      <div class="dialog-status" role="status" aria-live="polite">
        {#if copyStatus}
          <p class="status-ok">{copyStatus}</p>
        {:else if statusNotice}
          <p class="status-ok">
            {statusNotice}
            <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a>.
          </p>
        {:else}
          <p class="status-muted">
            {$t.feedbackDirectLabel}
            <a href={`mailto:${FEEDBACK_EMAIL}`}>{FEEDBACK_EMAIL}</a>
          </p>
        {/if}
      </div>
    </form>
  </div>
</dialog>

<style>
  dialog.feedback-dialog {
    margin: auto;
    max-width: min(540px, calc(100vw - 2rem));
    width: 100%;
    max-height: calc(100dvh - 2rem);
    border: 1px solid var(--border-medium);
    border-radius: var(--radius-lg);
    background: var(--bg-secondary);
    color: var(--text-primary);
    padding: 0;
    box-shadow: var(--shadow-lg);
    overflow: auto;
  }

  dialog.feedback-dialog:modal {
    overscroll-behavior: contain;
  }

  dialog.feedback-dialog::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgba(5, 5, 10, 0.65);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .dialog-inner {
    padding: 1.35rem 1.45rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .dialog-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
  }

  .dialog-header h1 {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0;
    color: var(--text-primary);
  }

  .dialog-subtitle {
    font-size: 0.85rem;
    color: var(--text-secondary);
    margin: 0.25rem 0 0;
    line-height: 1.5;
  }

  .close-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 40px;
    min-height: 40px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    flex-shrink: 0;
    transition: background var(--transition-fast), color var(--transition-fast);
  }

  .close-btn:hover {
    background: var(--bg-card-hover);
    color: var(--text-primary);
  }

  .feedback-form {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }

  .topic-fieldset {
    border: 0;
    padding: 0;
    margin: 0;
  }

  .topic-fieldset legend {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 0.5rem;
  }

  .topic-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
  }

  .topic-option {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.6rem 0.75rem;
    min-height: 48px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-medium);
    background: var(--bg-card);
    font-size: 0.84rem;
    color: var(--text-secondary);
    cursor: pointer;
    transition: border-color var(--transition-fast), background var(--transition-fast), color var(--transition-fast);
  }

  .topic-option:hover {
    background: var(--bg-card-hover);
    color: var(--text-primary);
  }

  .topic-option.selected {
    border-color: var(--accent-primary);
    background: var(--accent-primary-tint);
    color: var(--text-primary);
    font-weight: 500;
  }

  .topic-option input[type="radio"] {
    accent-color: var(--accent-primary);
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    margin: 0;
  }

  .form-field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .form-field label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .req {
    color: var(--accent-danger);
  }

  .form-field input[type="text"],
  .form-field textarea {
    font: inherit;
    font-size: max(1rem, 1em);
    line-height: 1.5;
    padding: 0.65rem 0.8rem;
    min-height: 48px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-medium);
    background: var(--bg-card);
    color: var(--text-primary);
    width: 100%;
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  }

  .form-field textarea {
    resize: vertical;
    min-height: 112px;
  }

  .form-field input[type="text"]:focus,
  .form-field textarea:focus {
    outline: none;
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 3px var(--accent-primary-tint);
  }

  .form-field textarea[aria-invalid="true"] {
    border-color: var(--accent-danger);
  }

  .field-hint {
    font-size: 0.78rem;
    color: var(--text-muted);
    margin: 0;
  }

  .field-error {
    font-size: 0.8rem;
    color: var(--accent-danger);
    font-weight: 500;
    margin: 0;
  }

  .dialog-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
  }

  .submit-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0.6rem 1.2rem;
    border-radius: var(--radius-sm);
    background: var(--accent-primary);
    color: var(--accent-primary-ink);
    font-size: 0.88rem;
    font-weight: 600;
    transition: background-color var(--transition-fast);
  }

  .submit-btn:hover {
    background: var(--accent-primary-hover);
  }

  .secondary-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .helper-btn {
    min-height: 44px;
    padding: 0.5rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-medium);
    background: var(--bg-card);
    color: var(--text-secondary);
    font-size: 0.82rem;
    font-weight: 500;
    transition: background var(--transition-fast), color var(--transition-fast), border-color var(--transition-fast);
  }

  .helper-btn:hover {
    background: var(--bg-card-hover);
    color: var(--text-primary);
  }

  .dialog-status {
    min-height: 1.4rem;
    font-size: 0.8rem;
    line-height: 1.45;
  }

  .dialog-status p {
    margin: 0;
  }

  .status-muted {
    color: var(--text-muted);
  }

  .status-ok {
    color: var(--accent-success);
    font-weight: 500;
  }

  .dialog-status a {
    color: var(--accent-primary);
    text-decoration: underline;
  }

  @media (max-width: 520px) {
    .topic-grid {
      grid-template-columns: 1fr;
    }

    .dialog-inner {
      padding: 1.15rem;
    }

    .submit-btn {
      width: 100%;
    }
  }
</style>
