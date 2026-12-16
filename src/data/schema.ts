// JSON-LD builders for service pages (D-51). Base.astro adds Organization and BreadcrumbList.
import type { FaqItem } from '../components/Faq.astro';

const org = { '@type': 'Organization', name: 'ТАНДЕМ' };
const area = ['Москва', 'Московская область'];

// FAQPage: only answers that are final (no client gap inside).
export const faqSchema = (faq: FaqItem[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.filter(f => f.a && !f.gap).map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

// Service with one or more «от» offers (price in ₽ per unit, e.g. per trip).
// unitCode (UN/CEFACT, e.g. MTK = m²) makes the price a UnitPriceSpecification.
export type OfferIn = { name: string; price: number; unit?: string; unitCode?: string };
export const serviceSchema = (name: string, serviceType: string, offers: OfferIn[] = [], description?: string) => ({
  '@context': 'https://schema.org', '@type': 'Service', name, serviceType, areaServed: area, provider: org,
  ...(description && { description }),
  ...(offers.length && { offers: offers.map(o => ({
    '@type': 'Offer', name: o.name, priceCurrency: 'RUB', price: o.price, availability: 'https://schema.org/InStock',
    priceSpecification: { '@type': o.unitCode ? 'UnitPriceSpecification' : 'PriceSpecification', price: o.price, priceCurrency: 'RUB', minPrice: o.price, ...(o.unit && { unitText: o.unit }), ...(o.unitCode && { unitCode: o.unitCode }) },
  })) }),
});
