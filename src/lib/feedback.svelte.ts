export const FEEDBACK_EMAIL = "ronny@coste.cc";

export type FeedbackTopic = "fix" | "datasheet" | "bug" | "idea";

interface FeedbackState {
  open: boolean;
  topic: FeedbackTopic;
  contextLabel: string;
  pagePath: string;
}

export const feedbackState: FeedbackState = $state({
  open: false,
  topic: "fix",
  contextLabel: "",
  pagePath: "",
});

export function openFeedback(options?: {
  topic?: FeedbackTopic;
  contextLabel?: string;
  pagePath?: string;
}) {
  feedbackState.topic = options?.topic ?? "fix";
  feedbackState.contextLabel = options?.contextLabel ?? "";
  feedbackState.pagePath =
    options?.pagePath ??
    (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
  feedbackState.open = true;
}

export function closeFeedback() {
  feedbackState.open = false;
}

const topicSubjectTags: Record<FeedbackTopic, string> = {
  fix: "Fix / correction",
  datasheet: "Datasheet / film stock",
  bug: "Site bug",
  idea: "Suggestion",
};

export function buildFeedbackParts(input: {
  topic: FeedbackTopic;
  contextLabel: string;
  pageUrl: string;
  message: string;
}) {
  const tag = topicSubjectTags[input.topic];
  const ctx = input.contextLabel.trim();
  const subject = ctx
    ? `[Film Color Reference] ${tag}: ${ctx}`
    : `[Film Color Reference] ${tag}`;

  const lines = [
    input.message.trim(),
    "",
    "---",
    `Topic: ${tag}`,
    ...(ctx ? [`Film / context: ${ctx}`] : []),
    `Page: ${input.pageUrl}`,
  ];
  const body = lines.join("\n");
  const mailtoUrl = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return { subject, body, mailtoUrl };
}
