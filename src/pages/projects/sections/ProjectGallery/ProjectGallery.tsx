import { Link } from "react-router";
import { routePaths } from "../../../../app/router/routePaths";
import { ArrowLink } from "../../../../components/ui/ArrowLink/index";
import { Image } from "../../../../components/ui/Image/index";
import { projectItems } from "../../../../features/projects/projectItems";
import styles from "./ProjectGallery.module.scss";

export function ProjectGallery() {
  return (
    <section className={styles.projectGallery} aria-labelledby="projects-heading">
      <header className={styles.introduction} data-projects-heading>
        <h2 id="projects-heading" className={styles.title}>
          <span className={styles.titleLine} data-projects-title-first>
            Our
          </span>
          <span className={styles.titleLine} data-projects-title-second>
            Projects
          </span>
        </h2>
        <p className={styles.projectCount} data-projects-count>
          ({projectItems.length})
        </p>
      </header>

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
                  <h3 className={styles.projectTitle}>{project.title}</h3>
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
    </section>
  );
}
