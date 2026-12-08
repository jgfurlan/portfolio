import type { CaseStudy } from '../data/profile';
import { ACCENT_VAR } from './accent';
import { IdempotencyLab } from './IdempotencyLab';
import { PulsoEdition } from './PulsoEdition';
import { ScreenGallery } from './ScreenGallery';
import { Reveal } from './ui/Reveal';

function Visual({ study }: { readonly study: CaseStudy }) {
  switch (study.visual) {
    case 'pulso':
      return <PulsoEdition />;
    case 'payments':
      return <IdempotencyLab />;
    default:
      return <ScreenGallery title={study.title} screens={study.screens} />;
  }
}

export function CaseStudySection({ study }: { readonly study: CaseStudy }) {
  const titleId = `${study.id}-title`;
  return (
    <article
      id={study.id}
      aria-labelledby={titleId}
      className="relative border-t border-fg/[0.08] py-20 sm:py-24 lg:py-28"
      style={{ ['--accent' as string]: ACCENT_VAR[study.accent] }}
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="flex items-center gap-3 font-mono text-xs text-subtle">
                <span className="text-(--accent)">{study.index}</span>
                <span aria-hidden="true" className="h-px w-6 bg-hl-high" />
                <span>{study.context}</span>
              </p>
              <h3 id={titleId} className="display mt-5 text-[clamp(2.4rem,4.6vw,3.75rem)] leading-[1] font-[380] text-fg">
                {study.title}
              </h3>
              <p className="mt-3 text-lg text-(--accent)">{study.kicker}</p>
              <p className="mt-6 text-[1.0625rem] leading-relaxed text-subtle">{study.summary}</p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-fg/[0.08] pt-6 text-sm">
                <div>
                  <dt className="eyebrow text-[0.65rem] text-subtle">Role</dt>
                  <dd className="mt-1.5 text-fg">{study.role}</dd>
                </div>
                <div>
                  <dt className="eyebrow text-[0.65rem] text-subtle">When</dt>
                  <dd className="mt-1.5 text-fg">{study.period}</dd>
                </div>
              </dl>

              <ul className="mt-7 flex flex-wrap gap-1.5" aria-label={`${study.title} stack`}>
                {study.stack.map((tech) => (
                  <li key={tech} className="chip text-subtle">
                    {tech}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Reveal y={36}>
            <Visual study={study} />
          </Reveal>

          <Reveal className="mt-12">
            <h4 className="eyebrow text-subtle">What I built</h4>
            <ol className="mt-5 space-y-0">
              {study.highlights.map((highlight, i) => (
                <li
                  key={highlight}
                  className="grid grid-cols-[2.25rem_1fr] gap-3 border-t border-fg/[0.07] py-4 text-[0.9688rem] leading-relaxed text-fg/90"
                >
                  <span className="pt-0.5 font-mono text-xs text-(--accent) tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </article>
  );
}
