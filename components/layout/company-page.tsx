import Link from "next/link";
import Script from "next/script";
import type {
  PageCard,
  PageContent,
  PageContentSection,
  PageSection,
  RelatedLink,
} from "../../types/content";
import { isPageImageSection } from "../../types/content";
import type { JsonLdObject } from "../../lib/seo";
import { cn } from "../../lib/utils";
import { Badge } from "../common/badge";
import { Card } from "../common/card";
import { OptimizedImage } from "../common/optimized-image";
import { Container } from "./container";
import { ImageSection } from "./image-section";
import { Section } from "./section";

type CompanyPageProps = {
  content: PageContent;
  structuredData?: JsonLdObject[];
};

type SectionLayout = "content" | "list" | "features" | "mixed";

const actionLinkClass =
  "inline-flex items-center gap-2 text-small font-medium text-[rgb(var(--color-primary))] transition-[gap,color] duration-200 ease-out group-hover:gap-2.5";

function getSectionLayout(section: PageContentSection): SectionLayout {
  if (section.cards && section.paragraphs?.length) {
    return "mixed";
  }

  if (section.cards) {
    return "features";
  }

  if (section.items) {
    return "list";
  }

  return "content";
}

function getCardActionLabel(card: PageCard): string {
  if (!card.href) {
    return "";
  }

  const title = card.title.toLowerCase();
  const href = card.href.toLowerCase();

  if (href.includes("/contact") || title.includes("contact")) {
    return "Contact us →";
  }

  if (title.includes("akiba") || href.includes("/ips/software/akiba")) {
    return "Learn More →";
  }

  if (title.includes("addam") || href.includes("/ips/media/addam")) {
    return "Learn More →";
  }

  if (href.includes("/divisions/")) {
    return "Explore →";
  }

  if (href.includes("/divisions/research") || title.includes("research")) {
    return "Learn More →";
  }

  if (href.includes("/ips/")) {
    return "Explore →";
  }

  if (href.includes("/about/")) {
    return "Learn More →";
  }

  return "Learn More →";
}

function getCtaActionLabel(cta: RelatedLink): string {
  const href = cta.href.toLowerCase();

  if (href.includes("/contact")) {
    return "Contact us";
  }

  if (href.includes("/divisions/research")) {
    return "Explore research";
  }

  if (href.includes("/careers")) {
    return "View Careers";
  }

  if (href.includes("/ips/software/akiba")) {
    return "Learn More";
  }

  return cta.label;
}

function getRelatedActionLabel(item: RelatedLink): string {
  const href = item.href.toLowerCase();

  if (href.includes("/contact")) {
    return "Contact us";
  }

  if (href.includes("/divisions/")) {
    return "Explore";
  }

  if (href.includes("/ips/")) {
    return "Explore";
  }

  if (href.includes("/projects/")) {
    return "Explore";
  }

  return "Learn More";
}

function SectionHeader({
  section,
  layout,
  headingId,
}: {
  section: PageContentSection;
  layout: SectionLayout;
  headingId: string;
}) {
  return (
    <div
      className={cn(
        "max-w-3xl",
        layout === "features" ? "space-y-4" : "space-y-5",
      )}
    >
      <h2
        id={headingId}
        className="text-h2 text-[rgb(var(--color-foreground))]"
      >
        {section.title}
      </h2>

      {section.description ? (
        <p
          className={cn(
            "max-w-2xl",
            layout === "content" || layout === "mixed"
              ? "text-lead"
              : "text-body text-[rgb(var(--color-secondary))]",
          )}
        >
          {section.description}
        </p>
      ) : null}
    </div>
  );
}

