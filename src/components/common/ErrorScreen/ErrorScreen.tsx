import { useId } from "react";
import { Link } from "react-router";
import { Container } from "../../ui/Container/index";
import { Section } from "../../ui/Section/index";
import styles from "./ErrorScreen.module.scss";

type ErrorScreenProps = {
  statusCode: number;
  message: string;
  reloadDocument?: boolean;
};

export function ErrorScreen({ statusCode, message, reloadDocument = false }: ErrorScreenProps) {
  const titleIdentifier = useId();
  const messageIdentifier = useId();

  return (
    <Section className={styles.errorScreen} aria-labelledby={titleIdentifier} aria-describedby={messageIdentifier}>
      <Container className={styles.errorScreenContent}>
        <h1 className={styles.errorScreenStatusCode} id={titleIdentifier}>
          {statusCode}
        </h1>
        <p id={messageIdentifier}>{message}</p>
        <div>
          <Link viewTransition={!reloadDocument} className={styles.errorScreenHomeLink} to="/" reloadDocument={reloadDocument}>
            Back to Home
          </Link>
        </div>
      </Container>
    </Section>
  );
}
