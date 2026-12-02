/* Typesense over plain fetch, no SDK. Server only: both keys stay on the server and the browser talks to /api/search. */
export const COLLECTION = 'products';

export const SCHEMA = {
  name: COLLECTION,
  fields: [
    { name: 'title', type: 'string' },
    { name: 'handle', type: 'string' },
    { name: 'description', type: 'string' },
    { name: 'vendor', type: 'string', facet: true },
    { name: 'productType', type: 'string', facet: true },
    { name: 'tags', type: 'string[]', facet: true },
    { name: 'image', type: 'string', optional: true },
    { name: 'price', type: 'float' },
    { name: 'currency', type: 'string' },
    { name: 'availableForSale', type: 'bool' },
  ],
};

export const typesenseConfigured = () => Boolean(process.env.TYPESENSE_HOST && process.env.TYPESENSE_SEARCH_KEY);

export async function typesense(path: string, init: RequestInit = {}, key = process.env.TYPESENSE_ADMIN_KEY): Promise<Response> {
  return fetch(`https://${process.env.TYPESENSE_HOST}${path}`, {
    ...init,
    headers: { 'X-TYPESENSE-API-KEY': key ?? '', 'Content-Type': 'application/json', ...init.headers },
    cache: 'no-store',
  });
}
