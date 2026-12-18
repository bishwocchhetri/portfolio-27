import { content } from '@/data/content';
import { siteUrl } from '@/lib/seo';

const SITE_URL = siteUrl();

type JsonLdProps = {
  nonce?: string;
};

/**
 * Structured data: Person + WebSite + the projects as CreativeWork items.
 * Serialised with `<` escaped so a string in data/content.ts can never close
 * the script tag. Rendered with the CSP nonce so strict CSP allows it.
 */
export function JsonLd({ nonce }: JsonLdProps) {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: content.name,
        url: SITE_URL,
        email: `mailto:${content.email}`,
        jobTitle: content.role,
        description: content.seo.description,
        address: {
          '@type': 'PostalAddress',
          addressCountry: content.countryCode,
        },
        sameAs: content.socials.map((social) => social.href),
        knowsAbout: content.marquee,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${content.name} — Portfolio`,
        description: content.seo.description,
        inLanguage: 'en',
        author: { '@id': `${SITE_URL}/#person` },
      },
      ...content.projects.map((project) => ({
        '@type': 'CreativeWork',
        name: project.title,
        headline: project.tagline,
        description: project.summary,
        dateCreated: project.year,
        url: `${SITE_URL}/work/${project.slug}`,
        creator: { '@id': `${SITE_URL}/#person` },
        keywords: project.stack.join(', '),
      })),
    ],
  };

  const json = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      // Static, build-time content only — never user input. `<` is escaped above.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
