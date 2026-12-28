export const contactFieldLimits = {
  name: 100,
  contact: 500,
  message: 2500,
};

export interface ContactSubmission {
  name: string;
  contact: string;
  message: string;
}

export function parseContactSubmission(value: unknown): ContactSubmission | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  if (
    !("name" in value) ||
    typeof value.name !== "string" ||
    !("contact" in value) ||
    typeof value.contact !== "string" ||
    !("message" in value) ||
    typeof value.message !== "string"
  ) {
    return null;
  }

  const submission = {
    name: value.name.trim(),
    contact: value.contact.trim(),
    message: value.message.trim(),
  };

  if (
    !submission.name ||
    submission.name.length > contactFieldLimits.name ||
    !submission.contact ||
    submission.contact.length > contactFieldLimits.contact ||
    !submission.message ||
    submission.message.length > contactFieldLimits.message
  ) {
    return null;
  }

  return submission;
}
