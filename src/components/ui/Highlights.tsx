import { Icon } from './Icon';

interface HighlightsProps {
  readonly items: readonly string[];
  readonly columns?: 1 | 2;
  readonly visible?: number;
  /** The heading level under the enclosing section: h4 inside a case study, h3 under a section. */
  readonly heading?: 'h3' | 'h4';
}

const number = (i: number) => String(i + 1).padStart(2, '0');

function Item({ text, index }: { readonly text: string; readonly index: number }) {
  return (
    <li className="grid grid-cols-[2rem_1fr] gap-3 border-t border-fg/[0.07] py-3.5 text-[0.9375rem] leading-relaxed text-fg/90">
      <span className="pt-0.5 font-mono text-xs text-(--accent) tabular-nums">{number(index)}</span>
      <span>{text}</span>
    </li>
  );
}

/**
 * "What I built": the first few points stay visible and the rest sit in a native
 * disclosure, so they are still in the prerendered HTML and in search results.
 */
export function Highlights({ items, columns = 1, visible = 3, heading: Heading = 'h4' }: HighlightsProps) {
  const shown = items.slice(0, visible);
  const more = items.slice(visible);
  const grid = columns === 2 ? 'grid gap-x-10 md:grid-cols-2' : '';
  return (
    <>
      <Heading className="eyebrow text-subtle">What I built</Heading>
      <ol className={`mt-4 ${grid}`}>
        {shown.map((text, i) => (
          <Item key={text} text={text} index={i} />
        ))}
      </ol>
      {more.length > 0 ? (
        <details className="group/more border-t border-fg/[0.07]">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-full py-3 text-sm text-subtle transition-colors hover:text-fg [&::-webkit-details-marker]:hidden">
            <Icon
              name="chevron-right"
              size={15}
              className="rotate-90 text-(--accent) transition-transform duration-300 group-open/more:-rotate-90"
            />
            <span className="group-open/more:hidden">
              {more.length} more {more.length === 1 ? 'detail' : 'details'}
            </span>
            <span className="hidden group-open/more:inline">Fewer details</span>
          </summary>
          <ol start={visible + 1} className={grid}>
            {more.map((text, i) => (
              <Item key={text} text={text} index={visible + i} />
            ))}
          </ol>
        </details>
      ) : null}
    </>
  );
}
