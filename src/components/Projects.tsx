import { projects, site } from "@/content/site";
import ProjectShowcase from "./ProjectShowcase";
import PillLink from "./ui/PillLink";

export default function Projects() {
  return (
    <section id="projects" className="panel-surface page-gutter scroll-mt-14 pt-10 pb-10">
      <div className="mx-auto max-w-page">
        <div className="mb-12 flex flex-col items-start gap-5 sm:mb-20 sm:flex-row sm:justify-between">
          <div>
            <h2 className="text-4xl font-bold text-crimson sm:text-[42px] sm:leading-tight">My Projects</h2>
            <p className="mt-2 max-w-[34rem] leading-relaxed">{site.projectsIntro}</p>
          </div>
          <PillLink href={site.allProjectsHref} className="sm:mt-2">
            All Projects <span aria-hidden="true">→</span>
          </PillLink>
        </div>
        <ProjectShowcase projects={projects} />
      </div>
    </section>
  );
}
