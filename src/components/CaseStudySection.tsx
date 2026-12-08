import type { CaseStudy } from '../data/profile';
import { ACCENT_VAR } from './accent';
import { IdempotencyLab } from './IdempotencyLab';
import { PulsoEdition } from './PulsoEdition';
import { ScreenGallery } from './ScreenGallery';
import { Highlights } from './ui/Highlights';
import { Reveal } from './ui/Reveal';

function Visual({ study, wide }: { readonly study: CaseStudy; readonly wide: boolean }) {
  switch (study.visual) {
    case 'pulso':
      return <PulsoEdition />;
    case 'payments':
      return <IdempotencyLab wide={wide} />;
    default:
      return <ScreenGallery title={study.title} screens={study.screens} />;
  }
}

function Header({ study, titleId }: { readonly study: CaseStudy; readonly titleId: string }) {
  return (
    <>
      <p className="flex items-center gap-3 font-mono text-xs text-subtle">
        <span className="text-(--accent)">{study.index}</span>
        <span aria-hidden="true" className="h-px w-6 bg-hl-high" />
        <span>{study.context}</span>
      </p>
      <h3 id={titleId} className="display mt-4 text-[clamp(2.4rem,4.6vw,3.75rem)] leading-[1] font-[380] text-fg">
        {study.title}
      </h3>
      <p className="mt-3 text-lg text-(--accent)">{study.kicker}</p>
    </>
  );
}

function Meta({ study }: { readonly study: CaseStudy }) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-fg/[0.08] pt-5 text-sm">
        <div>
          <dt className="eyebrow text-[0.65rem] text-subtle">Role</dt>
          <dd className="mt-1.5 text-fg">{study.role}</dd>
        </div>
        <div>
          <dt className="eyebrow text-[0.65rem] text-subtle">When</dt>
          <dd className="mt-1.5 text-fg">{study.period}</dd>
        </div>
      </dl>
      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${study.title} stack`}>
        {study.stack.map((tech) => (
          <li key={tech} className="chip text-subtle">
            {tech}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Text in one column and the visual, sticky, in the other on large screens. On phones
 * the wrappers dissolve (display: contents) so the visual follows the title straight away.
 */
function SplitLayout({ study, titleId }: { readonly study: CaseStudy; readonly titleId: string }) {
  return (
    <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-12">
      <div className="contents lg:col-span-5 lg:block">
        <Reveal className="order-1">
          <Header study={study} titleId={titleId} />
        </Reveal>
        <Reveal className="order-3 lg:mt-5">
          <p className="text-[1.0625rem] leading-relaxed text-subtle">{study.summary}</p>
        </Reveal>
        <Reveal className="order-4 lg:mt-6">
          <Meta study={study} />
        </Reveal>
        <Reveal className="order-5 lg:mt-9">
          <Highlights items={study.highlights} />
        </Reveal>
      </div>
      <div className="contents lg:col-span-7 lg:block">
        <div className="contents lg:sticky lg:top-28 lg:block">
          <Reveal className="order-2" y={36}>
            <Visual study={study} wide={false} />
          </Reveal>
        </div>
      </div>
    </div>
  );
}

/** The visual spans the full width, with the text above it and the highlights below. */
function WideLayout({ study, titleId }: { readonly study: CaseStudy; readonly titleId: string }) {
  return (
    <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-10">
      <Reveal className="order-1 lg:col-span-6">
        <Header study={study} titleId={titleId} />
      </Reveal>
      <Reveal className="order-3 lg:order-2 lg:col-span-6 lg:self-end">
        <p className="text-[1.0625rem] leading-relaxed text-subtle">{study.summary}</p>
        <div className="mt-6">
          <Meta study={study} />
        </div>
      </Reveal>
      <Reveal className="order-2 lg:order-3 lg:col-span-12" y={36}>
        <Visual study={study} wide />
      </Reveal>
      <Reveal className="order-4 lg:col-span-12">
        <Highlights items={study.highlights} columns={2} />
      </Reveal>
    </div>
  );
}

export function CaseStudySection({ study }: { readonly study: CaseStudy }) {
  const titleId = `${study.id}-title`;
  const Layout = study.layout === 'wide' ? WideLayout : SplitLayout;
  return (
    <article
      id={study.id}
      aria-labelledby={titleId}
      className="relative border-t border-fg/[0.08] py-12 sm:py-14"
      style={{ ['--accent' as string]: ACCENT_VAR[study.accent] }}
    >
      <Layout study={study} titleId={titleId} />
    </article>
  );
}
