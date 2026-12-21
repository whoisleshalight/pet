import { useRef, useState } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { Container } from "../../../../components/ui/Container/index";
import { Section } from "../../../../components/ui/Section/index";
import { Select } from "../../../../components/ui/Select/index";
import { budgetOptions, contactFieldLimits, parseContactSubmission, timeframeOptions } from "../../../../features/contact/contactForm";
import { submitContactForm } from "../../../../features/contact/submitContactForm";
import type { FormEvent } from "react";
import styles from "./LetsTalk.module.scss";

type SubmissionState = { status: "idle" } | { status: "submitting" } | { status: "success" } | { status: "error"; message: string };

export function LetsTalk() {
  const [budget, setBudget] = useState("");
  const [timeframe, setTimeframe] = useState("");
  const [submissionState, setSubmissionState] = useState<SubmissionState>({ status: "idle" });
  const isSubmittingReference = useRef(false);
  const isSubmitting = submissionState.status === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (isSubmittingReference.current) {
      return;
    }

    const form = event.currentTarget;
    const submission = parseContactSubmission(Object.fromEntries(new FormData(form)));

    if (!submission) {
      setSubmissionState({ status: "error", message: "Please check all fields and enter a valid email address." });
      return;
    }

    isSubmittingReference.current = true;
    setSubmissionState({ status: "submitting" });

    try {
      await submitContactForm(submission);
      form.reset();
      setBudget("");
      setTimeframe("");
      setSubmissionState({ status: "success" });
    } catch {
      setSubmissionState({ status: "error", message: "Your message could not be sent. Please try again later or contact me by email." });
    } finally {
      isSubmittingReference.current = false;
    }
  }

  return (
    <Section className={styles.letsTalk}>
      <Container className={styles.container}>
        <div className={styles.layout}>
          <div className={styles.content}>
            <h1 className={styles.title}>Let’s Talk!</h1>

            <form
              className={styles.form}
              onSubmit={handleSubmit}
              onChange={() => {
                if (submissionState.status === "success" || submissionState.status === "error") {
                  setSubmissionState({ status: "idle" });
                }
              }}
            >
              <fieldset className={styles.fields} disabled={isSubmitting}>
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
                    required
                  />
                  <label htmlFor="contact-company">and I’m writing from</label>
                  <input
                    id="contact-company"
                    className={styles.textInput}
                    type="text"
                    name="company"
                    autoComplete="organization"
                    placeholder="Company Name"
                    maxLength={contactFieldLimits.company}
                  />
                  <span>.</span>
                  <label htmlFor="contact-message">I’m getting in touch because I’d like to</label>
                  <textarea
                    id="contact-message"
                    className={styles.messageInput}
                    name="message"
                    placeholder="Message *"
                    maxLength={contactFieldLimits.message}
                    required
                  />
                </p>

                <div className={styles.sentence}>
                  <label htmlFor="contact-budget">My budget is roughly</label>
                  <Select
                    id="contact-budget"
                    className={styles.budgetInput}
                    name="budget"
                    placeholder="Select a Budget *"
                    options={budgetOptions}
                    value={budget}
                    onChange={setBudget}
                    required
                  />
                  <label htmlFor="contact-timeframe">and I’d like to start</label>
                  <Select
                    id="contact-timeframe"
                    className={styles.timeframeInput}
                    name="timeframe"
                    placeholder="Choose a Timeframe *"
                    options={timeframeOptions}
                    value={timeframe}
                    onChange={setTimeframe}
                    required
                  />
                  <span>.</span>
                  <label htmlFor="contact-email">You can contact me at</label>
                  <input
                    id="contact-email"
                    className={styles.textInput}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="Email *"
                    maxLength={contactFieldLimits.email}
                    required
                  />
                  <span>.</span>
                </div>

                <div className={styles.closing}>
                  <p>Looking forward to your reply!</p>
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
              <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
                <span>{isSubmitting ? "Sending…" : "Get in Touch"}</span>
                <svg className={styles.submitArrow} viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                  <path d="M4 12h15M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </Container>
    </Section>
  );
}
