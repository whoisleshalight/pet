import { portfolio } from "../../../config/portfolio";
import type { DocumentContent } from "../../../components/common/DocumentTemplate/index";

export const termsOfService: DocumentContent = {
  title: "Terms of Service",
  lastUpdated: "2026-12-04",
  introduction:
    "These terms describe the use of WHOISLESHALIGHT, the personal portfolio and development project of Oleksii Sen’. The website showcases front-end development, WordPress work, and digital experiments.",
  contactName: "Oleksii Sen’",
  contactEmail: portfolio.emailAddress,
  sections: [
    {
      id: "purpose-of-the-website",
      title: "Purpose of the Website",
      paragraphs: [
        "WHOISLESHALIGHT is currently a personal website under development. Its pages are intended to present work, explain an approach to development, and provide a way to make contact.",
        "The website is not an online store or booking service. It does not currently create visitor accounts, take payments, or conclude service contracts through an online form.",
      ],
    },
    {
      id: "development-and-preview-content",
      title: "Development & Preview Content",
      paragraphs: [
        "Layouts, interactions, articles, project descriptions, contact details, and other content may change while the website is being developed. Some material is included to demonstrate design or development ideas.",
        "Example budgets, timelines, service descriptions, or availability shown on the website are not a binding quote or a commitment to accept work. Any real project would need a separate discussion and written agreement.",
        "The contact form is currently a visual preview with submission disabled. Filling it in does not send an enquiry, reserve availability, or create an agreement.",
      ],
    },
    {
      id: "using-the-website",
      title: "Using the Website",
      paragraphs: [
        "You may browse the portfolio, follow its links, and contact Oleksii through the email address provided. Use the website lawfully and in a way that does not interfere with its operation or with other visitors.",
        "In particular, do not:",
      ],
      listItems: [
        "Attempt to gain unauthorised access to hosting, accounts, or private information.",
        "Introduce malicious code, deliberately disrupt the website, or abuse its infrastructure.",
        "Misrepresent your identity or use the website to send fraudulent or abusive communications.",
        "Present work displayed here as your own or imply an endorsement that has not been agreed.",
      ],
    },
    {
      id: "work-and-intellectual-property",
      title: "Work & Intellectual Property",
      paragraphs: [
        "Website code, design, writing, images, fonts, trademarks, and project materials may be protected by intellectual property rights. Those rights remain with their respective owners.",
        "Displaying a project or an asset in this portfolio does not transfer ownership or grant permission to reuse it. Third-party and open-source materials remain subject to their own licences.",
        "If you would like to reproduce, adapt, or use portfolio material beyond what the applicable law or licence permits, contact the relevant rights holder first.",
      ],
    },
    {
      id: "enquiries-and-projects",
      title: "Enquiries & Future Projects",
      paragraphs: [
        "Sending an email starts a conversation; it does not automatically create a client relationship or confirm a project. Please avoid including confidential material, credentials, or sensitive personal information in an initial enquiry.",
        "If a project is agreed in the future, its scope, price, schedule, revisions, payment terms, and ownership of deliverables should be documented separately. These website terms do not replace that agreement.",
      ],
    },
    {
      id: "external-links",
      title: "External Links",
      paragraphs: [
        "Links to external projects, platforms, or professional profiles are provided for context. Their content, availability, and terms are managed by their own operators.",
        "An external link does not by itself mean that WHOISLESHALIGHT endorses everything on that website. Review the destination’s terms and privacy information before using its services.",
      ],
    },
    {
      id: "availability-and-information",
      title: "Availability & Information",
      paragraphs: [
        "Because this website is an ongoing personal development project, pages and features may be revised, temporarily unavailable, or removed. It is not offered with a service-level or uninterrupted-availability commitment.",
        "Portfolio examples and notes are provided for general information and demonstration. Check important details directly before relying on them for a business or technical decision.",
        "Nothing in these terms is intended to remove rights or protections that cannot lawfully be excluded under the law that applies to you.",
      ],
    },
    {
      id: "privacy",
      title: "Privacy",
      paragraphs: [
        "The Privacy Policy describes the website’s current handling of information, browser storage, and voluntary email enquiries. It is available through the Legal links in the footer.",
        "The current website has no connected analytics, advertising trackers, payment services, or contact-form processing service.",
      ],
    },
    {
      id: "changes-to-these-terms",
      title: "Changes to These Terms",
      paragraphs: [
        "These terms may be revised as the portfolio develops or new features are introduced. The last-updated date identifies the current version.",
        "Any future commercial services or additional data-processing features will need their own accurate terms and information before they are offered.",
      ],
    },
  ],
};
