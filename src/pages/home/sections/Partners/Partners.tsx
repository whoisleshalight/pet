import { useRef } from "react";
import { Container } from "../../../../components/ui/Container/index";
import { Image } from "../../../../components/ui/Image/index";
import { Section } from "../../../../components/ui/Section/index";
import { usePartnersAnimation } from "./hooks/usePartnersAnimation";
import { usePartnersTitleAnimation } from "./hooks/usePartnersTitleAnimation";
import { partners } from "./partnerData";
import teamImage from "./assets/partners-team-1920.webp";
import teamImageSmall from "./assets/partners-team-960.webp";
import styles from "./Partners.module.scss";

export function Partners() {
  const sectionReference = useRef<HTMLElement>(null);
  const titleReference = useRef<HTMLHeadingElement>(null);

  usePartnersTitleAnimation(titleReference);
  usePartnersAnimation(sectionReference);

  return (
    <Section ref={sectionReference} className={styles.partners}>
      <Container>
        <div className={styles.sequence}>
          <div className={styles.introduction}>
            <h2 ref={titleReference} className={styles.title}>
              Our Partners
            </h2>
          </div>

          <div className={styles.logoStage}>
            <ul className={styles.logoList}>
              {partners.map((partner) => {
                return (
                  <li key={partner.id} className={styles.logoCell} data-partner={partner.id}>
                    <div className={styles.logoViewport}>
                      <Image
                        fill
                        frameClassName={styles.logoFrame}
                        className={styles.logo}
                        src={partner.image}
                        alt={partner.name}
                        decoding="async"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <figure className={styles.imageFrame}>
          <Image
            fill
            className={styles.teamImage}
            src={teamImage}
            srcSet={`${teamImageSmall} 960w, ${teamImage} 1920w`}
            sizes="(max-width: 660px) calc(100vw - 40px), (min-width: 2160px) calc(100vw - 240px), 88.888vw"
            alt="A team discussing a project together in a sunlit studio."
            decoding="async"
          />
        </figure>
      </Container>
    </Section>
  );
}
