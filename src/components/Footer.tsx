import { PROFILE } from '../data/profile';

export function Footer() {
  return (
    <footer className="border-t border-fg/[0.07] py-10">
      <div className="container-page flex flex-col gap-4 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {PROFILE.name}
        </p>
        <p className="text-xs">
          Built with React, Three.js and the Rosé Pine palette. Screens show synthetic or test data, with sensitive fields masked.
        </p>
        <a href="#top" className="link-underline self-start text-fg sm:self-auto">
          Back to top
        </a>
      </div>
    </footer>
  );
}