function SectionParagraphs({
  paragraphs,
  inlineLinks = [],
}: {
  paragraphs: string[];
  inlineLinks?: { text: string; href: string }[];
}) {
  return (
    <div className="max-w-3xl space-y-6">
      {paragraphs.map((paragraph) => {
        const inlineLink = inlineLinks.find((link) => paragraph.includes(link.text));

        if (!inlineLink) {
          return (
            <p
              key={paragraph}
              className="text-body leading-[1.75] text-[rgb(var(--color-secondary))]"
            >
              {paragraph}
            </p>
          );
        }

        const [before, after] = paragraph.split(inlineLink.text);

        return (
          <p
            key={paragraph}
            className="text-body leading-[1.75] text-[rgb(var(--color-secondary))]"
          >
            {before}
            <a
              href={inlineLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[rgb(var(--color-primary))] underline decoration-[rgb(var(--color-primary))]/35 underline-offset-4 transition-colors hover:decoration-[rgb(var(--color-primary))]"
            >
              {inlineLink.text}
            </a>
            {after}
          </p>
        );
      })}
    </div>
  );
}

function SectionItems({ items }: { items: string[] }) {
  return (
    <ul className="max-w-3xl divide-y divide-[rgb(var(--color-border))]/55">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-5 py-5 text-body leading-[1.75] text-[rgb(var(--color-secondary))] first:pt-0 last:pb-0"
        >
          <span
            className="mt-[0.7rem] h-px w-5 shrink-0 bg-[rgb(var(--color-primary))]/30"
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

function SectionCards({
  cards,
  layout,
}: {
  cards: PageCard[];
  layout: SectionLayout;
}) {
  return (
    <div
      className={cn(
        "grid gap-5",
        layout === "mixed" ? "md:grid-cols-2 md:gap-6" : "md:grid-cols-2 lg:gap-6",
        cards.length === 1 && "md:max-w-xl",
      )}
    >
      {cards.map((card) => (
        <Card
          key={card.title}
          className={cn(
            "group flex h-full flex-col",
            card.href &&
              "transition-[border-color,box-shadow] duration-200 ease-out hover:border-[rgb(var(--color-primary))]/20 hover:shadow-[0_6px_20px_rgba(15,23,42,0.05)]",
          )}
        >
          <div className="flex flex-1 flex-col gap-5">
            <div className="space-y-3">
              <h3 className="text-h3 text-[rgb(var(--color-foreground))]">{card.title}</h3>
              <p className="text-body leading-[1.75] text-[rgb(var(--color-secondary))]">
                {card.description}
              </p>
            </div>

            {card.href ? (
              <Link href={card.href} className={cn(actionLinkClass, "mt-auto pt-2")}>
                {getCardActionLabel(card)}
              </Link>
            ) : null}
          </div>
        </Card>
      ))}
    </div>
  );
}

function renderSection(section: PageSection) {
  if (isPageImageSection(section)) {
    return (
      <ImageSection
        key={section.id ?? section.src}
        id={section.id}
        src={section.src}
        alt={section.alt}
        caption={section.caption}
        variant={section.variant ?? "panoramic"}
        className={section.id === "hq-teams" ? "full-bleed-image" : undefined}
      />
    );
  }

  const layout = getSectionLayout(section);
  const headingId =
    section.id ?? section.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <Section
      key={section.id ?? section.title ?? "untitled-section"}
      id={section.id}
      aria-labelledby={headingId}
      className={cn("py-14 md:py-20", layout === "features" && "md:py-24")}
    >
      <div
        className={cn(
          layout === "mixed" ? "space-y-12" : "space-y-10",
          layout === "content" && section.paragraphs && "space-y-8",
        )}
      >
        {section.title ? (
          <SectionHeader section={section} layout={layout} headingId={headingId ?? "section-heading"} />
        ) : null}

        {section.paragraphs ? (
          <SectionParagraphs
            paragraphs={section.paragraphs}
            inlineLinks={section.inlineLinks}
          />
        ) : null}

        {section.items ? <SectionItems items={section.items} /> : null}

        {section.cards ? <SectionCards cards={section.cards} layout={layout} /> : null}
      </div>
    </Section>
  );
}

export function CompanyPage({ content, structuredData }: CompanyPageProps) {
  return (
    <>
      <Section
        className={cn(
          "relative overflow-hidden border-b border-[rgb(var(--color-border))]/80 py-0",
          content.heroImage ? "text-white" : "bg-[rgb(var(--color-surface))]",
        )}
      >
        {content.heroImage ? (
          <>
            <div className="absolute inset-0">
              <OptimizedImage
                src={content.heroImage}
                alt=""
                fill
                priority
                aria-hidden="true"
                className="object-cover object-center"
                sizes="100vw"
              />
            </div>

            <div className="absolute inset-0 bg-[rgba(15,23,42,0.68)]" />

            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[rgba(15,23,42,0.35)] to-transparent" />
          </>
        ) : null}

        <Container className="relative z-10 py-20 md:py-32">
          <div className="max-w-4xl space-y-8">
            {content.eyebrow ? (
              <Badge
                className={cn(
                  "w-fit",
                  content.heroImage &&
                    "border border-white/20 bg-white/10 text-white backdrop-blur-sm",
                )}
              >
                {content.eyebrow}
              </Badge>
            ) : null}

            <div className="space-y-6">
              <h1
                className={cn(
                  "max-w-4xl text-display",
                  content.heroImage ? "text-white" : "text-[rgb(var(--color-foreground))]",
                )}
              >
                {content.title}
              </h1>

              {content.intro ? (
                <p
                  className={cn(
                    "max-w-2xl text-body",
                    content.heroImage ? "text-white/90" : "text-[rgb(var(--color-secondary))]",
                  )}
                >
                  {content.intro}
                </p>
              ) : null}
            </div>
          </div>
        </Container>
      </Section>

      <Section className="py-0">
        <Container className="py-4 md:py-6">
          <div className="divide-y divide-[rgb(var(--color-border))]/60">
            {content.sections.map((section) => renderSection(section))}
          </div>
        </Container>
      </Section>

      {content.cta ? (
        <Section className="border-t border-[rgb(var(--color-border))]/80 bg-[rgb(var(--color-surface))] py-0">
          <Container className="py-16 md:py-20">
            <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16">
              <div className="max-w-2xl space-y-4">
                <h2 className="text-h2 text-[rgb(var(--color-foreground))]">
                  {content.cta.label}
                </h2>

                {content.cta.description ? (
                  <p className="text-lead">{content.cta.description}</p>
                ) : null}
              </div>

              <Link
                href={content.cta.href}
                className="inline-flex shrink-0 items-center gap-2 border border-[rgb(var(--color-border))] bg-[rgb(var(--color-background))] px-5 py-3 text-small font-medium text-[rgb(var(--color-primary))] transition-[border-color,background-color,gap] duration-200 ease-out hover:border-[rgb(var(--color-primary))]/25 hover:bg-[rgb(var(--color-primary-soft))]/50 hover:gap-2.5"
              >
                {getCtaActionLabel(content.cta)} →
              </Link>
            </div>
          </Container>
        </Section>
      ) : null}

      {content.related ? (
        <Section className="border-t border-[rgb(var(--color-border))]/80 py-0">
          <Container className="py-14 md:py-20">
            <div className="space-y-10">
              <div className="max-w-3xl space-y-3">
                <p className="text-caption font-semibold text-[rgb(var(--color-muted))]">
                  Explore
                </p>
                <h2 className="text-h2 text-[rgb(var(--color-foreground))]">Related Pages</h2>
              </div>

              <div className="grid gap-px overflow-hidden rounded-sm border border-[rgb(var(--color-border))]/80 bg-[rgb(var(--color-border))]/50 md:grid-cols-2 lg:grid-cols-3">
                {content.related.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex h-full flex-col bg-[rgb(var(--color-surface))] p-6 transition-[background-color] duration-200 ease-out hover:bg-[rgb(var(--color-primary-soft))]/35 md:p-7"
                  >
                    <h3 className="text-h3 text-[rgb(var(--color-foreground))] transition-colors duration-200 group-hover:text-[rgb(var(--color-primary))]">
                      {item.label}
                    </h3>

                    {item.description ? (
                      <p className="mt-3 flex-1 text-small leading-relaxed text-[rgb(var(--color-muted))]">
                        {item.description}
                      </p>
                    ) : null}

                    <span className={cn(actionLinkClass, "mt-5")}>
                      {getRelatedActionLabel(item)} →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      {structuredData?.map((schema, index) => (
        <Script
          key={`${schema["@type"]}-${index}`}
          id={`page-schema-${index}`}
          type="application/ld+json"
          strategy="afterInteractive"
        >
          {JSON.stringify(schema)}
        </Script>
      ))}
    </>
  );
}
