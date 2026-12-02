/* JSON-LD builders. Every value comes from data the page already shows; a
   missing value drops its property rather than being guessed. Pure, so testable. */
import type { Product } from './shopify/types.ts';

const CTX = 'https://schema.org';

export function organizationJsonLd(name: string, url: string, logo?: string) {
  return { '@context': CTX, '@type': 'Organization', name, url, ...(logo ? { logo } : {}) };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': CTX,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}

export function productJsonLd(p: Product, url: string) {
  const offers = p.variants.map((v) => ({
    '@type': 'Offer',
    url,
    price: v.price.amount,
    priceCurrency: v.price.currencyCode,
    availability: `${CTX}/${v.availableForSale ? 'InStock' : 'OutOfStock'}`,
    ...(v.title !== 'Default Title' ? { name: v.title } : {}),
  }));
  const image = p.images.map((i) => i.url);
  return {
    '@context': CTX,
    '@type': 'Product',
    name: p.title,
    url,
    ...(p.description ? { description: p.description } : {}),
    ...(p.vendor ? { brand: { '@type': 'Brand', name: p.vendor } } : {}),
    ...(image.length ? { image } : {}),
    offers: offers.length === 1 ? offers[0] : { '@type': 'AggregateOffer', offers, offerCount: offers.length },
  };
}
