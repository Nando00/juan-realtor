export type LegalPageId = "privacy" | "terms";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

export const legalContent: Record<LegalPageId, LegalDocument> = {
  privacy: {
    title: "Privacy Policy",
    updated: "November 29, 2026",
    intro:
      "Your next move should start with clarity. This policy describes how the Lanza Realty Group website collects, uses, and protects your information.",
    sections: [
      {
        heading: "SMS & Mobile Information Privacy",
        paragraphs: [
          "No mobile information will be shared with third parties/affiliates for marketing/promotional purposes. Information sharing to subcontractors in support services, such as customer service, is permitted. All other use case categories exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties.",
        ],
      },
      {
        heading: "How to contact us",
        paragraphs: [
          "Contact Lanza Realty Group at juan@lanzacorporation.com or (832) 379-0358 for business inquiries, messaging support, or privacy questions.",
          "You can reach the team through the lead form on this website or through the LeadConnector chat widget. The email and phone links open your email or calling application. Using those links does not, by itself, provide consent to be contacted by text. This site does not provide user accounts or payment processing.",
        ],
      },
      {
        heading: "Website lead form",
        paragraphs: [
          "The lead form collects your name, email address, phone number, whether you are buying, selling, or both, your timeline, the page you submitted from, and your consent to be contacted. A hidden field is used to filter automated submissions. Leave that field blank.",
          "When you submit the form, the site sends that information to the lead tools configured for Lanza Realty Group. Those tools can include Lofty, HighLevel (LeadConnector), and an email alert sent with Resend. A tool is skipped when it is not configured. The timeline is saved as a tag in Lofty when the lead is created, and in HighLevel through the contacts tag endpoint after the contact is saved. The form does not display errors returned by those services. If the message cannot be delivered, the form asks you to call or text (832) 379-0358.",
          "Checking the consent box means you agree that Lanza Realty Group may contact you by phone, text message, or email at the number and address you provide about your inquiry, property updates, appointment reminders, and real estate offers. Message and data rates may apply. Message frequency varies. Reply STOP to opt out or HELP for help. Consent is not a condition of purchasing any property or service. The Privacy Policy and Terms & Conditions are linked beside the checkbox.",
        ],
      },
      {
        heading: "LeadConnector chat and SMS opt-in",
        paragraphs: [
          "This site also embeds a LeadConnector widget for Lanza Realty Group, in addition to the website lead form. Information you submit through the widget, such as your name, phone number, message, consent selections, and any additional fields shown in the widget, is processed by LeadConnector to handle your inquiry and requested communications. Review the consent wording displayed in the widget before submitting.",
          "The widget loads resources from LeadConnector and may process technical information, such as your IP address and browser details, and use browser storage as part of its operation. The provider manages widget submissions and consent records.",
        ],
      },
      {
        heading: "Your choices and retention",
        paragraphs: [
          "You can clear this site’s browser storage through your browser’s site-data settings. Clearing browser data does not delete messages or consent records held by LeadConnector, Lofty, HighLevel, or the email service that delivers lead alerts.",
          "For questions about information submitted through the widget, email juan@lanzacorporation.com or call (832) 379-0358.",
          "For our SMS program, reply STOP to a message to withdraw consent or HELP for assistance. Withdrawing consent stops future marketing texts; a record of your consent and withdrawal may remain as needed to honor your choice and meet applicable recordkeeping obligations.",
        ],
      },
      {
        heading: "Images, fonts, and technical requests",
        paragraphs: [
          "Photographs and static assets are served by this website. Your browser requests these files from our website host, which may receive your IP address, browser information, and request details as part of delivering and securing the site.",
          "Typefaces load from Google Fonts. Your browser makes requests to Google's font services, which may receive technical information such as your IP address, browser details, and the requested resource. Google's privacy practices are described at https://policies.google.com/privacy.",
        ],
      },
      {
        heading: "Tracking and sharing",
        paragraphs: [
          "We do not sell, rent, or trade your personal information to third parties or affiliates. Lead information you submit is shared with the service providers named in this policy so we can respond to you. Embedded third-party services, including LeadConnector and Google Fonts, make technical requests necessary to provide their services.",
        ],
      },
      {
        heading: "Updates to this policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time to reflect changes in our services or applicable laws. Any updates will be posted on this page with a revised date. You can send privacy questions to juan@lanzacorporation.com or call (832) 379-0358.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "November 29, 2026",
    intro:
      "These terms explain the intended use and limitations of the Lanza Realty Group website (https://www.lanzacorporation.com). Please read them alongside our Privacy Policy.",
    sections: [
      {
        heading: "A place to explore",
        paragraphs: [
          "This site provides general real estate and neighborhood information for the Greater Houston area. Website content is for informational purposes only and does not constitute a binding offer to sell, lease, or finance any specific property. Confirm current property, location, and transaction information directly with Lanza Realty Group before making a real estate decision.",
        ],
      },
      {
        heading: "No representation or appointment",
        paragraphs: [
          "Browsing this website, contacting us, or requesting SMS updates does not automatically create an agency, brokerage, client, or fiduciary relationship. Any formal representation requires a separate written agreement and statutory disclosures.",
          "The website lead form and the LeadConnector widget submit inquiry information to our team. Calling, emailing, or submitting a form or widget message does not itself reserve a property, guarantee an appointment time, create an agency relationship, or commit any party to a transaction.",
        ],
      },
      {
        heading: "SMS Messaging Terms of Service",
        paragraphs: [
          "1. Program Description: By opting into Lanza Realty Group SMS services through our website lead form or chat widget, you consent to receive text messages regarding real estate inquiries, property updates, appointment reminders, and promotional offers from Lanza Realty Group.",
          '2. Opt-Out Instructions: You can cancel the SMS service at any time. Just text "STOP" to the phone number. After you send the SMS message "STOP" to us, we will send you an SMS message to confirm that you have been unsubscribed. After this, you will no longer receive SMS messages from us. If you want to join again, just sign up as you did the first time and we will start sending SMS messages to you again.',
          "3. Help & Support: If you are experiencing issues with the messaging program you can reply with the keyword HELP for more assistance, or you can get help directly at juan@lanzacorporation.com or (832) 379-0358.",
          "4. Carrier Liability & Rates: Carriers are not liable for delayed or undelivered messages. As always, message and data rates may apply for any messages sent to you from us and to us from you. Message frequency varies. If you have any questions about your text plan or data plan, it is best to contact your wireless provider.",
          "5. Privacy Policy: If you have any questions regarding privacy, please read our Privacy Policy at https://www.lanzacorporation.com/privacy-policy.",
          "Consent is not a condition of purchasing a property or service. Only enroll a number you own or are authorized to use. The website lead form and the LeadConnector chat widget are how this site collects inquiries and messaging consent.",
        ],
      },
      {
        heading: "Independent professional advice",
        paragraphs: [
          "Website content is general information and is not legal, financial, mortgage, tax, or investment advice tailored to your circumstances. Consult appropriately qualified professionals before making a real estate decision. No transaction outcome, financing approval, or property value is guaranteed.",
        ],
      },
      {
        heading: "Use the site responsibly",
        paragraphs: [
          "You may use the site for lawful personal and business inquiries. Do not attempt to disrupt the site, bypass security, introduce harmful code, impersonate someone, or misuse another person’s information. Only enter contact information you are authorized to use.",
        ],
      },
      {
        heading: "Content and third-party services",
        paragraphs: [
          "The design, text, images, and materials on this site are protected by applicable intellectual property laws. Third-party services used on this site, including LeadConnector, Lofty, Resend when email alerts are configured, and Google Fonts, are subject to their own terms and privacy practices.",
        ],
      },
      {
        heading: "Availability and limitations",
        paragraphs: [
          'We strive to keep the website accurate and accessible, but the site is provided on an "as-is" basis without warranties of continuous availability. To the extent permitted by applicable law, Lanza Realty Group is not liable for damages arising from temporary interruptions or reliance on general informational content.',
        ],
      },
      {
        heading: "Changes and contact information",
        paragraphs: [
          "We may update these Terms & Conditions as our services evolve. The date at the top of this page identifies the current version.",
          "For questions about these terms or messaging support, contact Lanza Realty Group at juan@lanzacorporation.com or (832) 379-0358.",
        ],
      },
    ],
  },
};
