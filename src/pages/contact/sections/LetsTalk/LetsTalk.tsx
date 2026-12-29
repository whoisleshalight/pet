import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { PageContainer } from "../../../../components/ui/PageContainer/index";
import { Section } from "../../../../components/ui/Section/index";
import { contactFieldLimits, parseContactSubmission } from "../../../../features/contact/contactForm";
import type { ContactSubmission } from "../../../../features/contact/contactForm";
import { submitContactForm } from "../../../../features/contact/submitContactForm";
import { Spinner } from "../../../../components/ui/Spinner";
import type { FormEvent } from "react";
import styles from "./LetsTalk.module.scss";

type SubmissionState = { status: "idle" } | { status: "submitting" } | { status: "success" } | { status: "error"; message: string };
type ContactField = keyof ContactSubmission;
type ContactFieldErrors = Partial<Record<ContactField, boolean>>;

function isContactFieldInvalid(field: ContactField, value: unknown): boolean {
  if (typeof value !== "string") {
    return true;
  }

  const length = value.trim().length;
  return length === 0 || length > contactFieldLimits[field];
}

export function LetsTalk() {
  const [submissionState, setSubmissionState] = useState<SubmissionState>({ status: "idle" });
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const isSubmittingReference = useRef(false);
  const isSubmitting = submissionState.status === "submitting";
  const isSuccess = submissionState.status === "success";
  let formClassName = styles.form;

  if (isSubmitting) {
    formClassName += ` ${styles.isSubmitting}`;
  }

  if (isSuccess) {
    formClassName += ` ${styles.isSuccess}`;
  }

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    const successTimeout = window.setTimeout(() => {
      setSubmissionState({ status: "idle" });
    }, 3000);

    return () => window.clearTimeout(successTimeout);
  }, [isSuccess]);

  function handleFieldChange(field: ContactField, value: string): void {
    setFieldErrors((previousErrors) => {
      if (previousErrors[field] === undefined) {
        return previousErrors;
      }

      const hasError = isContactFieldInvalid(field, value);

      if (previousErrors[field] === hasError) {
        return previousErrors;
      }

      return { ...previousErrors, [field]: hasError };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (isSubmittingReference.current || isSuccess) {
      return;
    }

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const nextFieldErrors = {
      name: isContactFieldInvalid("name", values.name),
      message: isContactFieldInvalid("message", values.message),
      contact: isContactFieldInvalid("contact", values.contact),
    };
    setFieldErrors(nextFieldErrors);
    const submission = parseContactSubmission(values);

    if (!submission) {
      setSubmissionState({ status: "idle" });

      const fieldOrder = ["name", "message", "contact"] as const;
      const firstInvalidField = fieldOrder.find((field) => nextFieldErrors[field]);
      const control = firstInvalidField ? form.elements.namedItem(firstInvalidField) : null;

      if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
        control.focus();
      }

      return;
    }

    isSubmittingReference.current = true;
    setSubmissionState({ status: "submitting" });

    try {
      await submitContactForm(submission);
      form.reset();
      setFieldErrors({});
      setSubmissionState({ status: "success" });
    } catch {
      setSubmissionState({ status: "error", message: "Your message could not be sent. Please try again later or contact me by email." });
    } finally {
      isSubmittingReference.current = false;
    }
  }

  return (
    <Section className={styles.letsTalk}>
      <PageContainer>
        <h1 className={styles.title}>Let’s Talk!</h1>

        <form
          className={formClassName}
          aria-busy={isSubmitting}
          noValidate
          onSubmit={handleSubmit}
          onChange={() => {
            if (submissionState.status === "success" || submissionState.status === "error") {
              setSubmissionState({ status: "idle" });
            }
          }}
        >
          <div className={styles.loader} aria-hidden="true">
            <Spinner size={32} className={styles.spinner} />
            <p className={styles.result}>Thank you! Your message has been sent. I’ll be in touch soon.</p>
          </div>
          <fieldset className={styles.fields} disabled={isSubmitting || isSuccess}>
            <p className={styles.sentence}>
              <label htmlFor="contact-name">Hey Oleksii, my name is</label>
              <input
                id="contact-name"
                className={styles.textInput}
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your Name *"
                maxLength={contactFieldLimits.name}
                aria-invalid={fieldErrors.name || undefined}
                onChange={(event) => handleFieldChange("name", event.currentTarget.value)}
                required
              />
              <span>.</span>
              <textarea
                id="contact-message"
                className={styles.messageInput}
                name="message"
                placeholder="Message *"
                maxLength={contactFieldLimits.message}
                aria-label="Message"
                aria-invalid={fieldErrors.message || undefined}
                onChange={(event) => handleFieldChange("message", event.currentTarget.value)}
                required
              />
            </p>

            <div className={styles.sentence}>
              <label htmlFor="contact-details">You can contact me at</label>
              <input
                id="contact-details"
                className={styles.textInput}
                type="text"
                name="contact"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Any contact that works for you *"
                aria-describedby="contact-details-hint"
                maxLength={contactFieldLimits.contact}
                aria-invalid={fieldErrors.contact || undefined}
                onChange={(event) => handleFieldChange("contact", event.currentTarget.value)}
                required
              />
              <span id="contact-details-hint">(Email, phone, Telegram or any other way you prefer).</span>
            </div>

            <div className={styles.closing}>
              <p className={styles.legalNotice}>
                By submitting, you agree to our{" "}
                <Link viewTransition className={styles.legalText} to={routePaths.termsOfService}>
                  Terms
                </Link>{" "}
                and{" "}
                <Link viewTransition className={styles.legalText} to={routePaths.privacyPolicy}>
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </fieldset>

          <div
            className={styles.submissionNotice}
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-error={submissionState.status === "error"}
          >
            {isSubmitting && <p>Sending your message…</p>}
            {submissionState.status === "success" && <p>Thank you! Your message has been sent. I’ll be in touch soon.</p>}
            {submissionState.status === "error" && <p>{submissionState.message}</p>}
          </div>
          <button className={styles.submitButton} type="submit" disabled={isSubmitting || isSuccess}>
            <span>Get in Touch</span>
            <svg className={styles.submitArrow} viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M4 12h15M12 5l7 7-7 7" />
            </svg>
          </button>
        </form>
      </PageContainer>
    </Section>
  );
}
