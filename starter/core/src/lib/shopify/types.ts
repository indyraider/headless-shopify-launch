export interface Money { amount: string; currencyCode: string }
export interface Image { url: string; altText: string | null; width: number | null; height: number | null }
export interface Variant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
  price: Money;
  image: Image | null;
}
export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  availableForSale: boolean;
  featuredImage: Image | null;
  images: Image[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  priceRange: { minVariantPrice: Money };
}
export interface ProductCard {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image | null;
  priceRange: { minVariantPrice: Money };
}
export interface CollectionCard { id: string; handle: string; title: string }
/* hasProducts is false for an empty collection: its page is noindex, so keep it out of the sitemap and link lists. */
export interface CollectionListItem extends CollectionCard { hasProducts: boolean }
export interface CollectionPage extends CollectionCard {
  description: string;
  products: ProductCard[];
  hasNextPage: boolean;
}
export interface CartLine {
  id: string;
  quantity: number;
  title: string;
  productHandle: string;
  variantTitle: string;
  image: Image | null;
  price: Money;
}
export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  total: Money;
  lines: CartLine[];
}
