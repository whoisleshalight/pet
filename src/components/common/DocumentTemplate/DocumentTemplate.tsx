import { useRef } from "react";
import type { ReactNode } from "react";
import { Container } from "../../ui/Container/index";
import { useDocumentMetadataPin } from "./hooks/useDocumentMetadataPin";
import type { DocumentContent } from "./DocumentTemplate.types";
import styles from "./DocumentTemplate.module.scss";

interface DocumentTemplateProps {
  document: DocumentContent;
  actions?: ReactNode;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function DocumentTemplate({ document, actions }: DocumentTemplateProps) {
  const articleReference = useRef<HTMLElement>(null);
  const metadataReference = useRef<HTMLDivElement>(null);
  const formattedDate = dateFormatter.format(new Date(`${document.lastUpdated}T00:00:00Z`));

  useDocumentMetadataPin(articleReference, metadataReference);

  return (
    <article ref={articleReference} className={styles.document}>
      <Container className={styles.layout}>
        <aside className={styles.metadataColumn}>
          <div className={styles.metadataViewport}>
            <div ref={metadataReference} className={styles.metadata}>
              <p>Last updated:</p>
              <time dateTime={document.lastUpdated}>{formattedDate}</time>
            </div>
          </div>
        </aside>

        <div className={styles.contentColumn}>
          <header className={styles.introduction}>
            <h1 className={styles.title}>{document.title}</h1>
            <p className={styles.summary}>{document.introduction}</p>
            {actions && <div>{actions}</div>}
          </header>

          <div className={styles.body}>
            {document.sections.map((section) => {
              return (
                <section key={section.id} className={styles.contentSection}>
                  <h2 className={styles.sectionTitle}>{section.title}</h2>

                  {section.paragraphs.map((paragraph) => {
                    return (
                      <p key={paragraph} className={styles.paragraph}>
                        {paragraph}
                      </p>
                    );
                  })}

                  {section.listItems && (
                    <ul className={styles.list}>
                      {section.listItems.map((item) => {
                        return (
                          <li key={item} className={styles.listItem}>
                            {item}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })}

            <section className={styles.contentSection}>
              <h2 className={styles.sectionTitle}>Contact</h2>
              <p className={styles.paragraph}>
                For questions about this document, contact {document.contactName} at{" "}
                <a className={styles.contactLink} href={`mailto:${document.contactEmail}`}>
                  {document.contactEmail}
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </Container>
    </article>
  );
}
