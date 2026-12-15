import { useRef } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { Container } from "../../../../components/ui/Container/index";
import { Image } from "../../../../components/ui/Image/index";
import { Section } from "../../../../components/ui/Section/index";
import { useFeaturedProjectImageAnimation } from "./hooks/useFeaturedProjectImageAnimation";
import { useFeaturedProjectTickers } from "./hooks/useFeaturedProjectTickers";
import { featuredProject } from "../../../../features/projects/projectItems";
import styles from "./FeaturedProject.module.scss";

const tickerCopies = ["first", "second", "third"];
const tickerGroups = ["original", "duplicate"];
const tickerCharacters = Array.from("Featured\u00a0Project.\u00a0");

export function FeaturedProject() {
  const tickersReference = useRef<HTMLDivElement>(null);
  const projectCardReference = useRef<HTMLAnchorElement>(null);

  useFeaturedProjectTickers(tickersReference);
  useFeaturedProjectImageAnimation(projectCardReference, tickersReference);

  return (
    <Section className={styles.featuredProject}>
      <Container className={styles.projectContainer}>
        <div ref={tickersReference} className={styles.tickers}>
          {["muted", "dark"].map((tone) => {
            return (
              <div
                key={tone}
                className={`${styles.tickerRow} ${styles[tone]}`}
                data-ticker-direction={tone === "dark" ? "left" : "right"}
                data-ticker-reveal-from={tone === "dark" ? "bottom" : "top"}
              >
                <div className={styles.tickerTrack} data-ticker-track>
                  {tickerGroups.map((group) => {
                    return (
                      <div key={group} className={styles.tickerGroup}>
                        {tickerCopies.map((copy) => {
                          return (
                            <span key={copy} className={styles.tickerText}>
                              {tickerCharacters.map((character, characterIndex) => {
                                return (
                                  <span key={characterIndex} className={styles.tickerCharacter} data-ticker-character>
                                    {character}
                                  </span>
                                );
                              })}
                            </span>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <Link
          ref={projectCardReference}
          viewTransition
          className={styles.projectCard}
          data-cursor-label="View"
          to={`${routePaths.projects}/golden-hour`}
        >
          <div className={styles.projectMedia}>
            <Image
              fill
              className={styles.projectImage}
              src={featuredProject.image}
              alt="A close-up of a blue eye behind translucent, pale blue fabric."
              decoding="async"
            />
          </div>
        </Link>
      </Container>
    </Section>
  );
}
