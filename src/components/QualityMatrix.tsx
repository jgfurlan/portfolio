import { QUALITY_MONTHS, SYNTHETIC_QUALITY, type QualityStatus } from '../data/profile';

const STATUS: Record<QualityStatus, { label: string; note: string; cell: string; mark: string }> = {
  loaded: {
    label: 'Loaded',
    note: 'Approved and in production',
    cell: 'bg-foam/[0.14] text-foam ring-foam/25',
    mark: '✓',
  },
  gaps: {
    label: 'Gaps',
    note: 'Loaded with flagged gaps',
    cell: 'bg-gold/[0.14] text-gold ring-gold/30',
    mark: '!',
  },
  rejected: {
    label: 'Rejected',
    note: 'Diverged from the totals, kept out of production',
    cell: 'bg-love/[0.14] text-love ring-love/30',
    mark: '×',
  },
  missing: {
    label: 'Missing',
    note: 'No file yet, shown as missing and never as zero',
    cell: 'bg-transparent text-subtle ring-hl-high [border-style:dashed]',
    mark: '?',
  },
};

const ORDER: readonly QualityStatus[] = ['loaded', 'gaps', 'rejected', 'missing'];

export function QualityMatrix() {
  return (
    <figure>
      <figcaption>
        <span className="block text-[0.9375rem] font-medium text-fg">Data-quality matrix</span>
        <span className="mt-0.5 block text-xs text-subtle">Every month against every report, synthetic</span>
      </figcaption>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[19rem] border-separate border-spacing-1 text-xs">
          <caption className="sr-only">Load status of each report per month, synthetic data</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[5.5rem] text-left font-normal text-subtle">
                <span className="sr-only">Report</span>
              </th>
              {QUALITY_MONTHS.map((month) => (
                <th key={month} scope="col" className="pb-1 text-center font-mono font-normal text-subtle">
                  {month}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SYNTHETIC_QUALITY.map((row) => (
              <tr key={row.report}>
                <th scope="row" className="pr-2 text-left font-normal text-fg">
                  {row.report}
                </th>
                {row.cells.map((status, i) => {
                  const s = STATUS[status];
                  return (
                    <td key={`${row.report}-${QUALITY_MONTHS[i] ?? i}`} className="p-0">
                      <span
                        title={`${row.report}, ${QUALITY_MONTHS[i] ?? ''}: ${s.label}`}
                        className={`grid h-8 place-items-center rounded-md font-mono text-[0.8125rem] ring-1 ring-inset ${s.cell}`}
                        style={status === 'missing' ? { boxShadow: 'none', border: '1px dashed var(--color-hl-high)' } : undefined}
                      >
                        <span aria-hidden="true">{s.mark}</span>
                        <span className="sr-only">{s.label}</span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs" aria-label="Status legend">
        {ORDER.map((key) => {
          const s = STATUS[key];
          return (
            <li key={key} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-px grid size-4 shrink-0 place-items-center rounded font-mono text-[0.625rem] ring-1 ring-inset ${s.cell}`}
                style={key === 'missing' ? { boxShadow: 'none', border: '1px dashed var(--color-hl-high)' } : undefined}
              >
                {s.mark}
              </span>
              <span>
                <span className="text-fg">{s.label}</span>
                <span className="block text-subtle">{s.note}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
