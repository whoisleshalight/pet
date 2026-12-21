export const contactFieldLimits = {
  name: 100,
  company: 150,
  email: 254,
  message: 2500,
};

export const budgetOptions = [
  { value: "5000-10000", label: "$5,000 – $10,000" },
  { value: "10000-20000", label: "$10,000 – $20,000" },
  { value: "20000-plus", label: "$20,000 +" },
];

export const timeframeOptions = [
  { value: "as-soon-as-possible", label: "As soon as possible" },
  { value: "next-month", label: "Next month" },
  { value: "whenever-available", label: "Whenever you’re available" },
];

export interface ContactSubmission {
  name: string;
  company: string;
  email: string;
  message: string;
  budget: string;
  timeframe: string;
}

export function parseContactSubmission(value: unknown): ContactSubmission | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  if (
    !("name" in value) ||
    typeof value.name !== "string" ||
    !("company" in value) ||
    typeof value.company !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string" ||
    !("message" in value) ||
    typeof value.message !== "string" ||
    !("budget" in value) ||
    typeof value.budget !== "string" ||
    !("timeframe" in value) ||
    typeof value.timeframe !== "string"
  ) {
    return null;
  }

  const submission = {
    name: value.name.trim(),
    company: value.company.trim(),
    email: value.email.trim(),
    message: value.message.trim(),
    budget: value.budget,
    timeframe: value.timeframe,
  };

  if (
    !submission.name ||
    submission.name.length > contactFieldLimits.name ||
    submission.company.length > contactFieldLimits.company ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submission.email) ||
    submission.email.length > contactFieldLimits.email ||
    !submission.message ||
    submission.message.length > contactFieldLimits.message ||
    !budgetOptions.some((option) => option.value === submission.budget) ||
    !timeframeOptions.some((option) => option.value === submission.timeframe)
  ) {
    return null;
  }

  return submission;
}
