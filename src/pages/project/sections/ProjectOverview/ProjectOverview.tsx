import { routePaths } from "../../../../app/router/routePaths";
import { Container } from "../../../../components/ui/Container/index";
import { Image } from "../../../../components/ui/Image/index";
import { PillLink } from "../../../../components/ui/PillLink/index";
import { Section } from "../../../../components/ui/Section/index";
import type { ProjectItem } from "../../../../features/projects/projectItems";
import styles from "./ProjectOverview.module.scss";

interface ProjectOverviewProps {
  project: ProjectItem;
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <Section className={styles.overview} aria-labelledby="project-title">
      <Container className={styles.container}>
        <header className={styles.introduction}>
          <p className={styles.category}>{project.category}</p>
          <h1 id="project-title" className={styles.title}>
            {project.title}
          </h1>
          <p className={styles.description}>{project.description}</p>
        </header>

        <Image
          frameClassName={styles.imageFrame}
          className={styles.image}
          src={project.imageLarge}
          alt={project.imageAlt}
          width={1536}
          height={1536}
          priority
        />

        <nav className={styles.actions} aria-label="Project navigation">
          <PillLink to={routePaths.projects}>All projects</PillLink>
          <PillLink to={routePaths.contact}>Start a project</PillLink>
        </nav>
      </Container>
    </Section>
  );
}
