import { useState } from 'react';
import { OPEN_SOURCE, type OpenSourceItem } from '../data/profile';
import { Icon } from './ui/Icon';
import { Reveal } from './ui/Reveal';
import { SectionHeading } from './ui/SectionHeading';

function DiffBar({ additions, deletions }: { readonly additions: number; readonly deletions: number }) {
  const total = additions + deletions;
  const blocks = 5;
  const green = Math.max(1, Math.round((additions / total) * blocks));
  return (
    <span className="inline-flex items-center gap-2 font-mono text-xs tabular-nums">
      <span className="text-foam">+{additions}</span>
      <span className="text-love">-{deletions}</span>
      <span aria-hidden="true" className="flex gap-0.5">
        {Array.from({ length: blocks }, (_, i) => (
          <span key={i} className={`size-2 rounded-[2px] ${i < green ? 'bg-foam' : 'bg-love'}`} />
        ))}
      </span>
    </span>
  );
}

function Card({ item }: { readonly item: OpenSourceItem }) {
  const merged = item.status === 'Merged' || item.status === 'Merged via maintainer';
  return (
    <article className="panel group relative flex h-full flex-col rounded-[1.4rem] p-6 transition-[transform,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-fg/15">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="font-mono text-xs text-subtle">{item.repo}</span>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[0.6875rem] ring-1 ${
            merged ? 'bg-iris/12 text-iris ring-iris/30' : 'bg-foam/10 text-foam ring-foam/25'
          }`}
        >
          <Icon name={merged ? 'git-merge' : 'spark'} size={12} />
          {item.status}
        </span>
      </div>
      <h3 className="display mt-5 text-[1.6rem] leading-[1.12] font-[400] text-fg">
        <a href={item.href} target="_blank" rel="noreferrer" className="after:absolute after:inset-0 after:rounded-[1.4rem]">
          {item.title}
        </a>
      </h3>
      <p className="mt-3 text-[0.9375rem] leading-relaxed text-subtle">{item.summary}</p>
      <ul className="mt-5 mb-6 space-y-2 text-sm text-fg/90">
        {item.points.map((point) => (
          <li key={point} className="flex gap-2.5">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-iris" />
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-fg/[0.07] pt-5 text-xs text-subtle">
        <span>{item.date}</span>
        <span>{item.language}</span>
        {item.additions !== undefined && item.deletions !== undefined ? (
          <DiffBar additions={item.additions} deletions={item.deletions} />
        ) : null}
        {item.issue ? (
          <a
            href={item.issue.href}
            target="_blank"
            rel="noreferrer"
            className="relative z-10 font-mono text-subtle underline decoration-fg/20 underline-offset-4 transition-colors hover:text-fg hover:decoration-fg/60"
          >
            {item.issue.label}
          </a>
        ) : null}
        <Icon
          name="arrow-up-right"
          size={16}
          className="ml-auto text-subtle transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
        />
      </div>
    </article>
  );
}

type Filter = 'all' | 'merged' | 'open';

const FILTERS: readonly { readonly id: Filter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'merged', label: 'Merged' },
  { id: 'open', label: 'Open' },
];

function matches(item: OpenSourceItem, filter: Filter): boolean {
  if (filter === 'open') return item.status === 'Open';
  if (filter === 'merged') return item.status === 'Merged' || item.status === 'Merged via maintainer';
  return true;
}

export function OpenSource() {
  const [filter, setFilter] = useState<Filter>('all');
  const items = OPEN_SOURCE.filter((item) => matches(item, filter));
  return (
    <section id="open-source" aria-labelledby="oss-title" className="relative py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading
          id="oss-title"
          eyebrow="Open source"
          lede="Merged pull requests in Warp and gh-axi, a catalog entry the axi maintainer applied for me, and a public Rust tool for the Gemini web app. Pull requests still waiting on a maintainer are marked Open, plus a FIAP finance app in Java."
        >
          Upstream, <em className="text-iris">merged and open.</em>
        </SectionHeading>
        <div role="group" aria-label="Filter by pull request status" className="mt-8 flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-[0.8125rem] transition-colors duration-300 ${
                filter === f.id
                  ? 'border border-fg bg-fg text-night'
                  : 'border border-fg/10 bg-overlay/40 text-subtle hover:border-fg/20 hover:text-fg'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.06} className="h-full">
              <Card item={item} />
            </Reveal>
          ))}
        </div>
        <p className="sr-only" role="status">
          {items.length} of {OPEN_SOURCE.length} items shown
        </p>
      </div>
    </section>
  );
}
