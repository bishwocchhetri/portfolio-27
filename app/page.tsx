import { content } from '@/data/content';
import { Hero } from '@/components/sections/Hero';
import { Work } from '@/components/sections/Work';
import { Skills } from '@/components/sections/Skills';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';

export default function HomePage() {
  return (
    <>
      <Hero
        hero={content.hero}
        name={content.name}
        role={content.role}
        location={content.location}
        availability={content.availability}
      />
      <Work projects={content.projects} copy={content.sectionCopy.work} />
      <Skills skills={content.skills} marquee={content.marquee} copy={content.sectionCopy.stack} />
      <About
        heading={content.about.heading}
        photo={content.about.photo}
        paragraphs={content.about.paragraphs}
        principles={content.about.principles}
        experienceHeading={content.about.experienceHeading}
        educationHeading={content.about.educationHeading}
        experience={content.experience}
        education={content.education}
      />
      <Contact
        contact={content.contact}
        email={content.email}
        location={content.location}
        timeZone={content.timeZone}
        socials={content.socials}
      />
    </>
  );
}
