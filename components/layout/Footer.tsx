import { BackToTop } from '@/components/layout/BackToTop';
import { LocalTime } from '@/components/ui/LocalTime';
import { ArrowUpRightIcon } from '@/components/ui/icons';
import type { Social } from '@/types/content';

type FooterProps = {
  name: string;
  monogram: string;
  note: string;
  builtWith: string;
  email: string;
  location: string;
  timeZone: string;
  socials: Social[];
};

export function Footer({
  name,
  monogram,
  note,
  builtWith,
  email,
  location,
  timeZone,
  socials,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-line bg-surface">
      <div className="container-page py-16 md:py-24">
        <div className="grid gap-14 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="display text-4xl leading-[0.95] tracking-[-0.02em] text-fg sm:text-5xl">
              Signal received.
              <br />
              <span className="italic text-accent">Talk soon.</span>
            </p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">{note}</p>
          </div>

          <div>
            <p className="label">Elsewhere</p>
            <ul className="mt-5 space-y-3">
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 text-sm text-fg transition-colors hover:text-accent"
                  >
                    <span className="link-underline">{social.label}</span>
                    <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="label">Direct</p>
            <a
              href={`mailto:${email}`}
              className="mt-5 inline-block text-sm text-fg transition-colors hover:text-accent"
            >
              <span className="link-underline">{email}</span>
            </a>
            <p className="mt-5 flex items-center gap-2 text-sm text-muted">
              Local time
              <LocalTime timeZone={timeZone} />
            </p>
            <BackToTop className="mt-8" />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p className="flex items-center gap-3">
            <span className="grid h-6 w-6 place-items-center rounded-[3px] bg-accent font-mono text-[0.55rem] font-semibold text-accent-ink">
              {monogram}
            </span>
            <span>
              © {year} {name}. {builtWith}.
            </span>
          </p>
          <p className="font-mono text-2xs uppercase tracking-[0.16em]">{location}</p>
        </div>
      </div>
    </footer>
  );
}
