const email = 'klypza.contact@gmail.com';

export const sitePolicies = {
  'site-policies': {
    policyNavigation: true,
    title: 'Site Policies',
    description: 'Find the rules for using Klypza, privacy information, and ways to report a problem.',
    heading: 'Site Policies',
    intro: 'Read the rules that apply when you use Klypza and find the right place to report a concern.',
    sections: [
      {heading: 'Terms of Use', text: 'See what you may download, how to use the service responsibly, and what can affect availability.', link: ['/terms', 'Read the Terms of Use']},
      {heading: 'Privacy Policy', text: 'Learn how Klypza and its service providers handle submitted links, technical data, and advertising.', link: ['/privacy-policy', 'Read the Privacy Policy']},
      {heading: 'Copyright Policy', text: 'Save only content you own or are authorized to save. Use our copyright reporting route if your rights are affected.', link: ['/copyright', 'Read the Copyright Policy']},
      {heading: 'Report Content or Takedown', text: 'Send a report if you believe a link or use of the service infringes rights, exposes personal information, or causes harm.', link: ['/takedown', 'See how to report content']},
      {heading: 'Support', text: 'For a link that will not process, a download error, or a problem with an advertisement, contact Klypza.', link: ['/contact', 'Contact support']},
    ],
  },
  terms: {
    policyNavigation: true,
    title: 'Terms of Use',
    description: 'The rules and service limits for using the Klypza public video downloader.',
    heading: 'Terms of Use',
    intro: 'By using Klypza, you agree to use it responsibly and only for public videos you own or have permission to save.',
    sections: [
      {heading: 'Permission to download', text: 'A public link does not grant permission to download or redistribute a video. Check the owner’s permission, the platform’s terms, and applicable law. Keep any required attribution and respect restrictions on reuse.'},
      {heading: 'Prohibited use', text: 'Do not use Klypza to bypass access controls, obtain private content, infringe rights, collect personal information without authorization, distribute harmful content, or interfere with the site. Do not automate or flood requests in a way that disrupts service.'},
      {heading: 'Service availability', text: 'Klypza processes one supported link at a time. Availability and quality depend on the source and processing provider. Download links expire, file size limits apply, and repeated requests may be temporarily limited. The service may change or be temporarily unavailable.'},
      {heading: 'Third-party platforms and advertisements', text: 'Klypza is independent of the supported video platforms. Advertisements are supplied by third parties. Their destinations and offers have their own rules, which you should review before sharing information or making a purchase.'},
      {heading: 'Questions and reports', text: 'Contact us for questions about these terms, service problems, or suspected abuse.', link: ['/contact', 'Contact Klypza']},
    ],
  },
  'privacy-policy': {
    policyNavigation: true,
    title: 'Privacy Policy',
    description: 'How Klypza and its providers handle video links, abuse prevention, analytics and advertising.',
    heading: 'Privacy Policy',
    intro: 'Klypza works without an account. This policy describes the information used to operate the public downloader and respond to requests.',
    sections: [
      {heading: 'Video processing', text: 'When you process a link, Klypza sends the submitted public video URL to SaveAPI. When you download, Klypza retrieves and streams the file. Klypza does not permanently store the video file. Do not submit links that contain private information or access tokens.'},
      {heading: 'Security and usage statistics', text: 'Klypza uses keyed hashes of IP addresses to limit abuse and estimate daily unique visitors. Raw IP addresses are not stored in those tables. Scheduled cleanup removes rate-limit records more than 24 hours old and visitor records dated before the previous two UTC calendar days. Daily aggregate statistics record site and downloader activity by platform.'},
      {heading: 'Delivery and analytics', text: 'Cloudflare delivers the site and provides Web Analytics for page views, referrers and performance. Cloudflare may process technical request information under its own policies.'},
      {heading: 'Advertising and browser settings', text: 'Downloader pages automatically load advertising from Monetag and Adsterra. These providers and their partners may use IP addresses, device information, browsing activity, cookies or similar identifiers for advertising and measurement. Browser or device privacy settings can affect how advertising data is handled.'},
      {heading: 'Advertising provider policies', text: 'See the providers’ policies for information about their handling of data.', link: ['https://monetag.com/privacy/', 'Monetag Privacy Policy'], secondaryLink: ['https://adsterra.com/privacy-policy/', 'Adsterra Privacy Policy']},
      {heading: 'Privacy inquiries', text: 'For questions or requests about your information, email Klypza with “Privacy request” as the subject. Share only information needed to understand the request.', link: ['mailto:'+email+'?subject=Privacy%20request', 'Email Klypza about privacy']},
    ],
  },
  takedown: {
    policyNavigation: true,
    title: 'Report Content or Takedown',
    description: 'How to report a copyright, privacy or safety concern involving Klypza.',
    heading: 'Report Content or Takedown',
    intro: 'Use this page to report a concern about a link, content, or activity involving Klypza.',
    sections: [
      {heading: 'Send a report', text: 'Include the exact link or a description of the affected part of Klypza, the reason for your report, and the action you are requesting. Provide a way to contact you for clarification.', link: ['mailto:'+email+'?subject=Takedown%20request', 'Email a takedown report']},
      {heading: 'Copyright notices', text: 'Identify the original work and explain why you are the rights holder or authorized to act on their behalf. Provide enough detail for us to locate the material and assess the report.', link: ['/copyright', 'Read the Copyright Policy']},
      {heading: 'Privacy and safety concerns', text: 'Describe the concern and include only the details needed to review it. Never include passwords, private access tokens, or payment card details.'},
      {heading: 'What happens next', text: 'Klypza reviews sufficiently detailed reports and may ask for more information. Klypza can address use of its own service. For removal of the original post, contact the platform that hosts it.'},
    ],
  },
};
