import type { Metadata, MetadataRoute } from "next";
import type { BlogPostContent } from "../types/content";

import { contactInfo } from "./contact-info";
import { siteConfig } from "./site";

type AbsolutePath = "/" | `/${string}`;

type BreadcrumbItem = {
  name: string;
  pathname: AbsolutePath;
};

export type JsonLdObject = {
  "@context": "https://schema.org";
  "@type": string | string[];
  [key: string]: unknown;
};

type PageSchemaKind =
  | "aboutPage"
  | "contactPage"
  | "creativeWork"
  | "softwareApplication"
  | "collectionPage"
  | "webPage";

type PageDefinition = {
  pathname: AbsolutePath;
  title: string;
  description: string;
  keywords: readonly string[];
  image: string;
  imageAlt: string;
  category?: string;
  schemaKind?: PageSchemaKind;
  breadcrumbs: readonly BreadcrumbItem[];
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]["changeFrequency"]
  >;
  priority: number;
};

const metadataBase = new URL(siteConfig.url);

function resolveUrl(pathname: string): string {
  return new URL(pathname, metadataBase).toString();
}

function buildRobots(): NonNullable<Metadata["robots"]> {
  return {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

function buildImage(pathname: string, alt: string) {
  const url = resolveUrl(pathname);

  return {
    url,
    width: 1200,
    height: 630,
    alt,
  };
}

function buildBreadcrumbList(definition: PageDefinition): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: definition.breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: resolveUrl(item.pathname),
    })),
  };
}

function buildWebPageSchema(definition: PageDefinition): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: definition.title,
    description: definition.description,
    url: resolveUrl(definition.pathname),
    inLanguage: siteConfig.language,
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    about: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
  };
}

function buildSpecialSchema(
  definition: PageDefinition,
): JsonLdObject | null {
  const url = resolveUrl(definition.pathname);

  switch (definition.schemaKind) {
    case "aboutPage":
      return {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: `${definition.title} | ${siteConfig.name}`,
        description: definition.description,
        url,
      };

    case "contactPage":
      return {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: `${definition.title} | ${siteConfig.name}`,
        description: definition.description,
        url,
        mainEntity: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: contactInfo.email,
            telephone: contactInfo.phone,
          },
        },
      };

    case "softwareApplication":
      return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: definition.title,
        description: definition.description,
        url,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Web",
        author: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
        },
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
        },
      };

    case "creativeWork":
      return {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: definition.title,
        description: definition.description,
        url,
        genre: "Drama",
        creator: {
          "@type": "Organization",
          name: "Globe Media",
          parentOrganization: {
            "@type": "Organization",
            name: siteConfig.name,
            url: siteConfig.url,
          },
        },
      };

    case "collectionPage":
      return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: definition.title,
        description: definition.description,
        url,
      };

    default:
      return null;
  }
}

function buildPageSchemas(definition: PageDefinition): JsonLdObject[] {
  const schemas: JsonLdObject[] = [
    buildWebPageSchema(definition),
    buildBreadcrumbList(definition),
  ];

  const specialSchema = buildSpecialSchema(definition);

  if (specialSchema) {
    schemas.push(specialSchema);
  }

  return schemas;
}

function buildPageMetadata(definition: PageDefinition): Metadata {
  const image = buildImage(definition.image, definition.imageAlt);
  const title = definition.title;

  return {
    metadataBase,
    title,
    description: definition.description,
    keywords: [...definition.keywords],
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    category: definition.category ?? "technology",
    creator: siteConfig.name,
    publisher: siteConfig.name,
    robots: buildRobots(),
    icons: {
      icon: [{ url: "/icon", type: "image/png" }],
      apple: [{ url: "/apple-icon", type: "image/png" }],
    },
    manifest: siteConfig.manifestPath,
    alternates: {
      canonical: resolveUrl(definition.pathname),
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description: definition.description,
      url: resolveUrl(definition.pathname),
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description: definition.description,
      images: [image.url],
    },
  };
}

