import { useContext, useRef } from "react";
import { InitialLoadingContext } from "../../features/resourceLoading/InitialLoadingContext";
import { useProjectsScroll } from "./hooks/useProjectsScroll";
import { ProjectsHero } from "./sections/ProjectsHero/ProjectsHero";
import { ProjectGallery } from "./sections/ProjectGallery/index";
import styles from "./ProjectsPage.module.scss";

export function ProjectsPage() {
  const viewportReference = useRef<HTMLDivElement>(null);
  const trackReference = useRef<HTMLDivElement>(null);
  const isPageReady = !useContext(InitialLoadingContext);

  useProjectsScroll(viewportReference, trackReference, isPageReady);

  return (
    <div ref={viewportReference} className={styles.viewport}>
      <div ref={trackReference} className={styles.track}>
        <ProjectsHero />
        <ProjectGallery />
      </div>
    </div>
  );
}
