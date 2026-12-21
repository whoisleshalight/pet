import type { ContactSubmission } from "./contactForm";

export async function submitContactForm(submission: ContactSubmission): Promise<void> {
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(submission),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error("Contact submission failed.");
  }

  const result: unknown = await response.json();

  if (typeof result !== "object" || result === null || !("success" in result) || result.success !== true) {
    throw new Error("Contact submission was not confirmed.");
  }
}