const pageDefinitions = {
  home: {
    pathname: "/",
    title: siteConfig.name,
    description: siteConfig.description,
    keywords: siteConfig.keywords,
    image: "/images/hero/homepage-banner.png",
    imageAlt: "Globe Technologies homepage hero image",
    breadcrumbs: [{ name: siteConfig.name, pathname: "/" }],
    changeFrequency: "weekly",
    priority: 1,
  },

  company: {
    pathname: "/company",
    title: "Company Overview",
    description:
      "Learn how Globe Technologies is structured and how its divisions, products and governance work together.",
    keywords: [
      "company overview",
      "Globe Technologies",
      "governance",
      "divisions",
    ],
    image: "/images/company/reception.png",
    imageAlt: "Globe Technologies headquarters reception area",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
    ],
    changeFrequency: "monthly",
    priority: 0.9,
  },

  companyAbout: {
    pathname: "/about",
    title: "About Us",
    description:
      "Learn about Globe Technologies, its purpose, values and the thinking behind its work.",
    keywords: [
      "about Globe Technologies",
      "purpose",
      "values",
      "technology company",
    ],
    image: "/images/company/team-collaboration.png",
    imageAlt: "Globe Technologies team collaborating",
    schemaKind: "aboutPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "About Us", pathname: "/about" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  companyBrand: {
    pathname: "/company/brand",
    title: "Brand",
    description:
      "Explore the Globe Technologies brand and the standards it represents across the company.",
    keywords: ["brand", "Globe Technologies", "identity", "standards"],
    image: "/images/company/company-overview.png",
    imageAlt: "Globe Technologies brand and company overview",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Brand", pathname: "/company/brand" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyProfile: {
    pathname: "/about/company-profile",
    title: "Company Profile",
    description:
      "A concise profile of Globe Technologies, including its focus, structure and guiding principles.",
    keywords: [
      "company profile",
      "Globe Technologies",
      "profile",
      "structure",
    ],
    image: "/images/company/profile.png",
    imageAlt: "Globe Technologies company profile",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Company Profile", pathname: "/about/company-profile" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  companyConstitution: {
    pathname: "/company/constitution",
    title: "Constitution",
    description:
      "Learn how the Globe Technologies Constitution protects purpose, governance and continuity.",
    keywords: [
      "constitution",
      "governance",
      "Globe Technologies",
      "continuity",
    ],
    image: "/images/company/founding-journey.png",
    imageAlt: "The founding journey behind Globe Technologies",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Constitution", pathname: "/company/constitution" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyGovernance: {
    pathname: "/company/governance",
    title: "Governance",
    description:
      "Review the governance framework that keeps Globe Technologies accountable, resilient and purpose-led.",
    keywords: [
      "governance",
      "accountability",
      "Globe Technologies",
      "leadership",
    ],
    image: "/images/company/leadership-discussion.png",
    imageAlt: "Globe Technologies leadership in discussion",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Governance", pathname: "/company/governance" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyLeadership: {
    pathname: "/company/leadership",
    title: "Leadership",
    description:
      "Meet the leadership approach that guides Globe Technologies with stewardship and accountability.",
    keywords: [
      "leadership",
      "Globe Technologies",
      "stewardship",
      "accountability",
    ],
    image: "/images/company/leadership-discussion.png",
    imageAlt: "Globe Technologies leadership in discussion",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Leadership", pathname: "/company/leadership" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyMissionAndVision: {
    pathname: "/company/mission-vision",
    title: "Mission & Vision",
    description:
      "Understand how Globe Technologies turns its purpose into practical action and long-term goals.",
    keywords: ["mission", "Globe Technologies", "purpose", "action", "vision", "goals"],
    image: "/images/company/profile.png",
    imageAlt: "Globe Technologies company profile",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/about/company" },
      { name: "Mission & Vision", pathname: "/about/mission-vision" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyOurStory: {
    pathname: "/company/our-story",
    title: "Our Story",
    description:
      "Explore how Globe Technologies began and how its purpose continues to shape the company.",
    keywords: ["our story", "Globe Technologies", "founding", "purpose"],
    image: "/images/company/founding-journey.png",
    imageAlt: "The founding journey behind Globe Technologies",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Our Story", pathname: "/company/our-story" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyPurpose: {
    pathname: "/company/purpose",
    title: "Purpose",
    description:
      "Discover why Globe Technologies exists and how purpose guides every decision it makes.",
    keywords: ["purpose", "Globe Technologies", "mission", "vision"],
    image: "/images/company/company-overview.png",
    imageAlt: "Globe Technologies company overview",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Purpose", pathname: "/company/purpose" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  companyVision: {
    pathname: "/company/vision",
    title: "Vision",
    description:
      "See the future Globe Technologies is working to help create through research and innovation.",
    keywords: ["vision", "Globe Technologies", "future", "innovation"],
    image: "/images/company/company-overview.png",
    imageAlt: "Globe Technologies company overview",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Company Overview", pathname: "/company" },
      { name: "Vision", pathname: "/company/vision" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  careers: {
    pathname: "/careers",
    title: "Careers",
    description:
      "Explore careers at Globe Technologies and learn about culture, growth and recruitment.",
    keywords: ["careers", "Globe Technologies", "jobs", "culture"],
    image: "/images/careers/workplace-culture.png",
    imageAlt: "Globe Technologies workplace culture and collaboration",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Careers", pathname: "/careers" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  contact: {
    pathname: "/contact",
    title: "Contact",
    description:
      "Contact Globe Technologies for enquiries, partnerships, careers and collaboration opportunities.",
    keywords: [
      "contact",
      "Globe Technologies",
      "enquiries",
      "partnerships",
    ],
    image: "/images/contact/remote-collaboration.png",
    imageAlt: "Remote collaboration at Globe Technologies",
    schemaKind: "contactPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Contact", pathname: "/contact" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  divisions: {
    pathname: "/divisions",
    title: "Divisions",
    description:
      "See how Globe Technologies is organized across its software and media divisions.",
    keywords: [
      "divisions",
      "Globe Software",
      "Globe Media",
      "Globe Technologies",
    ],
    image: "/images/divisions/divisions-collaboration.png",
    imageAlt: "Globe Technologies divisions collaborating",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  divisionsSoftware: {
    pathname: "/divisions/software",
    title: "Globe Software",
    description:
      "Learn how Globe Software develops digital products and platforms through research and engineering.",
    keywords: [
      "Globe Software",
      "software",
      "engineering",
      "digital products",
    ],
    image: "/images/divisions/engineering-workspace.png",
    imageAlt: "Globe Software engineering workspace",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
      { name: "Globe Software", pathname: "/divisions/software" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  divisionsMedia: {
    pathname: "/divisions/media",
    title: "Globe Media",
    description:
      "Learn how Globe Media creates educational and creative work through research and storytelling.",
    keywords: ["Globe Media", "media", "storytelling", "publishing"],
    image: "/images/divisions/creative-studio.png",
    imageAlt: "Globe Media creative production studio",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
      { name: "Globe Media", pathname: "/divisions/media" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  divisionsResearch: {
    pathname: "/divisions/research",
    title: "Globe Research",
    description:
      "Learn how Globe Research investigates ideas, problems and opportunities to guide innovation.",
    keywords: [
      "Globe Research",
      "research",
      "innovation",
      "ideas",
      "opportunities",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Research",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
      { name: "Globe Research", pathname: "/divisions/research" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  divisionsMerchandise: {
    pathname: "/divisions/merchandise",
    title: "Globe Merchandise",
    description:
      "Learn how Globe Merchandise develops and commercializes Globe and IP-branded physical products.",
    keywords: [
      "Globe Merchandise",
      "merchandise",
      "intellectual property",
      "physical products",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Merchandise",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
      { name: "Globe Merchandise", pathname: "/divisions/merchandise" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  divisionsClientServices: {
    pathname: "/divisions/client-services",
    title: "Globe Client Services",
    description:
      "Learn how Globe Client Services connects external clients with the capabilities and expertise of Globe.",
    keywords: [
      "Globe Client Services",
      "client services",
      "consulting",
      "Globe Technologies",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Client Services",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Divisions", pathname: "/divisions" },
      {
        name: "Globe Client Services",
        pathname: "/divisions/client-services",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  blog: {
    pathname: "/blog",
    title: "Blog",
    description:
      "Explore Globe Technologies news, updates, releases and events.",
    keywords: ["blog", "news", "Globe Technologies", "updates", "events"],
    image: "/logos/logo.png",
    imageAlt: "Globe Technologies logo",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Blog", pathname: "/blog" },
    ],
    changeFrequency: "weekly",
    priority: 0.5,
  },

  newsCompany: {
    pathname: "/blog/company-news",
    title: "Company News",
    description:
      "Read company news and internal updates from Globe Technologies.",
    keywords: ["company blog", "company news", "Globe Technologies", "updates"],
    image: "/logos/logo.png",
    imageAlt: "Globe Technologies logo",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Blog", pathname: "/blog" },
      { name: "Company News", pathname: "/blog/company-news" },
    ],
    changeFrequency: "monthly",
    priority: 0.4,
  },

  newsEvents: {
    pathname: "/blog/events",
    title: "Events",
    description:
      "See events, appearances and company gatherings from Globe Technologies.",
    keywords: ["events", "Globe Technologies", "appearances"],
    image: "/logos/logo.png",
    imageAlt: "Globe Technologies logo",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Blog", pathname: "/blog" },
      { name: "Events", pathname: "/blog/events" },
    ],
    changeFrequency: "monthly",
    priority: 0.4,
  },

  newsPressReleases: {
    pathname: "/blog/press-releases",
    title: "Press Releases",
    description: "Read official press releases from Globe Technologies.",
    keywords: [
      "press releases",
      "Globe Technologies",
      "official statements",
    ],
    image: "/logos/logo.png",
    imageAlt: "Globe Technologies logo",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Blog", pathname: "/blog" },
      { name: "Press Releases", pathname: "/blog/press-releases" },
    ],
    changeFrequency: "monthly",
    priority: 0.4,
  },

  newsProductUpdates: {
    pathname: "/blog/product-updates",
    title: "Product Updates",
    description:
      "See product updates and release notes from Globe Technologies.",
    keywords: ["product updates", "Globe Technologies", "release notes"],
    image: "/logos/logo.png",
    imageAlt: "Globe Technologies logo",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Blog", pathname: "/blog" },
      { name: "Product Updates", pathname: "/blog/product-updates" },
    ],
    changeFrequency: "monthly",
    priority: 0.4,
  },

  ips: {
    pathname: "/ips",
    title: "Intellectual Property",
    description:
      "Explore Globe's intellectual property portfolio across software, media, research publications and merchandise.",
    keywords: [
      "Globe intellectual property",
      "Globe IP",
      "software",
      "media",
      "research publications",
      "merchandise",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe intellectual property",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  ipsResearch: {
    pathname: "/ips/research/research-publications",
    title: "Research Publications",
    description:
      "Research publications and knowledge produced by Globe Research.",
    keywords: [
      "Globe Research",
      "research publications",
      "research",
      "knowledge",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Research publications",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      {
        name: "Research Publications",
        pathname: "/ips/research/research-publications",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  ipsResearchDigitalFinancialCoordination: {
    pathname:
      "/ips/research/digital-financial-coordination-african-community-groups",
    title:
      "Akiba: Building Better Ways for African Groups to Manage Money Together",
    description:
      "Discover Akiba, Globe Technologies' flagship software IP, being built to bring group management, communication and financial coordination into one organised environment.",
    keywords: [
      "Globe Research",
      "Akiba",
      "Globe Technologies",
      "African community groups",
      "collective financial coordination",
      "group management software",
      "financial technology",
      "group finance",
      "Africa",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Research publication on digital financial coordination",
    category: "Research Publication",
    schemaKind: "creativeWork",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Research Publications", pathname: "/ips/research" },
      {
        name: "Akiba: Building Better Ways for African Groups to Manage Money Together",
        pathname:
          "/ips/research/digital-financial-coordination-african-community-groups",
      },
    ],
    changeFrequency: "yearly",
    priority: 0.6,
  },

  ipsResearchVillageCityEffectAfrica: {
    pathname: "/ips/research/village-city-effect-africa",
    title:
      "The Village–City Effect: Urban Aspiration, Rural Realities and the African Experience",
    description:
      "An examination of how the divide between rural and urban life shapes opportunity, identity, social mobility and economic outcomes across Africa, including the experiences of Africans in the diaspora.",
    keywords: [
      "Globe Research",
      "village-city divide",
      "rural-urban divide",
      "Africa",
      "African urbanization",
      "rural development",
      "urban development",
      "social mobility",
      "African diaspora",
      "economic opportunity",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Research publication on the village-city divide in Africa",
    category: "Research Publication",
    schemaKind: "creativeWork",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Research Publications", pathname: "/ips/research" },
      {
        name:
          "The Village–City Effect: Urban Aspiration, Rural Realities and the African Experience",
        pathname: "/ips/research/village-city-effect-africa",
      },
    ],
    changeFrequency: "yearly",
    priority: 0.6,
  },

  ipsResearchTechnologyDivide: {
    pathname: "/ips/research/technology-divide",
    title: "The Technology Divide: Social Class, Access and the Future of AI",
    description:
      "An examination of how successive waves of technological advancement have shaped social class, opportunity and exclusion, and what widespread AI adoption could mean for societies and economies.",
    keywords: [
      "Globe Research",
      "technology divide",
      "technology and social class",
      "technological inequality",
      "digital divide",
      "technology access",
      "social class",
      "artificial intelligence",
      "AI inequality",
      "technological literacy",
      "digital opportunity",
      "future of AI",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt:
      "Globe Research publication on technology, social class and the future of AI",
    category: "Research Publication",
    schemaKind: "creativeWork",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      {
        name: "Research Publications",
        pathname: "/ips/research/research-publications",
      },
      {
        name: "The Technology Divide: Social Class, Access and the Future of AI",
        pathname: "/ips/research/technology-divide",
      },
    ],
    changeFrequency: "yearly",
    priority: 0.6,
  },

  ipsSoftware: {
    pathname: "/ips/software",
    title: "Software",
    description:
      "Software intellectual property created by Globe Software.",
    keywords: [
      "Globe Software",
      "software",
      "software intellectual property",
      "digital products",
    ],
    image: "/images/divisions/engineering-workspace.png",
    imageAlt: "Globe Software",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Software", pathname: "/ips/software" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  ipsSoftwareAkiba: {
    pathname: "/ips/software/akiba",
    title: "Akiba",
    description:
      "A collaborative financial platform designed to help groups coordinate, communicate and manage shared financial goals.",
    keywords: [
      "Akiba",
      "collaborative financial platform",
      "group financial management",
      "shared financial goals",
    ],
    image: "/images/products/akiba-app-mockup.png",
    imageAlt: "Akiba collaborative financial platform",
    category: "Intellectual Property",
    schemaKind: "softwareApplication",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Software", pathname: "/ips/software" },
      {
        name: "Akiba",
        pathname: "/ips/software/akiba",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  ipsMedia: {
    pathname: "/ips/media",
    title: "Media",
    description:
      "Media intellectual property created by Globe Media.",
    keywords: [
      "Globe Media",
      "media",
      "media intellectual property",
      "creative works",
    ],
    image: "/images/divisions/creative-studio.png",
    imageAlt: "Globe Media",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Media", pathname: "/ips/media" },
    ],
    changeFrequency: "monthly",
    priority: 0.7,
  },

  ipsMediaAddam: {
    pathname: "/ips/media/addam",
    title: "Addam",
    description:
      "An original dramatic series exploring humanity and the unseen forces surrounding the human experience.",
    keywords: [
      "Addam",
      "Globe Media",
      "dramatic series",
      "original intellectual property",
    ],
    image: "/images/divisions/creative-studio.png",
    imageAlt: "Addam",
    category: "Intellectual Property",
    schemaKind: "creativeWork",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      { name: "Media", pathname: "/ips/media" },
      {
        name: "Addam",
        pathname: "/ips/media/addam",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.8,
  },

  ipsMerchandise: {
    pathname: "/ips/merchandise",
    title: "Merchandise",
    description:
      "Globe's corporate and IP-branded merchandise.",
    keywords: [
      "Globe merchandise",
      "IP merchandise",
      "branded merchandise",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe merchandise",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      {
        name: "Merchandise",
        pathname: "/ips/merchandise",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.6,
  },

  ipsMerchandiseStore: {
    pathname: "/ips/merchandise/store",
    title: "Globe Store",
    description:
      "Shop Globe-branded and IP-branded merchandise.",
    keywords: [
      "Globe Store",
      "Globe merchandise",
      "branded merchandise",
    ],
    image: "/images/divisions/research-collaboration.png",
    imageAlt: "Globe Store",
    category: "Intellectual Property",
    schemaKind: "collectionPage",
    breadcrumbs: [
      { name: siteConfig.name, pathname: "/" },
      { name: "Intellectual Property", pathname: "/ips" },
      {
        name: "Merchandise",
        pathname: "/ips/merchandise",
      },
      {
        name: "Globe Store",
        pathname: "/ips/merchandise/store",
      },
    ],
    changeFrequency: "monthly",
    priority: 0.6,
  },
} as const satisfies Record<string, PageDefinition>;

export type SeoPageKey = keyof typeof pageDefinitions;

export function createPageMetadata(key: SeoPageKey): Metadata {
  const definition = pageDefinitions[key];

  return buildPageMetadata(definition);
}

export function createPageStructuredData(
  key: SeoPageKey,
): JsonLdObject[] {
  const definition = pageDefinitions[key];

  return buildPageSchemas(definition);
}

export function createBlogPostMetadata(
  content: BlogPostContent,
  pathname: AbsolutePath,
): Metadata {
  const imagePath = content.heroImage ?? "/logos/logo.png";
  const image = buildImage(
    imagePath,
    content.title,
  );

  const title = content.title;
  const description = content.intro ?? siteConfig.description;

  return {
    metadataBase,
    title,
    description,
    keywords: content.metadata.tags
      ? [...content.metadata.tags]
      : undefined,
    applicationName: siteConfig.name,
    authors: [{ name: content.metadata.author }],
    category: content.metadata.category,
    creator: content.metadata.author,
    publisher: siteConfig.name,
    robots: buildRobots(),

    icons: {
      icon: [{ url: "/icon", type: "image/png" }],
      apple: [{ url: "/apple-icon", type: "image/png" }],
    },

    manifest: siteConfig.manifestPath,

    alternates: {
      canonical: resolveUrl(pathname),
    },

    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: resolveUrl(pathname),
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "article",
      publishedTime: content.metadata.publishedAt,
      authors: [content.metadata.author],
      section: content.metadata.category,
      tags: content.metadata.tags,
      images: [image],
    },

    twitter: {
      card: "summary_large_image",
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [image.url],
    },
  };
}

export function createBlogPostStructuredData(
  content: BlogPostContent,
  pathname: AbsolutePath,
): JsonLdObject[] {
  const url = resolveUrl(pathname);
  const image = resolveUrl(
    content.heroImage ?? "/logos/logo.png",
  );

  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: content.title,
      description: content.intro ?? siteConfig.description,
      url,
      datePublished: content.metadata.publishedAt,
      dateModified: content.metadata.publishedAt,
      author: {
        "@type": "Organization",
        name: content.metadata.author,
        url: siteConfig.url,
      },
      publisher: {
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: resolveUrl(siteConfig.logoPath),
        },
      },
      image,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": url,
      },
      articleSection: content.metadata.category,
      keywords: content.metadata.tags?.join(", "),
      inLanguage: siteConfig.language,
    },

    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: siteConfig.name,
          item: siteConfig.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: resolveUrl("/blog"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: content.metadata.category,
          item: resolveUrl(
            content.metadata.category === "Company News"
              ? "/blog/company-news"
              : content.metadata.category === "Product Updates"
                ? "/blog/product-updates"
                : content.metadata.category === "Press Releases"
                  ? "/blog/press-releases"
                  : "/blog/events",
          ),
        },
        {
          "@type": "ListItem",
          position: 4,
          name: content.title,
          item: url,
        },
      ],
    },
  ];
}

export function createRootMetadata(): Metadata {
  const image = buildImage(
    "/images/hero/homepage-banner.png",
    "Globe Technologies homepage hero image",
  );

  return {
    metadataBase,
    title: {
      default: siteConfig.name,
      template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    category: "technology",
    creator: siteConfig.name,
    publisher: siteConfig.name,
    robots: buildRobots(),
    icons: {
      icon: [{ url: "/icon", type: "image/png" }],
      apple: [{ url: "/apple-icon", type: "image/png" }],
    },
    manifest: siteConfig.manifestPath,
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.description,
      url: siteConfig.url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: siteConfig.description,
      images: [image.url],
    },
  };
}

export function createSiteSchemas(): JsonLdObject[] {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      alternateName: "Globe Technologies Ltd.",
      url: siteConfig.url,
      logo: resolveUrl(siteConfig.logoPath),
      description: siteConfig.description,
      email: contactInfo.email,
      telephone: contactInfo.phone,
      // TODO: add official social profile URLs when they are published.
      sameAs: [],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: contactInfo.email,
        telephone: contactInfo.phone,
      },
    },

    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      inLanguage: siteConfig.language,
      publisher: {
        "@type": "Organization",
        name: siteConfig.name,
        url: siteConfig.url,
      },
    },
  ];
}

export function getSitemapEntries(): MetadataRoute.Sitemap {
  return Object.values(pageDefinitions).map((definition) => ({
    url: resolveUrl(definition.pathname),
    lastModified: new Date(),
    changeFrequency: definition.changeFrequency,
    priority: definition.priority,
  }));
}