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
  return (
    <Section className={styles.errorScreen}>
      <Container className={styles.errorScreenContent}>
        <h1 className={styles.errorScreenStatusCode}>{statusCode}</h1>
        <p>{message}</p>
        <div>
          <Link viewTransition={!reloadDocument} className={styles.errorScreenHomeLink} to="/" reloadDocument={reloadDocument}>
            Back to Home
          </Link>
        </div>
      </Container>
    </Section>
  );
}
