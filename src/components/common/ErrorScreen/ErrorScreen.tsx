import { useRef } from "react";
import { routePaths } from "../../../app/router/routePaths";
import { ArrowLink } from "../../ui/ArrowLink/index";
import { Container } from "../../ui/Container/index";
import { Section } from "../../ui/Section/index";
import { ErrorTimeline } from "./components/ErrorTimeline/ErrorTimeline";
import { formatTimelineTime } from "./components/ErrorTimeline/timelinePlayback";
import { useErrorScreenAnimation } from "./hooks/useErrorScreenAnimation";
import styles from "./ErrorScreen.module.scss";

type ErrorScreenProps = {
  statusCode: 404 | 500;
  message: string;
  reloadDocument?: boolean;
};

export function ErrorScreen({ statusCode, message, reloadDocument = false }: ErrorScreenProps) {
  const sectionReference = useRef<HTMLElement>(null);
  const title = statusCode === 404 ? "Lost in pixels" : "Something went wrong";
  const restingTime = statusCode / 100;
  const timecode = formatTimelineTime(0, restingTime);
  const description = statusCode === 404 ? "Explore the websites and experiences I build." : "Head back home or explore my work.";

  useErrorScreenAnimation(sectionReference);

  return (
    <Section ref={sectionReference} className={styles.section} data-page-entrance>
      <Container className={styles.container}>
        <h1 className={styles.title}>
          <span className={styles.titleLine}>{title}</span>
          <span className={styles.titleLine}>at {timecode}</span>
        </h1>

        <div className={styles.description}>
          <p className={styles.message}>
            {message}
            <br className={styles.mobileBreak} /> {description}
          </p>
          <div className={styles.actions}>
            <ArrowLink
              className={styles.homeLink}
              to={routePaths.home}
              arrowPosition="end"
              viewTransition={!reloadDocument}
              reloadDocument={reloadDocument}
            >
              Back home
            </ArrowLink>
            <ArrowLink
              className={styles.projectsLink}
              to={routePaths.projects}
              arrowPosition="end"
              viewTransition={!reloadDocument}
              reloadDocument={reloadDocument}
            >
              View my work
            </ArrowLink>
          </div>
        </div>
      </Container>
      <ErrorTimeline statusCode={statusCode} restingTime={restingTime} />
    </Section>
  );
}
