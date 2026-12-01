import Section from "@/components/layout/Section";
import ProjectList from "./ProjectList";
import RevealText from "@/components/motion/RevealText";
import { projects } from "@/lib/site";

const WORDS = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight",
  "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
  "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty",
];

/** Spell the count out so the heading can't drift from the data. */
function countWord(n: number) {
  return WORDS[n] ?? String(n);
}

export default function Work() {
  const n = projects.length;
  return (
    <Section id="work" index="01" label="Selected work">
      <RevealText
        as="h2"
        text={`${countWord(n)} ${n === 1 ? "system" : "systems"}, and what each one taught me.`}
        className="display mb-14 block max-w-[18ch] text-[clamp(2rem,5vw,4rem)]"
      />
      <ProjectList projects={projects} />
    </Section>
  );
}
