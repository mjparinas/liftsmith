// The website's contact form (/contact/). It posts to /api/feedback/, the same route as in-app feedback, with
// `source: "contact"` and one of these topics, so every message reaches the same inbox with the sender as Reply-To.
import type { FeedbackKind } from "./feedback";

export const CONTACT_TOPICS: { id: string; label: string; kind: FeedbackKind }[] = [
  { id: "question", label: "A question about the app", kind: "other" },
  { id: "problem", label: "Something isn't working", kind: "bug" },
  { id: "idea", label: "An idea or a feature request", kind: "idea" },
  { id: "billing", label: "Pro, billing or a refund", kind: "other" },
  { id: "privacy", label: "A privacy or data request", kind: "other" },
  { id: "press", label: "Press, creators or partnerships", kind: "other" },
];

/** The contact form with its topic picked (read by ContactForm from `?topic=`). */
export const contactHref = (topic: string) => `/contact/?topic=${topic}`;

/** The topic each help page's "Still stuck?" link picks (help topics in faqs.ts HELP). */
export const HELP_CONTACT_TOPIC: Record<string, string> = {
  basics: "question",
  training: "question",
  data: "privacy",
  billing: "billing",
  trouble: "problem",
};

/** Somewhere useful to go after sending, by topic. Press has none: it waits for a person. */
export const CONTACT_NEXT: Record<string, { text: string; href: string; link: string }> = {
  question: { text: "While you wait, your answer may already be in", href: "/help/", link: "help and questions" },
  problem: { text: "While you wait, check whether it's on our side on the", href: "/status/", link: "status page" },
  idea: { text: "While you wait, vote on other lifters' ideas in the", href: "/community/", link: "community" },
  billing: { text: "While you wait, most billing answers are in", href: "/help/billing/", link: "Pro, trials and billing" },
  privacy: { text: "While you wait, what you can do yourself is in", href: "/help/data/", link: "Your data, accounts and sync" },
};

/** How soon a person replies, said on the contact, help and status pages. */
export const REPLY_TIME = "two working days";

/** The same limit as in-app feedback (checkFeedback in feedbackServer.ts). */
export const CONTACT_MAX_MESSAGE = 4000;
