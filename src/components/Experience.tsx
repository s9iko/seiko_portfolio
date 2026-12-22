import { experience } from "@/content/site";
import Timeline from "./Timeline";
import SectionHeading from "./ui/SectionHeading";

export default function Experience() {
  return (
    <section className="mt-16">
      <SectionHeading>Experience</SectionHeading>
      <Timeline entries={experience} />
    </section>
  );
}
