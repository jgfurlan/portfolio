import { useEffect, useState } from 'react';
import { PROFILE } from '../data/profile';
import { Icon } from './ui/Icon';
import { Reveal } from './ui/Reveal';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (copied === 'idle') return undefined;
    const timer = setTimeout(() => setCopied('idle'), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_100%,rgb(196_167_231/0.16),transparent_70%),radial-gradient(40%_40%_at_15%_80%,rgb(235_188_186/0.10),transparent_70%)]"
      />
      <div className="container-page">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="eyebrow flex items-center justify-center gap-3 text-subtle">
            <span aria-hidden="true" className="h-px w-8 bg-hl-high" />
            Contact
            <span aria-hidden="true" className="h-px w-8 bg-hl-high" />
          </p>
          <h2 id="contact-title" className="display mt-6 text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.98] font-[360] text-fg">
            Have a system that <em className="text-gradient pr-[0.06em]">has to be right?</em>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-subtle">
            Payments, back-office products, reporting or data pipelines. I reply in English or Portuguese, from{' '}
            {PROFILE.location} ({PROFILE.timezone}).
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`mailto:${PROFILE.email}`}
              className="group inline-flex max-w-full items-center gap-2.5 rounded-full bg-rose px-6 py-3.5 text-[0.9375rem] font-medium text-night shadow-[0_10px_40px_-12px_rgb(235_188_186/0.55)] transition-[transform,background-color] duration-300 hover:bg-[#f1cdcb] active:scale-[0.98]"
            >
              <Icon name="mail" size={17} />
              <span className="truncate">{PROFILE.email}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                void copyText(PROFILE.email).then((ok) => setCopied(ok ? 'copied' : 'failed'));
              }}
              className="inline-flex items-center gap-2 rounded-full border border-fg/12 bg-overlay/50 px-5 py-3.5 text-[0.9375rem] text-fg transition-colors duration-300 hover:border-fg/25 hover:bg-overlay"
            >
              <Icon name={copied === 'copied' ? 'check' : 'copy'} size={16} className={copied === 'copied' ? 'text-foam' : ''} />
              {copied === 'copied' ? 'Copied' : 'Copy email'}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {copied === 'copied' ? 'Email address copied to the clipboard.' : copied === 'failed' ? 'Copy failed. Select the address instead.' : ''}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
            <a
              href={PROFILE.resume}
              target="_blank"
              rel="noreferrer"
              type="application/pdf"
              className="inline-flex items-center gap-2 text-subtle transition-colors hover:text-fg"
            >
              <Icon name="file" size={17} />
              Resume (PDF)
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-subtle transition-colors hover:text-fg"
            >
              <Icon name="linkedin" size={17} />
              LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-subtle transition-colors hover:text-fg"
            >
              <Icon name="github" size={17} />
              GitHub
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
