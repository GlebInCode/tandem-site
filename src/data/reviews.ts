// Client reviews (D-72). Empty until the client sends them: the Reviews block then shows draft cards with a gap.
// Publish only with the author's consent; no Review / AggregateRating JSON-LD for own reviews (search engines treat it as self-serving).
import type { services } from '../components/LeadForm.astro';
export type Review = {
  name: string;                       // «Андрей» or a company name
  service: (typeof services)[number]; // which service pages show it
  place?: string;                     // town / object, e.g. «Истра, участок в СНТ»
  date: string;                       // «ноябрь 2026»
  rating?: 1 | 2 | 3 | 4 | 5;
  text: string;
  source?: { name: string; href: string }; // «Яндекс Карты», «Авито» when copied from there
};
export const reviews: Review[] = [];
