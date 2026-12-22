"use client";

import { useState } from "react";
import type { Project } from "@/content/site";
import Carousel from "./Carousel";
import ProjectCard from "./ProjectCard";

/** Featured carousel above a grid of every project. The grid outlines the one on show. */
export default function ProjectShowcase({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);

  return (
    <>
      <Carousel label="Featured projects" onActiveChange={setActive}>
        {projects.map((project) => (
          <ProjectCard key={project.title} {...project} featured highlighted />
        ))}
      </Carousel>
      <ul className="mt-11 grid gap-6 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-11">
        {projects.map((project, index) => (
          <li key={project.title}>
            <ProjectCard {...project} highlighted={index === active} />
          </li>
        ))}
      </ul>
    </>
  );
}
