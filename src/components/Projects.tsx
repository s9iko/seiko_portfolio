import { projects, site } from "@/content/site";
import ProjectCard from "./ProjectCard";
import PillLink from "./ui/PillLink";

export default function Projects() {
  return (
    <section
      id="projects"
      className="scroll-mt-10 rounded-t-[2.5rem] border-y border-white/50 bg-panel px-5 pt-10 pb-14 sm:rounded-t-[4rem]"
    >
      <div className="mx-auto max-w-page">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:justify-between">
          <div>
            <h2 className="text-4xl font-bold text-crimson sm:text-[42px] sm:leading-tight">My Projects</h2>
            <p className="mt-2 max-w-[34rem] leading-relaxed">{site.projectsIntro}</p>
          </div>
          <PillLink href={site.allProjectsHref} className="sm:mt-2">
            All Projects <span aria-hidden="true">→</span>
          </PillLink>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-11">
          {projects.map((project) => (
            <li key={project.title}>
              <ProjectCard {...project} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
