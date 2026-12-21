import { useRef } from "react";
import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { ArrowLink } from "../../../../components/ui/ArrowLink/index";
import { Container } from "../../../../components/ui/Container/index";
import { Image } from "../../../../components/ui/Image/index";
import { Section } from "../../../../components/ui/Section/index";
import { useProjectGalleryScroll } from "./hooks/useProjectGalleryScroll";
import { projectItems } from "../../../../features/projects/projectItems";
import styles from "./ProjectGallery.module.scss";

export function ProjectGallery() {
  const sectionReference = useRef<HTMLElement>(null);
  const viewportReference = useRef<HTMLDivElement>(null);
  const trackReference = useRef<HTMLDivElement>(null);

  useProjectGalleryScroll(sectionReference, viewportReference, trackReference);

  return (
    <Section ref={sectionReference} className={styles.projectGallery}>
      <div ref={viewportReference} className={styles.viewport}>
        <Container ref={trackReference} className={styles.track}>
          <div className={styles.introduction}>
            <h1 className={styles.title}>
              <span className={styles.titleLine}>Our</span>
              <span className={styles.titleLine}>Projects</span>
            </h1>
            <p className={styles.projectCount}>({projectItems.length})</p>
          </div>

          <div className={styles.projects}>
            {projectItems.map((project, projectIndex) => {
              const projectPath = `${routePaths.projects}/${project.slug}`;

              return (
                <article key={project.slug} className={styles.project} data-project-card>
                  <Link viewTransition className={styles.imageLink} data-cursor-label="View" to={projectPath}>
                    <Image
                      fill
                      frameClassName={styles.projectMedia}
                      className={styles.projectImage}
                      src={project.image}
                      srcSet={`${project.image} 768w, ${project.imageLarge} 1536w`}
                      sizes="(min-width: 1200px) and (min-height: 600px) and (prefers-reduced-motion: no-preference) 120svh, (max-width: 660px) calc(100vw - 40px), min(760px, 88.888vw)"
                      alt={project.imageAlt}
                      priority={projectIndex === 0}
                      decoding="async"
                    />
                  </Link>

                  <div className={styles.projectDetails} data-project-details>
                    <div className={styles.projectText}>
                      <p className={styles.category}>{project.category}</p>
                      <h2 className={styles.projectTitle}>{project.title}</h2>
                      <p className={styles.description}>{project.description}</p>
                    </div>

                    <ArrowLink className={styles.caseStudyLink} to={projectPath}>
                      Case Study
                    </ArrowLink>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </div>
    </Section>
  );
}
