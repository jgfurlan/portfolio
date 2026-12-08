import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  readonly id: string;
  readonly eyebrow: string;
  readonly index?: string;
  readonly children: ReactNode;
  readonly lede?: ReactNode;
}

export function SectionHeading({ id, eyebrow, index, children, lede }: SectionHeadingProps) {
  return (
    <Reveal className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <p className="eyebrow flex items-center gap-3 text-subtle">
          {index ? <span className="text-iris">{index}</span> : null}
          <span aria-hidden="true" className="h-px w-8 bg-hl-high" />
          {eyebrow}
        </p>
        <h2 id={id} className="display mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] font-[380] text-fg">
          {children}
        </h2>
      </div>
      {lede ? (
        <p className="text-[1.0625rem] leading-relaxed text-subtle md:col-span-5 md:pb-2">{lede}</p>
      ) : null}
    </Reveal>
  );
}
