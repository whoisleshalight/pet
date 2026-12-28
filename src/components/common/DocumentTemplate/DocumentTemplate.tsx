import type { ReactNode } from "react";
import { CopyButton } from "../../ui/CopyButton";
import { PageContainer } from "../../ui/PageContainer/index";
import type { DocumentContent } from "./DocumentTemplate.types";
import styles from "./DocumentTemplate.module.scss";

interface DocumentTemplateProps {
  document: DocumentContent;
  actions?: ReactNode;
}

export function DocumentTemplate({ document, actions }: DocumentTemplateProps) {
  return (
    <article className={styles.document}>
      <PageContainer>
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
              <CopyButton
                className={styles.contactLink}
                value={document.contactEmail}
                label={`Copy email address ${document.contactEmail}`}
              />
              .
            </p>
          </section>
        </div>
      </PageContainer>
    </article>
  );
}
