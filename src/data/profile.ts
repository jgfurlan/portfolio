// Every claim on this page comes from a verified source: the facts bank,
// merged pull requests, or repository READMEs. Numbers shown in charts are
// synthetic and labeled as such where they appear.

import { asset } from '../lib/asset';

export const PROFILE = {
  name: 'João Gabriel Furlan',
  shortName: 'João Furlan',
  role: 'Full Stack Software Engineer',
  company: 'TCR Finance',
  location: 'Brazil',
  timezone: 'UTC-3',
  hours: '9:00 to 18:00 São Paulo, 7:00 to 16:00 US Eastern',
  english: 'Fluent English (C1/C2)',
  email: 'joaogfurlan@hotmail.co.uk',
  linkedin: 'https://www.linkedin.com/in/jgfurlan/',
  github: 'https://github.com/jgfurlan',
  /** The current resume, served from public/ under the site's base path. */
  resume: asset('/Joao_Gabriel_Furlan_Resume.pdf'),
  portrait: {
    src: asset('/images/joao-furlan-600.webp'),
    srcSet: `${asset('/images/joao-furlan-384.webp')} 384w, ${asset('/images/joao-furlan-600.webp')} 600w`,
    width: 600,
    height: 750,
    alt: 'Portrait of João Gabriel Furlan standing in front of the Laboratório Furlan building',
  },
  avatar: {
    src: asset('/images/joao-furlan-avatar.webp'),
    width: 144,
    height: 144,
  },
} as const;

export interface NavItem {
  readonly id: string;
  readonly label: string;
}

