import { Fragment, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  SectionHeader,
  SectionKey,
  TimelineItem,
  TopologyData,
  TopologyNode,
} from '../../../../packages/shared/types/portfolio';
import Icon from '../components/icon';
import ViewOtherCertsButton from '../components/Viewothercertsbutton';
import CertModal from '../pages/modal/CertModal';
import type { Cert } from '../pages/modal/CertModal';
import CertificatesPage from '../pages/Certificatespage';
import { usePortfolio } from '../hooks/usePortfolio';
import { useHashRoute } from '../hooks/Usehashroute';

// How many certificates stay on the main page; the rest go to "View other certificates"
const CERT_PREVIEW_COUNT = 4;

// Open in a new tab unless it's an in-page anchor, email or phone link
const opensInNewTab = (url: string): boolean =>
  !url.startsWith('#') && !url.startsWith('mailto:') && !url.startsWith('tel:');

/* ---------- Components ---------- */

const Tags = ({ tags = [] }: { tags?: string[] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {tags.map((tag) => (
      <li key={tag} className="rounded-sm bg-ink/10 px-2 py-0.5 text-xs font-medium">{tag}</li>
    ))}
  </ul>
);

// Network diagram drawn from "topology" in the JSON (x/y are 0-100 coordinates)
function Topology({ topology }: { topology?: TopologyData }) {
  if (!topology) return null;
  const nodeById: Record<string, TopologyNode> = Object.fromEntries(
    topology.nodes.map((node) => [node.id, node]),
  );
  const links = topology.links.filter((link) => nodeById[link.from] && nodeById[link.to]);

  return (
    <svg viewBox="0 0 100 75" role="img" aria-label="Network topology diagram" className="w-full">
      {/* Static base lines */}
      {links.map((link, index) => (
        <line
          key={`base-${index}`}
          x1={nodeById[link.from].x}
          y1={nodeById[link.from].y}
          x2={nodeById[link.to].x}
          y2={nodeById[link.to].y}
          className={link.hot ? 'stroke-accent/30' : 'stroke-muted/30'}
          strokeWidth={link.hot ? 0.9 : 0.5}
        />
      ))}

      {/* Animated flow on top of the base lines */}
      {links.map((link, index) => (
        <line
          key={`flow-${index}`}
          x1={nodeById[link.from].x}
          y1={nodeById[link.from].y}
          x2={nodeById[link.to].x}
          y2={nodeById[link.to].y}
          className={`${link.hot ? 'stroke-accent topology-flow-fast' : 'stroke-muted topology-flow'}`}
          strokeWidth={link.hot ? 0.9 : 0.5}
          strokeLinecap="round"
          strokeDasharray="1.5 4.5"
          style={{ animationDelay: `${(index % 4) * -0.4}s` }}
        />
      ))}

      {topology.nodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r="3" className="fill-paper stroke-ink" strokeWidth="0.7" />
          <text x={node.x + 5} y={node.y + 1.1} className="fill-ink stroke-paper"
            style={{ fontSize: 3, paintOrder: 'stroke', strokeWidth: 1.2 }}>{node.label}</text>
        </g>
      ))}
    </svg>
  );
}

// Used by both "education" and "experience": role, company, period, points[]
const Timeline = ({ items }: { items: TimelineItem[] }) => (
  <div className="space-y-8 border-l border-rule pl-6">
    {items.map((item) => (
      <div key={item.role + item.company} className="relative">
        <span className="absolute -left-7.25 top-2 h-2.5 w-2.5 rounded-full bg-accent" />
        <h3 className="font-display text-lg font-bold">{item.role}, <span className="text-accent">{item.company}</span></h3>
        <p className="text-sm text-muted">{item.period}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
          {(item.points ?? []).map((point) => <li key={point}>{point}</li>)}
        </ul>
      </div>
    ))}
  </div>
);

interface SectionProps {
  id: string;
  header: SectionHeader;
  children: ReactNode;
}

