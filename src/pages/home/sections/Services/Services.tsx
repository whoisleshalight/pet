import { Fragment, useId, useRef } from "react";
import { Container } from "../../../../components/ui/Container/index";
import { Section } from "../../../../components/ui/Section/index";
import { useServicesAnimation } from "./hooks/useServicesAnimation";
import { serviceItems } from "./serviceItems";
import styles from "./Services.module.scss";

interface ServiceWordsProps {
  text: string;
}

function ServiceWords({ text }: ServiceWordsProps) {
  return text.split(" ").map((word, wordIndex) => {
    const characters = Array.from(word);
    const centerIndex = (characters.length - 1) / 2;
    const centerDistance = characters.length % 2 === 0 ? 0.5 : 0;
    const delayStep = 150 / Math.max(centerIndex - centerDistance, 1);

    return (
      <Fragment key={`${word}-${wordIndex}`}>
        {wordIndex > 0 && " "}
        <span className={styles.word} aria-hidden="true">
          {characters.map((character, characterIndex) => {
            const delay = (Math.abs(characterIndex - centerIndex) - centerDistance) * delayStep;

            return (
              <span key={`${word}-${characterIndex}`} className={styles.wordCharacter} style={{ animationDelay: `${delay}ms` }}>
                {character}
              </span>
            );
          })}
        </span>
      </Fragment>
    );
  });
}

export function Services() {
  const headingId = useId();
  const sectionReference = useRef<HTMLElement>(null);

  useServicesAnimation(sectionReference);

  return (
    <Section ref={sectionReference} id="services" className={styles.services} aria-labelledby={headingId}>
      <Container className={styles.layout}>
        <div className={styles.introductionColumn}>
          <div className={styles.introduction}>
            <h2 id={headingId} className={styles.title} aria-label="My Services">
              {["My", "Services"].map((word, wordIndex) => {
                return (
                  <Fragment key={word}>
                    {wordIndex > 0 && " "}
                    <span className={styles.titleWord} aria-hidden="true">
                      {Array.from(word).map((letter, letterIndex) => {
                        return (
                          <span key={`${word}-${letterIndex}`} className={styles.titleLetter}>
                            {letter}
                          </span>
                        );
                      })}
                    </span>
                  </Fragment>
                );
              })}
            </h2>
          </div>
        </div>

        <ol className={styles.serviceList}>
          {serviceItems.map((service) => {
            return (
              <li key={service.id} className={styles.service}>
                <span className={styles.serviceIndex} aria-hidden="true">
                  <span className={styles.indexText}>{service.index} /</span>
                </span>

                <div className={styles.serviceBody}>
                  <h3 className={styles.description} aria-label={service.description}>
                    <ServiceWords text={service.description} />
                  </h3>

                  <ul className={styles.capabilities}>
                    {service.capabilities.map((capability) => {
                      return (
                        <li key={capability} className={styles.capability}>
                          {capability}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}
