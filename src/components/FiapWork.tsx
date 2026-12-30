import { FIAP_PROJECTS, type FiapProject } from '../data/profile';
import { ScreenGallery } from './ScreenGallery';
import { Icon } from './ui/Icon';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

function Project({ project }: { readonly project: FiapProject }) {
  return (
    <article id={project.id} aria-labelledby={`${project.id}-title`} className="panel flex h-full flex-col rounded-[1.4rem] p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="font-mono text-xs text-subtle">{project.kicker}</span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-foam/10 px-2.5 py-1 font-mono text-[0.6875rem] text-foam ring-1 ring-foam/25">
          <Icon name={project.links.length > 0 ? 'github' : 'lock'} size={12} />
          {project.access}
        </span>
      </div>
      <h3 id={`${project.id}-title`} className="display mt-5 text-[1.9rem] leading-[1.1] font-[400] text-fg">
        {project.title}
      </h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-subtle">{project.summary}</p>
      <ul className="mt-5 space-y-2 text-sm text-fg/90">
        {project.points.map((point) => (
          <li key={point} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-iris" />
            {point}
          </li>
        ))}
      </ul>
      {project.screen ? (
        <div className="mt-6">
          <ScreenGallery title={project.title} screens={[project.screen]} />
        </div>
      ) : null}
      {project.links.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-3 border-t border-fg/[0.07] pt-5">
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-overlay/70 px-3.5 py-1.5 text-sm text-fg ring-1 ring-fg/10 transition-colors hover:bg-overlay hover:ring-fg/20"
            >
              {link.label}
              <span className="sr-only"> for {project.title}</span>
              <Icon name="arrow-up-right" size={14} />
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function FiapWork() {
  return (
    <section id="fiap" aria-labelledby="fiap-title" className="relative py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading
          id="fiap-title"
          eyebrow="FIAP and showcase"
          lede="What the year-end break shipped: the Space Solution project, the JOVI Challenge app and a public library. Code written by coding agents under my direction."
        >
          Shipped over the <em className="text-iris">break.</em>
        </SectionHeading>
        <div className="mt-10 grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          {FIAP_PROJECTS.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.06} className="h-full">
              <Project project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