const Section = ({ id, header, children }: SectionProps) => (
  <section id={id} className="mx-auto grid max-w-5xl gap-6 border-t border-rule px-6 py-14 md:grid-cols-[13rem_1fr] md:gap-10">
    <h2 className="flex items-start gap-2 font-display text-xl font-bold md:sticky md:top-20 md:self-start">
      <span className="mt-0.5 text-accent"><Icon name={header.icon} /></span>
      {header.title}
    </h2>
    <div>{children}</div>
  </section>
);

export function Portfolio() {
  const { data: portfolio, isError } = usePortfolio();
  const [activeCert, setActiveCert] = useState<Cert | null>(null);
  const closeCert = useCallback(() => setActiveCert(null), []);
  const route = useHashRoute();
  const isReady = Boolean(portfolio);

  useEffect(() => {
    if (!portfolio) return;
    document.title = portfolio.site.title;
    document.documentElement.style.setProperty('--accent', portfolio.site.accent);
  }, [portfolio]);

  // New tab: start at the top. Back on the main page: jump to the section in the URL hash
  useEffect(() => {
    if (!isReady) return;
    if (route) {
      window.scrollTo(0, 0);
      return;
    }
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [route, isReady]);

  if (isError) return <p className="p-10 text-red-700">Could not load data/portfolio.json. Check that the file is valid JSON.</p>;
  if (!portfolio) return <p className="p-10 text-muted">Loading…</p>;

  const { site, profile } = portfolio;

  // Separate page (opened in a new tab by the "View other certificates" button)
  if (route === 'certificates') {
    return <CertificatesPage certifications={portfolio.certifications} />;
  }

  // Sections appear in the same order as their keys in portfolio.json
  const sections: Record<SectionKey, () => ReactNode> = {
    skills: () => (
      <Section id="skills" header={portfolio.skills}>
        <dl className="divide-y divide-rule">
          {portfolio.skills.items.map((skill) => (
            <div key={skill.title} className="grid gap-2 py-4 first:pt-0 sm:grid-cols-[11rem_1fr]">
              <dt className="flex items-center gap-2 font-semibold">
                <span className="text-accent"><Icon name={skill.icon} className="h-4 w-4" /></span>{skill.title}
              </dt>
              <dd><Tags tags={skill.tags} /></dd>
            </div>
          ))}
        </dl>
      </Section>
    ),
    projects: () => (
      <Section id="projects" header={portfolio.projects}>
        <div className="space-y-9">
          {portfolio.projects.items.map((project) => (
            <article key={project.title} className="border-l-2 border-accent pl-5">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold">
                <span className="text-accent"><Icon name={project.icon} /></span>{project.title}
              </h3>
              <p className="mt-2 max-w-prose leading-relaxed text-muted">{project.description}</p>
              <div className="mt-3"><Tags tags={project.tags} /></div>
              {project.link && (
                <a href={project.link} target="_blank" rel="noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-accent underline underline-offset-4">
                  {project.linkLabel || 'View project'}
                </a>
              )}
            </article>
          ))}
        </div>
      </Section>
    ),
    education: () => (
      <Section id="education" header={portfolio.education}>
        <Timeline items={portfolio.education.items} />
      </Section>
    ),
    certifications: () => {
      const { items } = portfolio.certifications;
      return (
        <Section id="certifications" header={portfolio.certifications}>
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {items.slice(0, CERT_PREVIEW_COUNT).map((cert) => {
              const certContent = (
                <>
                  <span className="mt-0.5 text-accent"><Icon name={cert.icon} /></span>
                  <div>
                    <p className="font-semibold">{cert.name}</p>
                    <p className="text-sm text-muted">{cert.issuer}, {cert.year}</p>
                  </div>
                </>
              );
              return (
                <li key={cert.name}>
                  {cert.image ? (
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      aria-label={`View ${cert.name} certificate`}
                      className="flex w-full items-start gap-3 text-left hover:text-accent"
                    >
                      {certContent}
                    </button>
                  ) : (
                    <div className="flex items-start gap-3">{certContent}</div>
                  )}
                </li>
              );
            })}
          </ul>

          {items.length > CERT_PREVIEW_COUNT && (
            <div className="mt-8">
              <ViewOtherCertsButton count={items.length - CERT_PREVIEW_COUNT} />
            </div>
          )}
        </Section>
      );
    },
    experience: () => (
      <Section id="experience" header={portfolio.experience}>
        <Timeline items={portfolio.experience.items} />
      </Section>
    ),

    contact: () => {
      const contactOpensInNewTab = opensInNewTab(portfolio.contact.url);
      return (
        <Section id="contact" header={portfolio.contact}>
          <p className="max-w-prose text-lg leading-relaxed">{portfolio.contact.text}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={portfolio.contact.url}
              target={contactOpensInNewTab ? '_blank' : undefined}
              rel={contactOpensInNewTab ? 'noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 font-medium text-white hover:opacity-90"
            >
              <Icon name={portfolio.contact.buttonIcon} className="h-4 w-4" />{portfolio.contact.button}
            </a>
            {(portfolio.contact.extraLinks ?? []).map((extraLink) => (
              <a
                key={extraLink.label}
                href={extraLink.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-ink px-5 py-2.5 font-medium hover:bg-ink hover:text-paper"
              >
                <Icon name={extraLink.icon} className="h-4 w-4" />{extraLink.label}
              </a>
            ))}
          </div>
        </Section>
      );
    },
  };

  const navKeys = Object.keys(portfolio).filter((key): key is SectionKey => key in sections);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <nav className="sticky top-0 z-10 border-b border-rule bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <a href="#top" className="flex items-center gap-2 font-display text-lg font-bold">
            <span className="text-accent"><Icon name={site.logo} /></span>{site.brand}
          </a>
          <div className="hidden gap-6 text-sm font-medium md:flex">
            {navKeys.map((key) => (
              <a key={key} href={`#${key}`} className="hover:text-accent">{portfolio[key].title}</a>
            ))}
          </div>
        </div>
      </nav>

      <header id="top" className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div>
          {profile.status && (
            <p className="mb-5 flex w-fit items-center gap-2 rounded-full border border-rule bg-white/60 px-3 py-1 text-sm font-medium">
              <span className="h-2 w-2 rounded-full bg-accent" />{profile.status}
            </p>
          )}
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{profile.name}</h1>
          <p className="mt-3 text-xl font-medium text-accent">{profile.role}</p>
          <p className="mt-5 max-w-md leading-relaxed text-muted">{profile.summary}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {profile.links.map((link) => {
              const linkOpensInNewTab = opensInNewTab(link.url);
              return (
                <a key={link.label} href={link.url}
                  target={linkOpensInNewTab ? '_blank' : undefined}
                  rel={linkOpensInNewTab ? 'noreferrer' : undefined}
                  className="inline-flex items-center gap-2 rounded-md border border-ink px-4 py-2 text-sm font-medium hover:bg-ink hover:text-paper">
                  <Icon name={link.icon} className="h-4 w-4" />{link.label}
                </a>
              );
            })}
          </div>
        </div>
        <Topology topology={portfolio.topology} />
      </header>

      {portfolio.stats && (
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-y-6 px-6 pb-14 sm:grid-cols-4">
          {portfolio.stats.map((stat) => (
            <div key={stat.label} className="border-l border-rule pl-4">
              <span className="text-accent"><Icon name={stat.icon} className="h-4 w-4" /></span>
              <p className="font-display text-3xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {navKeys.map((key) => <Fragment key={key}>{sections[key]()}</Fragment>)}

      <footer className="border-t border-rule py-8 text-center text-sm text-muted">{site.footer}</footer>

      {activeCert && <CertModal cert={activeCert} onClose={closeCert} />}
    </div>
  );
}