export const NAV: readonly NavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Data & BI' },
  { id: 'fiap', label: 'FIAP' },
  { id: 'open-source', label: 'Open source' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export interface HeroStat {
  readonly value: string;
  readonly label: string;
  readonly detail: string;
}

export const HERO_STATS: readonly HeroStat[] = [
  { value: '4', label: 'locales shipped', detail: 'pt-BR, en-US, es-ES and fr-FR with fallback chains' },
  { value: '6×', label: 'editions a day', detail: 'Pulso posts to leadership every four hours' },
  { value: '2', label: 'merged Warp PRs', detail: 'Rust contributions to warpdotdev/warp' },
  { value: '11', label: 'years in lab operations', detail: 'Laboratório Furlan 2012 to 2023, data and automation since Oct 2019' },
];

/** A focal crop of a screen at twice the phone display width, so its text stays legible. */
export interface ScreenCrop {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

/** A pt-BR label visible on a screen and its English meaning. */
export type GlossaryEntry = readonly [ptBR: string, en: string, scope?: 'wide'];

export interface Screen {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  readonly chrome: string;
  readonly mobile: ScreenCrop;
  /** Key labels of a pt-BR screen, translated for English readers. */
  readonly glossary?: readonly GlossaryEntry[];
}

export type CaseVisual = 'gallery' | 'pulso' | 'payments' | 'lab';

export interface CaseStudy {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly kicker: string;
  readonly context: string;
  readonly role: string;
  readonly period: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly stack: readonly string[];
  readonly visual: CaseVisual;
  readonly screens: readonly Screen[];
  readonly accent: 'rose' | 'iris' | 'foam' | 'gold' | 'love';
  /** Hover preview in the work index; omitted where the visual is native, not a screenshot. */
  readonly preview?: string;
  /** 'wide' gives the visual the full width, with the text above and below it. */
  readonly layout?: 'split' | 'wide';
}

const crop = (name: string, width = 696, height = 522): ScreenCrop => ({
  src: asset(`/images/work/${name}-m.webp`),
  width,
  height,
});

export const CASE_STUDIES: readonly CaseStudy[] = [
  {
    id: 'payments',
    index: '01',
    title: 'Payment integrity',
    kicker: 'Idempotent money movement',
    context: 'Hubib Marketplace',
    role: 'Payments and marketplace backend',
    period: 'Oct to Nov 2026',
    summary:
      'Debits, refunds and PIX shipping payouts for a marketplace paid with wallet balance and points, built so a timeout and a retry can never pay twice.',
    highlights: [
      'One debit per order: partial unique indexes plus pg_advisory_xact_lock per order, and a dedupe that also checks the amount and tokens.',
      'PIX shipping payouts are reserved as pending before the provider call, with the check and the insert in one transaction serialized per order.',
      'Proven refusals release the order; ambiguous outcomes (timeout, network) stay pending for reconciliation; a resend gets HTTP 409 instead of a false paid.',
      'No duplicate payouts in the timeout and expired-lock scenarios, covered by tests. The marketplace had not launched yet, so this was validated locally and in staging.',
      'Put a staging database created with db push under Prisma migrations: schema diff in a disposable container, migrate resolve, a verified pg_dump backup, a rehearsal on a TEMPLATE copy, and migrate diff --exit-code at zero before touching the real one.',
    ],
    stack: ['TypeScript', 'NestJS', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis'],
    visual: 'payments',
    layout: 'wide',
    accent: 'love',
    screens: [],
  },
  {
    id: 'decripto',
    index: '02',
    title: 'DeCripto',
    kicker: 'Regulatory crypto-asset reporting',
    context: 'Hubib SuperApp',
    role: 'Report engine, snapshot job and admin screen',
    period: 'Oct to Nov 2026',
    summary:
      "Monthly crypto-asset declaration for Brazil's Federal Revenue (IN RFB 2.291/2025), generated from the exchange ledger in the official PJ and CO layouts.",
    highlights: [
      'Classifies every operation and values it in BRL: the BRL leg when there is one, then the day’s pair rate from swaps, then USD times the Central Bank PTAX sell rate. A missing quote becomes a blocking issue, never an invented price.',
      'Validation splits blocking issues (HTTP 409, the JSON stays locked) from foreign-customer registration gaps that can ship after an explicit confirmation. The XLSX reconciliation sheet always downloads.',
      'Read-only by construction: REPEATABLE READ, READ ONLY transactions with SELECTs only, a fail-closed allowlist on top of the read permission, customers masked on screen, and an audit log with counts but no personal data.',
      'Golden tests compare the output with the official example sheets: half-up rounding, 2 decimals for values and 10 for quantities.',
      'A monthly balance snapshot (BullMQ, 23:59:59 BRT on the last day of the month) reads in primary-key batches without row locks, is idempotent per cut-off, and refuses a capture more than 60 s late instead of writing a wrong fiscal balance.',
      'Later extracted into its own repository with git filter-repo, keeping every original commit and author.',
    ],
    stack: ['TypeScript', 'Fastify', 'Prisma', 'PostgreSQL', 'BullMQ', 'Redis', 'decimal.js', 'ExcelJS', 'React'],
    visual: 'gallery',
    accent: 'iris',
    preview: asset('/images/work/decripto-preview.webp'),
    screens: [
      {
        id: 'decripto-preview',
        label: 'Closed-month preview',
        caption: 'Preview of a closed month: operations by type, scope exclusions and issues by severity. Synthetic data from a mock API.',
        src: asset('/images/work/decripto-preview.webp'),
        width: 920,
        height: 1180,
        alt: 'DeCripto admin screen with layout, year and month selectors, a summary of operations by type and a table of issues with masked customer IDs, filled with synthetic data',
        chrome: 'admin / control / decripto',
        mobile: crop('decripto-preview'),
        glossary: [
          ['Gerar prévia', 'Generate preview', 'wide'],
          ['Operações por tipo', 'Operations by type'],
          ['Pendências', 'Issues'],
          ['cadastro de estrangeiro', 'foreign-customer registration'],
          ['Baixar XLSX (conferência)', 'Download the reconciliation XLSX', 'wide'],
        ],
      },
    ],
  },
  {
    id: 'popups',
    index: '03',
    title: 'Pop-Up System',
    kicker: 'In-app messaging, end to end',
    context: 'Hubib SuperApp',
    role: 'Backend API and admin panel',
    period: 'Sep to Oct 2026',
    summary:
      'Marketing schedules in-app pop-ups in four formats and four languages, previews them live, and nothing reaches customers without a second factor.',
    highlights: [
      'Four formats (modal, bottom sheet, top banner, fullscreen) and three content types: manual, image, and short vertical video uploaded to PandaVideo over TUS by the backend, so the API key never reaches the browser.',
      'Four locales resolved as requested locale, then pt-BR, then root columns. One click drafts the translations, and the route only returns suggestions for the operator to review: it never publishes on its own.',
      'The first translator used the Anthropic SDK with Zod structured output, rate limiting and prompt-injection defenses, failing closed. It was later moved to an internal translation worker.',
      'Every pop-up is born inactive. Publishing requires a second factor, and any edit pauses a live pop-up.',
      'Frequency capping evaluated on the server (once per day, until clicked), audiences by Club, Hubib Try and card tier, a monthly lineup with drag-to-reorder priority, and a live mobile and desktop simulator.',
      'Two hostile review passes before merge, each fix landing with a test that failed first: the module suite grew from 303 to 423 tests.',
    ],
    stack: ['TypeScript', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis', 'React', 'TanStack Query', 'Ajv', 'Zod'],
    visual: 'gallery',
    accent: 'rose',
    preview: asset('/images/work/popups-preview.webp'),
    screens: [
      {
        id: 'popups-editor',
        label: 'Editor',
        caption: 'Composer with four locales, one-click translation drafts and the live mobile simulator.',
        src: asset('/images/work/popups-editor.webp'),
        width: 856,
        height: 1740,
        alt: 'Pop-up editor in the Hubib admin panel showing type selection, the four locale tabs and a live mobile simulator',
        chrome: 'admin / pop-ups / new',
        mobile: crop('popups-editor'),
        glossary: [
          ['Tipo de Pop-up', 'Pop-up type', 'wide'],
          ['Idiomas & Traduções', 'Languages and translations'],
          ['Título do Pop-up', 'Pop-up title'],
          ['Mensagem / Descrição', 'Message and description'],
          ['Traduzir idiomas', 'Translate languages', 'wide'],
          ['Simulador em tempo real', 'Live simulator', 'wide'],
        ],
      },
      {
        id: 'popups-preview',
        label: 'Preview',
        caption: 'Desktop preview with locale switcher and the delivery settings the server enforces.',
        src: asset('/images/work/popups-preview.webp'),
        width: 1152,
        height: 784,
        alt: 'Pop-up preview modal with desktop simulator, locale switcher and delivery settings; engagement numbers are blurred',
        chrome: 'admin / pop-ups / preview',
        mobile: crop('popups-preview', 660, 495),
        glossary: [
          ['Configurações da notificação', 'Notification settings'],
          ['Prioridade de fila', 'Queue priority'],
          ['Período ativo', 'Active period'],
          ['Métricas de engajamento', 'Engagement metrics, blurred'],
        ],
      },
      {
        id: 'popups-calendar',
        label: 'Lineup',
        caption: 'Monthly lineup: every day shows what is live and what is queued behind it.',
        src: asset('/images/work/popups-calendar.webp'),
        width: 856,
        height: 662,
        alt: 'Monthly pop-up lineup calendar showing active and queued pop-ups per day',
        chrome: 'admin / pop-ups / calendar',
        mobile: crop('popups-calendar'),
        glossary: [
          ['Agenda mensal', 'Monthly schedule', 'wide'],
          ['ativo', 'live'],
          ['em fila', 'queued'],
          ['Livre', 'Free'],
        ],
      },
    ],
  },
  {
    id: 'pulso',
    index: '04',
    title: 'Pulso',
    kicker: 'A pulse of the business every four hours',
    context: 'Hubib SuperApp',
    role: 'Cash & coverage block and correctness fixes',
    period: 'Oct to Nov 2026',
    summary:
      'Leadership gets an edition on Slack at 00h, 04h, 08h, 12h, 16h and 20h BRT. I built the cash and coverage side of it, where a wrong number is worse than a missing one.',
    highlights: [
      'Cash & coverage: backing compared against client obligations, with the house treasury kept apart.',
      'Coverage alerts flag a low level or a sharp daily drop. The thresholds shown on this page are illustrative.',
      'Missing is not zero: an unavailable source shows as unavailable, and partial totals are never published.',
      'Every source gets its own timeout and retries. Coverage is compared with the previous edition and with midnight.',
    ],
    stack: ['TypeScript', 'Node.js', 'Prisma', 'PostgreSQL', 'Slack API', 'Jest'],
    visual: 'pulso',
    accent: 'foam',
    screens: [],
  },
  {
    id: 'backoffice',
    index: '05',
    title: 'Back-office',
    kicker: 'Operator screens that show their sources',
    context: 'Hubib admin and Hubib Shop',
    role: 'Admin features, API and authorization',
    period: 'Aug to Nov 2026',
    summary:
      'Operator screens where every number states its criterion, every action checks a permission, and an error shows as an error instead of a zero.',
    highlights: [
      'Cards section: units sold per tier and month, a sortable revenue table with totals, a tier upgrade funnel with median days, and cards expiring in 0-30, 31-60 and 61-90 days with a coverage note. Texts in four languages.',
      'Card metrics are computed in the backend, with their criteria written on screen.',
      'Admin actions are authorized on the server and fail closed.',
      'Contributed to Hubib Shop operations, the marketplace admin and its API: a second-approver limit for disputes, refunds and disputes capped per currency, and orders released to fulfillment only after payment.',
    ],
    stack: ['TypeScript', 'React', 'TanStack Query', 'react-i18next', 'Fastify', 'Prisma', 'PostgreSQL'],
    visual: 'gallery',
    accent: 'gold',
    preview: asset('/images/work/backoffice-cards.webp'),
    screens: [
      {
        id: 'backoffice-cards',
        label: 'Card sales',
        caption: 'Units sold per tier and month, with value and average ticket. Synthetic end-to-end data.',
        src: asset('/images/work/backoffice-cards.webp'),
        width: 936,
        height: 1028,
        alt: 'Card sales panel with stacked bars of units sold per tier and month and a sortable table by tier, filled with synthetic data',
        chrome: 'admin / dashboard / cards',
        mobile: crop('backoffice-cards'),
        glossary: [
          ['Vendas de Cartões', 'Card sales', 'wide'],
          ['Unidades vendidas por nível e mês', 'Units sold per tier and month', 'wide'],
          ['Ticket médio', 'Average ticket'],
          ['Vendas por nível', 'Sales per tier'],
          ['Origem do saldo', 'Balance source', 'wide'],
        ],
      },
      {
        id: 'backoffice-funnel',
        label: 'Funnel & expiring',
        caption: 'Tier upgrade funnel with median days, and cards expiring in the next 90 days.',
        src: asset('/images/work/backoffice-funnel.webp'),
        width: 936,
        height: 570,
        alt: 'Tier upgrade funnel and cards expiring in 0 to 30, 31 to 60 and 61 to 90 days, filled with synthetic data',
        chrome: 'admin / dashboard / cards',
        mobile: crop('backoffice-funnel'),
        glossary: [
          ['Funil de nível', 'Tier funnel'],
          ['mediana', 'median'],
          ['Cartões vencendo', 'Cards expiring'],
          ['Em 0 a 30 dias', 'In 0 to 30 days'],
        ],
      },
      {
        id: 'shop-admin-today',
        label: 'Shop: Today',
        caption: 'Hubib Shop operations: decisions resolved without leaving the queue. Local end-to-end data.',
        src: asset('/images/work/shop-admin-today.webp'),
        width: 1440,
        height: 900,
        alt: 'Hubib Shop admin Today screen with decision queue, weekly volume and monthly order funnel, filled with local test data',
        chrome: 'shop admin / today',
        mobile: crop('shop-admin-today'),
        glossary: [
          ['Hoje', 'Today'],
          ['Precisa de você', 'Needs you'],
          ['Decidir solicitação', 'Decide on a request'],
          ['Fretes a aprovar', 'Shipping to approve'],
          ['Repasses a pagar', 'Supplier payouts due'],
        ],
      },
      {
        id: 'shop-admin-permissions',
        label: 'Shop: Permissions',
        caption: 'Permission matrix per role: what each profile can see and do.',
        src: asset('/images/work/shop-admin-permissions.webp'),
        width: 1234,
        height: 790,
        alt: 'Hubib Shop admin settings with a permissions-by-role table listing each permission and what it allows',
        chrome: 'shop admin / settings',
        mobile: crop('shop-admin-permissions'),
        glossary: [
          ['Configurações', 'Settings'],
          ['Acessos e equipe', 'Access and team'],
          ['Transportadoras', 'Carriers'],
        ],
      },
      {
        id: 'shop-admin-disputes',
        label: 'Shop: Disputes',
        caption: 'Dispute report: why disputes happen, how long they take, and what was decided but not executed.',
        src: asset('/images/work/shop-admin-disputes.webp'),
        width: 1688,
        height: 760,
        alt: 'Hubib Shop dispute report with counters for open, decided and paid disputes, on an empty local database',
        chrome: 'shop admin / reports / disputes',
        mobile: crop('shop-admin-disputes'),
        glossary: [
          ['Disputas', 'Disputes'],
          ['Decididas sem execução', 'Decided, not executed'],
          ['Silêncio do cliente', 'Customer silence', 'wide'],
          ['Pago ao comprador', 'Paid to the buyer'],
          ['Desfechos', 'Outcomes', 'wide'],
        ],
      },
    ],
  },
];

export const LAB = {
  id: 'lab',
  index: '06',
  title: 'Laboratório Furlan',
  kicker: 'Data, BI and monthly reports for a clinical lab',
  role: 'Operations 2012 to 2023, data and automation since 2019',
  summary:
    'Eleven years inside the lab’s operations, and since October 2019 the data work behind its decisions: extraction from the ERP, a versioned DuckDB warehouse and monthly reports for the directors.',
  highlights: [
    'Extraction from the Shift LIS and Controller ERP through an isolated headless Chrome over CDP, with every file hashed (sha256) and its parameters recorded.',
    'A DuckDB star schema (months, exams, payers, units, sectors, cost centers, items, suppliers) whose facts keep every extraction version; the current views read only the latest approved one.',
    'A data-quality matrix of every month against every report: a missing file never becomes zero, and a divergence never becomes production.',
    'A revenue bridge that splits the change of the month into volume, exam mix, price, new and exited exams, and closes exactly to the total.',
    'Publishing reads the warehouse only, in read-only mode, and writes a self-contained offline HTML panel (Altair and Vega-Lite inlined) plus a two-page A4 PDF (Matplotlib), with 0600 file modes on an encrypted vault.',
    'Earlier generators: a management report (Jinja2 printed by headless Chrome, colorblind-validated palette), an inventory report (ABC curve, stock value over time, prices against IPCA) and supply-chain automation on ERP data with Python, FastAPI, SQL and scikit-learn.',
  ],
  stack: ['Python', 'uv', 'DuckDB', 'SQL', 'Altair', 'Vega-Lite', 'Matplotlib', 'Jinja2', 'FastAPI', 'scikit-learn', 'CDP'],
  synthetic:
    'Every number in this section was generated for this page and computed by the real pipeline. No patient, payer or revenue data from the lab appears anywhere here.',
} as const;

export interface BridgeStep {
  readonly label: string;
  readonly value: number;
  readonly kind: 'total' | 'delta';
}

// Synthetic dataset, computed by the lab's own bridge code (lab.consultas.cascata)
// on a generated DuckDB. Values in synthetic BRL.
export const SYNTHETIC_BRIDGE: readonly BridgeStep[] = [
  { label: 'September', value: 251133, kind: 'total' },
  { label: 'Volume', value: 50658, kind: 'delta' },
  { label: 'Exam mix', value: 6187, kind: 'delta' },
  { label: 'Price', value: 22764, kind: 'delta' },
  { label: 'New exams', value: 31971, kind: 'delta' },
  { label: 'Exited', value: -19589, kind: 'delta' },
  { label: 'Adjustments', value: 0, kind: 'delta' },
  { label: 'October', value: 343124, kind: 'total' },
];

export type QualityStatus = 'loaded' | 'gaps' | 'rejected' | 'missing';

export const QUALITY_MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'] as const;

export const SYNTHETIC_QUALITY: readonly { readonly report: string; readonly cells: readonly QualityStatus[] }[] = [
  { report: 'Procedures', cells: ['loaded', 'loaded', 'loaded', 'loaded', 'loaded', 'loaded'] },
  { report: 'Payers', cells: ['loaded', 'loaded', 'rejected', 'loaded', 'loaded', 'loaded'] },
  { report: 'Sectors', cells: ['loaded', 'missing', 'loaded', 'loaded', 'loaded', 'loaded'] },
  { report: 'Units', cells: ['loaded', 'loaded', 'loaded', 'loaded', 'gaps', 'loaded'] },
];

export const LAB_PIPELINE: readonly { readonly title: string; readonly detail: string }[] = [
  { title: 'Shift ERP', detail: 'LIS and Controller reports' },
  { title: 'Headless Chrome', detail: 'Isolated CDP session' },
  { title: 'Manifest', detail: 'sha256 per file' },
  { title: 'DuckDB', detail: 'Versioned star schema' },
  { title: 'Quality gate', detail: 'Missing is never zero' },
  { title: 'Panel + PDF', detail: 'Offline HTML, A4 report' },
];

export type OpenSourceStatus = 'Merged' | 'Merged via maintainer' | 'Open' | 'Public tool' | 'Academic project';

export interface OpenSourceItem {
  readonly id: string;
  readonly repo: string;
  readonly title: string;
  /** 'Merged via maintainer' is a pull request closed and re-applied by its maintainer, never counted as the author's own merge. */
  readonly status: OpenSourceStatus;
  readonly date: string;
  readonly language: string;
  readonly href: string;
  readonly additions?: number;
  readonly deletions?: number;
  readonly issue?: { readonly label: string; readonly href: string };
  readonly summary: string;
  readonly points: readonly string[];
}

export const OPEN_SOURCE: readonly OpenSourceItem[] = [
  {
    id: 'warp-12380',
    repo: 'warpdotdev/warp',
    title: 'Support for Google’s Antigravity CLI (agy)',
    status: 'Merged',
    date: 'Jun 24, 2026',
    language: 'Rust',
    href: 'https://github.com/warpdotdev/warp/pull/12380',
    additions: 149,
    deletions: 2,
    issue: { label: 'Closes #11368', href: 'https://github.com/warpdotdev/warp/issues/11368' },
    summary: 'Warp recognizes agy sessions and treats them as a first-class CLI agent.',
    points: ['Agent recognition and branding', 'Telemetry events', 'Command classification'],
  },
  {
    id: 'warp-16373',
    repo: 'warpdotdev/warp',
    title: 'Antigravity CLI session listener and rich input strategy',
    status: 'Merged',
    date: 'Oct 15, 2026',
    language: 'Rust',
    href: 'https://github.com/warpdotdev/warp/pull/16373',
    additions: 227,
    deletions: 8,
    issue: { label: 'Closes #13147', href: 'https://github.com/warpdotdev/warp/issues/13147' },
    summary: 'Structured session events for agy, so Warp knows when a task starts, ends or needs input.',
    points: [
      'DefaultSessionListener with OSC 777 notifications',
      'task_started, task_complete and prompt_required aliases in the v1 parser',
      'antigravity accepted as a command prefix, DelayedEnter submit strategy',
      'Unit tests plus product and tech specs',
    ],
  },
  {
    id: 'axi-322',
    repo: 'kunchenguid/axi',
    title: 'gemini-axi in the community catalog',
    status: 'Merged via maintainer',
    date: 'Dec 24, 2026',
    language: 'YAML',
    href: 'https://github.com/kunchenguid/axi/pull/322',
    additions: 52,
    deletions: 0,
    summary: 'My catalog entry for gemini-axi was applied by the maintainer as a port of my own pull request, which was closed unmerged.',
    points: ['Merged by the maintainer in #322, as a port of #321', 'Tag v0.1.0 on jgfurlan/gemini-axi'],
  },
  {
    id: 'gh-axi-294',
    repo: 'kunchenguid/gh-axi',
    title: 'Review threads: pr threads and pr thread-reply',
    status: 'Merged',
    date: 'Dec 25, 2026',
    language: 'TypeScript',
    href: 'https://github.com/kunchenguid/gh-axi/pull/294',
    additions: 637,
    deletions: 3,
    issue: { label: 'Closes #248', href: 'https://github.com/kunchenguid/gh-axi/issues/248' },
    summary: 'Two new subcommands to list and answer the review threads of a pull request.',
    points: ['Suggestions and README docs for the new commands', 'A helper that strips known HTML tags but keeps generics like a<b && c>d', 'Unit tests with mocks; not run against a live pull request'],
  },
  {
    id: 'chrome-devtools-axi-224',
    repo: 'kunchenguid/chrome-devtools-axi',
    title: 'Bring the page to the front before screenshots',
    status: 'Open',
    date: 'Dec 30, 2026',
    language: 'TypeScript',
    href: 'https://github.com/kunchenguid/chrome-devtools-axi/pull/224',
    additions: 61,
    deletions: 1,
    summary: 'select_page calls bringToFront before take_screenshot and emulate. The maintainer marked it as their decision because it changes default behavior.',
    points: ['No new push requested by the maintainer', 'A live check with a real window was inconclusive'],
  },
  {
    id: 'temporal-843',
    repo: 'temporalio/ai-integrations',
    title: 'Memory fix for repeated union validation in openai_agents',
    status: 'Open',
    date: 'Dec 30, 2026',
    language: 'Python',
    href: 'https://github.com/temporalio/ai-integrations/pull/843',
    additions: 65,
    deletions: 1,
    issue: { label: 'Issue #816', href: 'https://github.com/temporalio/ai-integrations/issues/816' },
    summary: 'Avoids validating the same unions again for each input item. In a local run on identical 7,504,083 bytes, the last turn went from 10.423 to 0.892 ms.',
    points: ['CI and security checks wait on the maintainers, and there is no review yet', 'Local peak process memory went from 325.75 to 301.06 MiB; the 795 ms in the report was not reproduced'],
  },
  {
    id: 'infisical-8540',
    repo: 'Infisical/infisical',
    title: 'Webhook Secret Path help text and glob tests',
    status: 'Open',
    date: 'Dec 30, 2026',
    language: 'TypeScript',
    href: 'https://github.com/Infisical/infisical/pull/8540',
    issue: { label: 'Issue #8483', href: 'https://github.com/Infisical/infisical/issues/8483' },
    summary: 'Explains that /** matches subfolders and / only the root, in the description of the webhook Secret Path field.',
    points: ['Unit tests for the glob, with picomatch', 'Rebased on main, with the text ported to the new form'],
  },
  {
    id: 'gemini-axi',
    repo: 'jgfurlan/gemini-axi',
    title: 'gemini-axi',
    status: 'Public tool',
    date: 'Oct 2026',
    language: 'Rust',
    href: 'https://github.com/jgfurlan/gemini-axi',
    summary: 'A Rust CLI that lets agents use the Gemini web app (chat, Deep Research, Gems) through the signed-in browser over CDP, without an API key.',
    points: ['TOON output contract for agents', 'Strict argument validation before browser access', 'Commands never prompt interactively'],
  },
  {
    id: 'fintech-fiap-2026',
    repo: 'jgfurlan/fintech-fiap-2026',
    title: 'Personal finance app (FIAP)',
    status: 'Academic project',
    date: 'Dec 2026',
    language: 'Java',
    href: 'https://github.com/jgfurlan/fintech-fiap-2026',
    summary: 'A personal finance app for my Systems Analysis degree: a Spring Boot API on Oracle with a React and TypeScript front end. Synthetic data only.',
    points: [
      'Money as BigDecimal and NUMBER(15,2), rounded half-even',
      'Versioned schema that the API validates on startup',
      'Session login, and each user reads only their own data',
      'JUnit and MockMvc against a real Oracle in CI',
      'Playwright runs in CI on every pull request and push to main, in Chromium against Oracle Free in a container (PR #23, merged Dec 30, 2026)',
      'Implemented by coding agents under my direction',
    ],
  },
];

export interface FiapLink {
  readonly label: string;
  readonly href: string;
}

export interface FiapProject {
  readonly id: string;
  readonly title: string;
  readonly kicker: string;
  /** What the reader can check: a public repository, a private one, or a live demo. */
  readonly access: string;
  readonly summary: string;
  readonly points: readonly string[];
  readonly links: readonly FiapLink[];
  readonly screen?: Screen;
}

/** Each line was checked on GitHub on 2026-12-30. */
export const FIAP_PROJECTS: readonly FiapProject[] = [
  {
    id: 'terrapulse',
    title: 'TerraPulse',
    kicker: 'FIAP Space Solution',
    access: 'Private repository, no public link',
    summary:
      'Real INPE alerts on a map, with a chat agent that answers from the data and names the alert it used. Merged on Dec 30, 2026 with a passing CI run on main.',
    points: [
      'Real public INPE alerts (DETER and PRODES) in PostGIS, loaded idempotently, replacing four fixed markers',
      'Map of polygons with filters by state, source and date',
      'The chat agent only runs four fixed, parameterized PostGIS queries, never generated SQL',
      'It cites the id of each alert, drops ids it could not verify, writes traces and defends against prompt injection',
      'Anthropic, Ollama or an offline replay as the model; the README demo used the replay, with no model call',
      'The vegetation index in the database is sample data, not a measurement',
    ],
    links: [],
  },
  {
    id: 'jovi-flow',
    title: 'JOVI Flow',
    kicker: 'FIAP JOVI Challenge',
    access: 'Public repository and live demo',
    summary:
      'My FIAP JOVI Challenge web app, now with a green CI and a live page. The app itself did not change; the work was CI and documentation (PR #42, merged Dec 24, 2026).',
    points: [
      'Stylelint back to green',
      'A mobile audit and a Lighthouse mobile budget (under 150 KB transferred) that block the deploy',
      'An English README with a GIF and a link to the live page',
      'Two build dependencies updated',
    ],
    links: [
      { label: 'Live demo', href: 'https://jgfurlan.github.io/JOVI-Flow-FIAP-2026/' },
      { label: 'Repository', href: 'https://github.com/jgfurlan/JOVI-Flow-FIAP-2026' },
    ],
    screen: {
      id: 'jovi-demo',
      label: 'Demo mode',
      caption: 'The live page without a camera: demo mode with a simulated feed, no real photo.',
      src: asset('/images/work/jovi-demo.webp'),
      width: 1440,
      height: 900,
      alt: 'JOVI Flow in demo mode: a blue and yellow simulated camera feed with a shutter button and a demo mode badge',
      chrome: 'jgfurlan.github.io/JOVI-Flow-FIAP-2026',
      mobile: crop('jovi-demo'),
      glossary: [
        ['MODO DEMO', 'Demo mode', 'wide'],
        ['Sugestão: Luz Natural', 'Suggestion: natural light'],
        ['Modo Demo: nenhuma câmera encontrada', 'Demo mode: no camera found'],
        ['SIMULAÇÃO', 'Simulation', 'wide'],
      ],
    },
  },
  {
    id: 'guarda-pii-br',
    title: 'guarda-pii-br',
    kicker: 'Public showcase, MIT',
    access: 'Public repository and in-browser playground',
    summary:
      'A library that masks Brazilian personal data and filters LLM output, in TypeScript and Python. Merged Dec 30, 2026 with CI and the Pages deploy passing.',
    points: [
      'Masks CPF, CNPJ, Pix keys, phone numbers, e-mail and names, and filters LLM output',
      'No runtime dependencies, and the same conformance cases in both packages',
      'Synthetic attacks and 100% synthetic data; the playground has no network calls and no analytics',
      'Not published to any package registry, and not yet evaluated against real models',
    ],
    links: [
      { label: 'Playground', href: 'https://jgfurlan.github.io/guarda-pii-br/' },
      { label: 'Repository', href: 'https://github.com/jgfurlan/guarda-pii-br' },
    ],
    screen: {
      id: 'guarda-playground',
      label: 'Playground',
      caption: 'The playground with a synthetic support ticket: the masked text on the right and the output filter below it.',
      src: asset('/images/work/guarda-playground.webp'),
      width: 1440,
      height: 900,
      alt: 'The guarda-pii-br playground showing a synthetic ticket with its CPF, e-mail, phone and Pix key replaced by markers',
      chrome: 'jgfurlan.github.io/guarda-pii-br',
      mobile: crop('guarda-playground'),
      glossary: [
        ['Máscara', 'Mask'],
        ['Texto de entrada', 'Input text'],
        ['Filtro de saída', 'Output filter', 'wide'],
        ['BLOQUEADO', 'Blocked', 'wide'],
        ['Limpar', 'Clear'],
        ['Copiar', 'Copy', 'wide'],
      ],
    },
  },
];

export interface Role {
  readonly company: string;
  readonly detail?: string;
  readonly title: string;
  readonly period: string;
  readonly summary: string;
  readonly current?: boolean;
}

export const JOURNEY: readonly Role[] = [
  {
    company: 'TCR Finance',
    title: 'Full Stack Software Engineer',
    period: 'Nov 2026 to present · full-time, remote',
    current: true,
    summary:
      'Brazilian fintech for international settlement and stablecoin liquidity infrastructure (USDT/USDC, Pix, SWIFT). Backend and full stack services for cross-border payment flows, liquidity operations and reliable financial integrations with TypeScript, Node.js and PostgreSQL.',
  },
  {
    company: 'Hubib SuperApp',
    detail: 'Nexus Financial Solutions',
    title: 'Full Stack Software Engineer',
    period: 'Aug 2026 to Nov 2026 · contract',
    summary:
      'Payments and marketplace backend, admin products, regulatory reporting and leadership reporting across several TypeScript repositories, with Jest and Vitest suites and reviewed merges.',
  },
  {
    company: 'Laboratório Furlan',
    detail: 'Clinical diagnostics laboratory',
    title: 'Operations, then data and automation',
    period: '2012 to 2023 in operations · data work since Oct 2019 · part-time since 2025',
    summary:
      'Automated the data analysis and built a supply-chain system on ERP data, then the private BI and monthly reports shown above.',
  },
];

export const EDUCATION: readonly string[] = [
  'FIAP, Systems Analysis and Development (in progress)',
  'IBM Data Science certificates, Coursera (2023)',
];

export const PRINCIPLES: readonly { readonly title: string; readonly body: string }[] = [
  {
    title: 'Fail closed',
    body: 'Empty allowlists deny, unknown sources stay unavailable, and an ambiguous payout waits for reconciliation instead of guessing.',
  },
  {
    title: 'Agents implement, I own the result',
    body: 'I use Claude Code and Codex as implementation agents. I frame the problem, write the spec and acceptance criteria, own reproduction and verification, and read every diff.',
  },
  {
    title: 'A gate before every PR',
    body: 'Each change passes a local gate with automated review, tests, docs and lint before it is opened; team leads review and merge.',
  },
];
