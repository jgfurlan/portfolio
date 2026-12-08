import { CASE_STUDIES } from '../data/profile';
import { CaseStudySection } from './CaseStudySection';
import { SectionHeading } from './ui/SectionHeading';
import { WorkIndex } from './WorkIndex';

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="relative py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading
          id="work-title"
          eyebrow="Selected work"
          lede="Five systems from Hubib SuperApp and one from Laboratório Furlan, each with the screens I built or a working model of what happens behind them."
        >
          Work that has to be <em className="text-gradient pr-[0.06em]">right,</em> not just shipped.
        </SectionHeading>
        <WorkIndex />
        <div className="mt-12 sm:mt-16">
          {CASE_STUDIES.map((study) => (
            <CaseStudySection key={study.id} study={study} />
          ))}
        </div>
      </div>
    </section>
  );
}
