import { portfolio } from "../../../config/portfolio";
import type { DocumentContent } from "../../../components/common/DocumentTemplate/index";

export const privacyPolicy: DocumentContent = {
  title: "Privacy Policy",
  lastUpdated: "2026-12-20",
  introduction:
    "WHOISLESHALIGHT is the personal portfolio of Oleksii Sen’, a front-end developer and WordPress specialist. This policy describes how information is handled in the current development version of the website.",
  contactName: "Oleksii Sen’",
  contactEmail: portfolio.emailAddress,
  sections: [
    {
      id: "about-this-website",
      title: "About This Website",
      paragraphs: [
        "This website is a personal project under development. It presents selected work, development experiments, services, and notes. It currently has no visitor accounts, online payments, newsletter subscriptions, or connected analytics services.",
        "Oleksii Sen’, using the name WHOISLESHALIGHT, is the contact person for questions about this website and any information you choose to share directly.",
      ],
    },
    {
      id: "information-you-share",
      title: "Information You Share",
      paragraphs: [
        "Browsing the portfolio does not require you to provide your name or contact details. If you choose to send an email, that message may include your email address, name, company, project description, and any attachments you decide to include.",
        "The contact form is currently a visual preview. Its submit button is disabled, and entering text does not send that information to a server or save it in an application database. Clicking an email address copies it to your clipboard; a message is only sent when you send it yourself through your email application.",
      ],
    },
    {
      id: "how-information-is-used",
      title: "How Information Is Used",
      paragraphs: [
        "Information voluntarily sent by email is used to read and respond to your message, understand an enquiry, or continue a conversation you have requested. Please share only the information needed for that purpose.",
        "The current website does not use personal information for advertising profiles, automated decisions, or mailing lists. If future features change how information is handled, this policy will be updated.",
      ],
    },
    {
      id: "cookies-and-browser-storage",
      title: "Cookies & Browser Storage",
      paragraphs: [
        "The current application does not set advertising or analytics cookies and does not include third-party tracking scripts. Fonts, images, and videos used by the portfolio are served with the website.",
        "Your analytics preference is saved in local storage on this device for 180 days under whoisleshalight.cookie-consent. This record contains your choice, a version number, and the time it was saved. You can change your choice using Privacy settings on this page or in the footer. Accepting analytics currently saves the preference without starting any tracking service.",
        "Navigation may use browser session storage to remember scroll positions when you move between pages. This supports the browsing experience and is not used to identify you or build a visitor profile. Browser caching may also store copies of website assets.",
        "You can clear cookies, cached files, and browser storage through your browser settings. Some navigation behaviour may reset after storage is cleared.",
      ],
    },
    {
      id: "technical-data-and-providers",
      title: "Technical Data & Providers",
      paragraphs: [
        "During local development, pages are served from a development server. If a version is made publicly available, the hosting provider may process technical request information, such as IP addresses, requested URLs, and browser details, to deliver and secure the website.",
        "If you contact the listed email address, the email providers involved process the message under their own terms and privacy policies. No separate advertising, analytics, or form-processing provider is connected to the current website.",
      ],
    },
    {
      id: "retention-and-sharing",
      title: "Retention & Sharing",
      paragraphs: [
        "The current website has no visitor database or server-side contact-form submissions to retain. Browser session data is managed by your browser and can be cleared there.",
        "If you start an email conversation, correspondence may be kept while it is needed to handle that conversation, follow up on your request, or meet an applicable legal obligation. You can ask for unnecessary correspondence to be deleted.",
        "Personal information is not sold. Email and, for a publicly hosted version, hosting providers may process information needed to deliver their services. Information may also need to be disclosed where applicable law requires it.",
      ],
    },
    {
      id: "your-choices",
      title: "Your Choices",
      paragraphs: [
        "You can browse without filling in the preview form, choose what to include in an email, and clear storage through your browser. Please do not send passwords, payment details, identity documents, or other sensitive information through a general enquiry.",
        "Depending on the law that applies to your situation, you may have rights concerning personal information held about you. These may include:",
      ],
      listItems: [
        "Requesting access to information you have shared.",
        "Asking for inaccurate information to be corrected or unnecessary information to be deleted.",
        "Objecting to or requesting a restriction of certain uses of your information.",
        "Withdrawing consent where processing is based on consent.",
        "Contacting the relevant data protection authority if you have a concern.",
      ],
    },
    {
      id: "external-websites",
      title: "External Websites",
      paragraphs: [
        "The portfolio may link to project websites, professional profiles, or other external resources. Following an external link takes you to a separate website whose privacy practices are controlled by its operator.",
        "Review that website’s privacy information before sharing personal details there.",
      ],
    },
    {
      id: "updates",
      title: "Updates to This Policy",
      paragraphs: [
        "This policy reflects a personal portfolio in development. Connecting a working contact form, analytics, newsletter, payment service, or other data-processing feature will require the policy to be reviewed and updated to describe the actual setup.",
        "The date shown on this page identifies the latest revision.",
      ],
    },
  ],
};
