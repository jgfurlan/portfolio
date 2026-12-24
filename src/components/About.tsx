import { EDUCATION, JOURNEY, PRINCIPLES, PROFILE } from '../data/profile';
import { asset } from '../lib/asset';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading id="about-title" eyebrow="About">
          From a clinical lab <em className="text-rose">to the money path.</em>
        </SectionHeading>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <img
                src={asset('/images/joao-furlan-384.webp')}
                alt=""
                width={384}
                height={480}
                loading="lazy"
                decoding="async"
                className="size-16 rounded-2xl object-cover object-[50%_20%] ring-1 ring-fg/10"
              />
              <div>
                <p className="font-medium text-fg">{PROFILE.name}</p>
                <p className="text-sm text-subtle">
                  {PROFILE.role}, {PROFILE.location}
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-subtle">
              <p>
                I spent eleven years in operations at <span className="text-fg">Laboratório Furlan</span>, a clinical
                diagnostics lab, and since October 2019 I have automated its data analysis: a supply-chain system on
                ERP data, then the lab’s private BI and monthly reports.
              </p>
              <p>
                I have worked as a software engineer since August 2026. At <span className="text-fg">Hubib SuperApp</span> I worked on payments, admin products and regulatory
                reporting. Today I’m at <span className="text-fg">TCR Finance</span>, building backend and full stack
                services for cross-border payment flows and liquidity operations.
              </p>
            </div>
            <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-fg/[0.08] pt-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-[0.65rem] text-subtle">Based in</dt>
                <dd className="mt-1.5 text-fg">
                  {PROFILE.location}, {PROFILE.timezone}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.65rem] text-subtle">Language</dt>
                <dd className="mt-1.5 text-fg">{PROFILE.english}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="eyebrow text-[0.65rem] text-subtle">Working hours</dt>
                <dd className="mt-1.5 text-fg">{PROFILE.hours}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="eyebrow text-[0.65rem] text-subtle">Education</dt>
                {EDUCATION.map((line) => (
                  <dd key={line} className="mt-1.5 text-fg">
                    {line}
                  </dd>
                ))}
              </div>
            </dl>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.06}>
            <h3 className="eyebrow text-subtle">Journey</h3>
            <ol className="relative mt-6 space-y-0">
              {JOURNEY.map((role) => (
                <li key={role.company} className="relative grid grid-cols-[1.5rem_1fr] gap-4 pb-7 last:pb-0">
                  <span aria-hidden="true" className="relative flex justify-center">
                    <span
                      className={`relative z-10 mt-1.5 size-3 rounded-full ring-4 ring-night ${role.current ? 'bg-rose' : 'bg-hl-high'}`}
                    />
                    <span className="absolute top-4 -bottom-1.5 w-px bg-fg/10 [li:last-child_&]:hidden" />
                  </span>
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="display text-2xl font-[420] text-fg">{role.company}</span>
                      {role.current ? (
                        <span className="rounded-full bg-rose/12 px-2 py-0.5 font-mono text-[0.6875rem] text-rose ring-1 ring-rose/30">
                          Now
                        </span>
                      ) : null}
                    </p>
                    {role.detail ? <p className="mt-0.5 text-sm text-subtle">{role.detail}</p> : null}
                    <p className="mt-2 text-sm text-fg">{role.title}</p>
                    <p className="mt-0.5 font-mono text-xs text-subtle">{role.period}</p>
                    <p className="mt-3 text-[0.9688rem] leading-relaxed text-subtle">{role.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map((principle, i) => (
            <Reveal key={principle.title} delay={i * 0.06} className="h-full">
              <div className="panel h-full rounded-[1.4rem] p-5 sm:p-6">
                <p className="font-mono text-xs text-rose tabular-nums">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="display mt-3 text-[1.5rem] leading-tight font-[400] text-fg">{principle.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-subtle">{principle.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
