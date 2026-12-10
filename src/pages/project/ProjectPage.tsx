import { useEffect } from "react";
import { useParams } from "react-router";
import { portfolio } from "../../config/portfolio";
import { featuredProject, projectItems } from "../../features/projects/projectItems";
import { NotFoundHero } from "../../features/notFound/NotFoundHero/NotFoundHero";
import { ProjectOverview } from "./sections/ProjectOverview/ProjectOverview";

export function ProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = [featuredProject, ...projectItems].find((projectItem) => projectItem.slug === slug);

  useEffect(() => {
    const pageTitle = project?.title ?? "Page not found";
    document.title = `${pageTitle} — ${portfolio.firstName} ${portfolio.lastName}`;
  }, [project]);

  if (!project) {
    return <NotFoundHero />;
  }

  return <ProjectOverview project={project} />;
}
