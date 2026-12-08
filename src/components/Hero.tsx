import { HERO_STATS, PROFILE } from '../data/profile';
import { HeroCanvas } from './HeroCanvas';
import { Portrait } from './Portrait';
import { Icon } from './ui/Icon';

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-28 pb-12 sm:pt-36 lg:pt-36 lg:pb-16">
      <HeroCanvas />

      <div className="container-page relative grid grid-cols-1 gap-x-10 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
        <div className="lg:col-span-7 lg:row-start-1 lg:self-end">
          <p className="inline-flex items-center gap-3 rounded-full border border-fg/[0.09] bg-overlay/60 py-1.5 pr-5 pl-1.5 text-[0.8125rem] backdrop-blur lg:gap-2.5 lg:pr-3.5 lg:pl-2.5">
            {/* On phones the portrait sits below the fold, so a small avatar puts a face in the first screen. */}
            <span className="relative shrink-0 lg:hidden">
              <img
                src={PROFILE.avatar.src}
                width={PROFILE.avatar.width}
                height={PROFILE.avatar.height}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-11 rounded-full object-cover ring-1 ring-fg/15"
              />
              <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-foam ring-2 ring-surface" />
            </span>
            <span className="relative hidden size-2 lg:flex">
              <span className="absolute inset-0 rounded-full bg-foam animate-pulse-dot" />
              <span className="relative size-2 rounded-full bg-foam" />
            </span>
            <span className="leading-snug text-subtle">
              {PROFILE.role} <span className="block text-fg lg:inline">at {PROFILE.company}</span>
            </span>
          </p>

          <h1
            id="hero-title"
            className="display mt-7 text-[clamp(2.85rem,7.4vw,6rem)] leading-[0.94] font-[360] text-fg"
          >
            Software that moves money, <em className="font-[340] text-gradient pr-[0.06em]">carefully.</em>
          </h1>

          <p className="mt-7 max-w-[36rem] text-[1.0625rem] leading-relaxed text-subtle sm:text-lg">
            I’m <span className="text-fg">João Gabriel Furlan</span>, a full stack engineer in Brazil. I build payment
            backends, operator tools and data systems that fail closed: payouts that cannot run twice, regulatory reports
            that refuse to guess, and dashboards that say where every number comes from.
          </p>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center lg:gap-2 xl:gap-3">
            <a
              href="#work"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-rose px-4 py-3 text-[0.9375rem] font-medium whitespace-nowrap text-night shadow-[0_10px_40px_-12px_rgb(235_188_186/0.55)] transition-[transform,background-color] duration-300 hover:bg-[#f1cdcb] active:scale-[0.98] sm:px-5 lg:px-3.5 xl:px-5"
            >
              See the work
              <Icon name="arrow-down" size={16} strokeWidth={2} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <a
              href={PROFILE.resume}
              target="_blank"
              rel="noreferrer"
              type="application/pdf"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-fg/12 bg-overlay/50 px-4 py-3 text-[0.9375rem] whitespace-nowrap text-fg backdrop-blur transition-colors duration-300 hover:border-fg/25 hover:bg-overlay sm:px-5 lg:px-3.5 xl:px-5"
            >
              <Icon name="file" size={17} />
              Resume (PDF)
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-fg/12 bg-overlay/50 px-5 py-3 text-[0.9375rem] text-fg backdrop-blur transition-colors duration-300 hover:border-fg/25 hover:bg-overlay lg:px-3.5 xl:px-5"
            >
              <Icon name="linkedin" size={17} />
              LinkedIn
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-fg/12 bg-overlay/50 px-5 py-3 text-[0.9375rem] text-fg backdrop-blur transition-colors duration-300 hover:border-fg/25 hover:bg-overlay sm:border-transparent sm:bg-transparent sm:px-4 sm:text-subtle sm:backdrop-blur-none sm:hover:bg-transparent sm:hover:text-fg lg:px-2 xl:px-4"
            >
              <Icon name="github" size={17} />
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-14 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center lg:pl-6">
          <Portrait />
        </div>

        <dl className="mt-14 grid max-w-[40rem] grid-cols-2 gap-x-6 gap-y-7 border-t border-fg/[0.08] pt-8 sm:grid-cols-4 lg:col-span-7 lg:row-start-2 lg:self-start">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} title={stat.detail} className="flex flex-col-reverse">
                <dt className="mt-2 text-[0.8125rem] leading-snug text-subtle">{stat.label}</dt>
                <dd className="display text-[2.4rem] leading-none font-[380] text-fg tabular-nums">{stat.value}</dd>
              </div>
            ))}
        </dl>
      </div>
    </section>
  );
}
