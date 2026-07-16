export interface Copy {
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subhead: string;
    ctaLabel: string;
    ctaHref: string;
    ctaNote: string;
  };
  features: Array<{
    id: "voice" | "log-types" | "invoicing" | "job-linking";
    title: string;
    description: string;
  }>;
  pricing: {
    label: string;
    monthly: string;
    monthlyPeriod: string;
    yearlyNote: string;
    ctaLabel: string;
    ctaHref: string;
  };
  signupCta: {
    headline: string;
    ctaLabel: string;
    ctaHref: string;
  };
  faq: Array<{ question: string; answer: string }>;
}

const CTA_HREF = "https://tallycrew.ca/register";

export const copy: Copy = {
  hero: {
    eyebrow: "Tally Crew",
    headline: "Every hour, ",
    headlineAccent: "accounted for.",
    subhead:
      "Log hours by voice, bill custom job types, and send invoices your crew actually finishes on time — built for teams of 5–20, not enterprise HR.",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
    ctaNote: "No credit card required",
  },
  features: [
    {
      id: "voice",
      title: "Log hours by voice",
      description:
        "Say what you did and TallyCrew turns it into a finished timesheet entry — job, hours, and description included. No typing after a 10-hour day.",
    },
    {
      id: "log-types",
      title: "Customizable log types",
      description:
        "Trucking, machine operating, site cleanup — set up the log types your business needs, with exactly the fields that matter.",
    },
    {
      id: "invoicing",
      title: "Custom invoicing",
      description:
        "Turn logged hours straight into a client-ready invoice — no re-entering numbers, no spreadsheet math.",
    },
    {
      id: "job-linking",
      title: "Job linking",
      description:
        "Link timesheet entries straight to the job they were worked on, so nothing gets billed to the wrong client.",
    },
  ],
  pricing: {
    label: "For the whole crew",
    monthly: "$75",
    monthlyPeriod: "/month",
    yearlyNote: "or $700/year — one flat rate for your whole crew",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
  },
  signupCta: {
    headline: "Ready to get every hour on the record?",
    ctaLabel: "Start free trial",
    ctaHref: CTA_HREF,
  },
  faq: [
    {
      question: "Is TallyCrew built for my industry?",
      answer:
        "TallyCrew is built for small trade and field-service crews — construction, trucking, landscaping, and similar work. If your team logs hours against jobs and bills clients for that work, it's built for you.",
    },
    {
      question: "How does voice logging work?",
      answer:
        "Tap the mic and say what you did — the job, the hours, any notes — and TallyCrew turns it into a finished timesheet entry automatically.",
    },
    {
      question: "Is there a free trial?",
      answer: "Yes — start a free trial with no credit card required, directly from this page.",
    },
    {
      question: "What does it cost?",
      answer: "$75/month or $700/year, covering your whole crew.",
    },
    {
      question: "Can I customize what my crew logs?",
      answer:
        "Yes — set up your own log types (like Trucking or Machine Operating) with exactly the fields you need.",
    },
  ],
};
