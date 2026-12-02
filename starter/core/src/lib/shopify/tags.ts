/* Cache tags, in one place so the fetchers and the webhook cannot drift apart.
   'products' and 'collections' are the list tags; the others are per handle. */
export const TAG_PRODUCTS = 'products';
export const TAG_COLLECTIONS = 'collections';
export const productTag = (handle: string) => `product:${handle}`;
export const collectionTag = (handle: string) => `collection:${handle}`;
