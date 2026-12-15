import type { Article, JournalCategory } from "@/lib/types";
import { asset } from "@/lib/asset";

export const categoryLabels: Record<JournalCategory, string> = {
  "buying-guides": "Buying guide",
  "project-stories": "Project stories",
  construction: "Construction",
};

export const categoryFilters: { value: JournalCategory | "all"; label: string }[] = [
  { value: "all", label: "All stories" },
  { value: "buying-guides", label: "Buying guides" },
  { value: "project-stories", label: "Project stories" },
  { value: "construction", label: "Construction" },
];

export const articles: Article[] = [
  {
    slug: "why-location-matters",
    title: "Why location matters",
    excerpt: "How transport, daily amenities and the surrounding neighborhood shape life at home.",
    category: "buying-guides",
    date: "2024-08-27",
    image: asset("/images/news1.jpg"),
    sections: [
      {
        heading: "Start with the daily commute",
        body: "Check how easily you can reach main roads and public transport. Try your regular journeys at the times you would actually travel.",
      },
      {
        heading: "Look beyond the front door",
        body: "Consider the places you depend on each week: groceries, schools, parks and everyday services. A short walk can tell you more than a list of distances.",
      },
      {
        heading: "Visit at different times",
        body: "A neighborhood can feel different in the morning, after work and on weekends. Notice traffic, lighting, noise and how people use the area.",
      },
      {
        heading: "Local services and opportunity",
        body: "Schools, healthcare, shops and parks shape daily routines. The local social and economic environment can also affect access to jobs and community life.",
      },
      {
        heading: "Check the site and its surroundings",
        body: "Review environmental conditions and the area’s exposure to hazards such as flooding or earthquakes. Ask what the design does to address those risks.",
      },
      {
        heading: "Consider how the area may change",
        body: "Look at planned transport, services and nearby development. These can influence how practical and desirable an address remains over time.",
      },
    ],
  },
  {
    slug: "why-central-towers",
    title: "Why Central Towers?",
    excerpt: "A closer look at a residential address near Central Park.",
    category: "project-stories",
    date: "2024-08-27",
    image: asset("/images/news2.jpg"),
    // TODO: replace with the full article text from the client.
    sections: [
      {
        heading: "Next to the park",
        body: "Central Towers sits beside Central Park in Yasamal, so green space is part of the daily routine rather than a weekend trip.",
      },
      {
        heading: "Connected to the city",
        body: "Nizami metro station is within walking distance, linking residents to the rest of Baku without relying on the car.",
      },
      {
        heading: "Three towers, one address",
        body: "The development is arranged as three residential towers that share the site, its access and its surroundings.",
      },
    ],
  },
  {
    slug: "what-to-look-for-when-buying-a-home",
    title: "What to look for when buying a home",
    excerpt: "A practical checklist before you make a decision.",
    category: "buying-guides",
    date: "2023-05-25",
    image: asset("/images/news3.jpg"),
    // TODO: replace with the full article text from the client.
    sections: [
      {
        heading: "Know your budget",
        body: "Decide on a comfortable price range before you start viewing, including fees, furnishing and any renovation you plan to do.",
      },
      {
        heading: "Read the layout, not just the photos",
        body: "Ask for the floor plan. Check room sizes, where the light comes from and how you would actually move through the home.",
      },
      {
        heading: "Ask about the building",
        body: "Find out how the building was constructed, what is included in common areas and who maintains them after handover.",
      },
      {
        heading: "Check the documents",
        body: "Make sure ownership and permits are clear before you commit. Our sales team can walk you through what to expect.",
      },
    ],
  },
  {
    slug: "a-guide-to-stone-wool-insulation",
    title: "A guide to stone wool insulation",
    excerpt: "What insulation contributes to comfort and building performance.",
    category: "construction",
    date: "2023-05-24",
    image: asset("/images/news4.jpg"),
    // TODO: replace with the full article text from the client.
    sections: [
      {
        heading: "What it is",
        body: "Stone wool is made from volcanic rock spun into fibres. It is used in walls and roofs to slow the movement of heat.",
      },
      {
        heading: "Comfort through the seasons",
        body: "Good insulation keeps homes cooler in summer and warmer in winter, and reduces the energy needed for heating and cooling.",
      },
      {
        heading: "Fire and sound",
        body: "Stone wool is non-combustible and also helps reduce noise between rooms and from outside.",
      },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function formatDate(iso: string, style: "short" | "long" = "short") {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: style === "short" ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
