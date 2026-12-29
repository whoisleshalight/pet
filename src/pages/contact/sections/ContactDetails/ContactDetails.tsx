import { useRef } from "react";
import { Container } from "../../../../components/ui/Container/index";
import { CopyButton } from "../../../../components/ui/CopyButton";
import { Image } from "../../../../components/ui/Image/index";
import { Section } from "../../../../components/ui/Section/index";
import { portfolio } from "../../../../config/portfolio";
import { useContactDetailsAnimation } from "./hooks/useContactDetailsAnimation";
import studioExteriorLarge from "./assets/studio-exterior-1920.webp";
import studioExteriorSmall from "./assets/studio-exterior-960.webp";
import styles from "./ContactDetails.module.scss";

export function ContactDetails() {
  const sectionReference = useRef<HTMLElement>(null);
  const imageReference = useRef<HTMLImageElement>(null);

  useContactDetailsAnimation(sectionReference, imageReference);

  return (
    <Section ref={sectionReference}>
      <Container>
        <div className={styles.scene}>
          <Image
            frameClassName={styles.imageFrame}
            ref={imageReference}
            className={styles.image}
            src={studioExteriorLarge}
            srcSet={`${studioExteriorSmall} 960w, ${studioExteriorLarge} 1920w`}
            sizes="(max-width: 660px) calc(100vw - 40px), (min-width: 2160px) calc(100vw - 240px), 88.888vw"
            alt="Sunlit studio building with tall windows, trees, and cyclists passing by."
            fetchPriority="high"
            priority
            decoding="async"
          />

          <div className={styles.contactCard}>
            <dl className={styles.contactList}>
              <div className={styles.contactGroup}>
                <dt className={styles.label}>Email</dt>
                <dd className={styles.value}>
                  <CopyButton
                    className={styles.contactLink}
                    value={portfolio.emailAddress}
                    label={`Copy email address ${portfolio.emailAddress}`}
                  />
                </dd>
              </div>

              <div className={styles.contactGroup}>
                <dt className={styles.label}>Phone</dt>
                <dd className={styles.value}>
                  <CopyButton
                    className={styles.contactLink}
                    value="+380991973152"
                    displayValue="+38 (099) 197 31 52"
                    label="Copy phone number +38 (099) 197 31 52"
                  />
                </dd>
              </div>

              <div className={styles.contactGroup}>
                <dt className={styles.label}>Address</dt>
                <dd className={styles.value}>
                  <address className={styles.address}>
                    <span>Kyiv, UA</span>
                  </address>
                </dd>
              </div>
              <div className={styles.contactGroup}>
                <dt className={styles.label}>Social</dt>
                <dd className={`${styles.value} ${styles.socialLinks}`}>
                  <a className={styles.contactLink} href="#">
                    Upwork
                  </a>
                  {", "}
                  <a className={styles.contactLink} href="#">
                    Fiverr
                  </a>
                  {", "}
                  <a className={styles.contactLink} href="#">
                    WhatsApp
                  </a>
                  {", "}
                  <a className={styles.contactLink} href="#">
                    Telegram
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Container>
    </Section>
  );
}
