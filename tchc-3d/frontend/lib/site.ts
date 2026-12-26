export const site = {
  name: "The Complete Health Care",
  shortName: "TCHC",
  domain: "www.tchc.in",
  url: "https://www.tchc.in",
  phone1Display: "+91 91760 03303",
  phone1Href: "tel:+919176003303",
  phone2Display: "+91 99622 03303",
  phone2Href: "tel:+919962203303",
  email: "care@thecompletehealthcare.com",
  emailHref: "mailto:care@thecompletehealthcare.com",
  address:
    "75/6B-1, First Floor, Mugalivakkam, Manapakkam Main Rd, Chennai, Tamil Nadu 600125",
  addressShort:
    "75/6B-1, First Floor, Mugalivakkam, Manapakkam Main Road, Chennai 600125",
  tagline:
    "Chennai’s First Admission at Home, 24/7 Doctor Visit & Skilled Nursing Services",
  topbarLine:
    "Chennai’s First Admission at Home, 24/7 Doctor Visit & Skilled Nursing Services",
} as const;

export const navigation: Array<[string, string]> = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Careers", "/careers"],
  ["Testimonials", "/testimonial"],
  ["Contact", "/contact"],
];

export interface SocialShare {
  name: string;
  href: string;
  path: string;
}

export const socialShares: SocialShare[] = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.tchc.in",
    path: "M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.6 1.6-1.6h1.7V3.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z",
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/?text=https%3A%2F%2Fwww.tchc.in",
    path: "M12 3a8.8 8.8 0 0 0-7.6 13.2L3.2 21l5-1.3A8.8 8.8 0 1 0 12 3Zm0 1.8a7 7 0 0 1 0 14 7 7 0 0 1-3.3-.8l-.4-.2-2.7.7.7-2.6-.2-.4A7 7 0 0 1 12 4.8Zm-3 3c-.2 0-.5.1-.7.4-.2.2-.8.8-.8 1.9s.8 2.1.9 2.2c.1.2 1.6 2.5 3.9 3.4 1.9.8 2.3.6 2.7.6.4-.1 1.3-.6 1.5-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.5-.3l-1.6-.8c-.2-.1-.4-.1-.5.1-.2.3-.6.8-.8 1-.1.2-.3.2-.6.1-.3-.2-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.4.3-.4c.1-.2 0-.3 0-.5l-.7-1.6c-.2-.4-.4-.4-.7-.4H9Z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwww.tchc.in",
    path: "M5.2 8.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6ZM3.7 10h3v10h-3V10Zm5 0h2.9v1.4h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.7 2 3.7 4.6V20h-3v-5c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V20h-3V10Z",
  },
  {
    name: "X",
    href: "https://twitter.com/intent/tweet?url=https%3A%2F%2Fwww.tchc.in",
    path: "M18.9 3H22l-6.8 7.8L23.2 21h-6.3L12 14.8 6.5 21H3.4l7.3-8.4L2.8 3h6.5l4.4 5.8L18.9 3Zm-1.1 16.2h1.7L8.3 4.7H6.5l11.3 14.5Z",
  },
];

export const timeOptions = ["Morning", "Afternoon", "Evening", "Night"] as const;
export type TimeOption = (typeof timeOptions)[number];
