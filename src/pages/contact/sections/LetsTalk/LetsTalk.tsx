import { useState } from 'react'
import { Link } from 'react-router'
import { routePaths } from '../../../../app/router/routePaths'
import { Container } from '../../../../components/ui/Container'
import { Section } from '../../../../components/ui/Section'
import { Select } from '../../../../components/ui/Select'
import { portfolio } from '../../../../config/portfolio'
import styles from './LetsTalk.module.scss'

const budgetOptions = [
  { value: '5000-10000', label: '$5,000 – $10,000' },
  { value: '10000-20000', label: '$10,000 – $20,000' },
  { value: '20000-plus', label: '$20,000 +' },
]

const timeframeOptions = [
  { value: 'as-soon-as-possible', label: 'As soon as possible' },
  { value: 'next-month', label: 'Next month' },
  { value: 'whenever-available', label: 'Whenever you’re available' },
]

export function LetsTalk() {
  const [budget, setBudget] = useState('')
  const [timeframe, setTimeframe] = useState('')

  return (
    <Section className={styles.letsTalk} aria-labelledby="lets-talk-title">
      <Container className={styles.container}>
        <div className={styles.layout}>
          <aside className={styles.sidebar}>
            <div className={styles.sidebarContent}>
              <p className={styles.sidebarDescription}>
                Do you feel ready to become part of our growing team?
              </p>

              <a
                className={styles.joinLink}
                href={`mailto:${portfolio.emailAddress}`}
              >
                <svg
                  className={styles.joinArrow}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M4 12h15M12 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
                <span>Join Us</span>
              </a>
            </div>
          </aside>

          <div className={styles.content}>
            <h1 id="lets-talk-title" className={styles.title}>
              Let’s Talk!
            </h1>

            <form
              className={styles.form}
              aria-labelledby="lets-talk-title"
              onSubmit={(event) => {
                // Keep this visual preview local until submission is connected.
                event.preventDefault()
              }}
            >
              <p className={styles.sentence}>
                <span>Hey Oleksii, my name is</span>
                <input
                  className={styles.textInput}
                  type="text"
                  name="name"
                  autoComplete="name"
                  aria-label="Your name"
                  placeholder="Your Name *"
                  required
                />
                <span>and I’m writing from</span>
                <input
                  className={styles.textInput}
                  type="text"
                  name="company"
                  autoComplete="organization"
                  aria-label="Company name"
                  placeholder="Company Name"
                />
                <span>.</span>
                <label htmlFor="contact-message">
                  I’m getting in touch because I’d like to
                </label>
                <textarea
                  id="contact-message"
                  className={styles.messageInput}
                  name="message"
                  placeholder="Message *"
                  required
                />
              </p>

              <div className={styles.sentence}>
                <label id="contact-budget-label" htmlFor="contact-budget">
                  My budget is roughly
                </label>
                <Select
                  id="contact-budget"
                  className={styles.budgetInput}
                  name="budget"
                  labelledBy="contact-budget-label"
                  placeholder="Select a Budget *"
                  options={budgetOptions}
                  value={budget}
                  onChange={setBudget}
                  required
                />
                <label id="contact-timeframe-label" htmlFor="contact-timeframe">
                  and I’d like to start
                </label>
                <Select
                  id="contact-timeframe"
                  className={styles.timeframeInput}
                  name="timeframe"
                  labelledBy="contact-timeframe-label"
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
                  required
                />
                <span>.</span>
              </div>

              <div className={styles.closing}>
                <p>Looking forward to your reply!</p>
                <p className={styles.legalNotice}>
                  By submitting, you agree to our{' '}
                  <Link
                    className={styles.legalText}
                    to={routePaths.termsOfService}
                    viewTransition
                  >
                    Terms
                  </Link> and{' '}
                  <Link
                    className={styles.legalText}
                    to={routePaths.privacyPolicy}
                    viewTransition
                  >
                    Privacy Policy
                  </Link>.
                </p>
              </div>

              <button className={styles.submitButton} type="button" disabled>
                <span>Get in Touch</span>
                <svg
                  className={styles.submitArrow}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M4 12h15M12 5l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </Container>
    </Section>
  )
}
