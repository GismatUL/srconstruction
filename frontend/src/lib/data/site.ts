export const site = {
  name: "SR Development",
  shortName: "SR",
  tagline: "Residential development and construction.",
  city: "Baku, Azerbaijan",
  coordinates: "40.39°N  49.87°E",
  phoneShort: "*1144",
  phone: "+994 50 988 11 44",
  phoneHref: "tel:+994509881144",
  email: "info@srdevelopment.az",
  address: "Balababa Məcidov Street, Yasamal, Baku, Azerbaijan",
  addressShort: ["Balababa Məcidov Street", "Yasamal, Baku"],
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Balababa+M%C9%99cidov+Street+Yasamal+Baku",
  // TODO: confirm the official social profile URLs with the client.
  social: {
    instagram: "https://www.instagram.com/srdevelopment.az/",
    facebook: "https://www.facebook.com/srdevelopment.az/",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const mainNav = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/journal", label: "Journal" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const inquiryTopics = [
  "Oscar",
  "Central Towers",
  "Ahmadli Park",
  "Teras Park",
  "Buying a home",
  "Site visit",
  "Other",
] as const;
