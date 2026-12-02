const IMAGE = `url altText width height`;
const MONEY = `amount currencyCode`;

const PRODUCT_CARD = `
  id handle title
  featuredImage { ${IMAGE} }
  priceRange { minVariantPrice { ${MONEY} } }
`;

export const COLLECTIONS_QUERY = `
  query Collections($first: Int!) {
    collections(first: $first) { edges { node { id handle title products(first: 1) { edges { node { id } } } } } }
  }
`;

export const COLLECTION_PAGE_QUERY = `
  query CollectionPage($handle: String!, $first: Int!, $after: String) {
    collection(handle: $handle) {
      id handle title description
      products(first: $first, after: $after) {
        pageInfo { hasNextPage }
        edges { node { ${PRODUCT_CARD} } }
      }
    }
  }
`;

/* Cursors only, to walk to page N: Storefront pagination is forward-only. */
export const COLLECTION_CURSORS_QUERY = `
  query CollectionCursors($handle: String!, $first: Int!, $after: String) {
    collection(handle: $handle) {
      products(first: $first, after: $after) {
        pageInfo { endCursor }
        edges { cursor }
      }
    }
  }
`;

export const PRODUCT_HANDLES_QUERY = `
  query ProductHandles($first: Int!) {
    products(first: $first) { edges { node { handle } } }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = `
  query Product($handle: String!) {
    product(handle: $handle) {
      id handle title description vendor availableForSale
      featuredImage { ${IMAGE} }
      images(first: 10) { edges { node { ${IMAGE} } } }
      options { name values }
      priceRange { minVariantPrice { ${MONEY} } }
      variants(first: 100) {
        edges {
          node {
            id title availableForSale
            selectedOptions { name value }
            price { ${MONEY} }
            image { ${IMAGE} }
          }
        }
      }
    }
  }
`;

const CART = `
  id checkoutUrl totalQuantity
  cost { totalAmount { ${MONEY} } }
  lines(first: 100) {
    edges {
      node {
        id quantity
        merchandise {
          ... on ProductVariant {
            title
            price { ${MONEY} }
            image { ${IMAGE} }
            product { title handle featuredImage { ${IMAGE} } }
          }
        }
      }
    }
  }
`;

export const CART_QUERY = `query Cart($cartId: ID!) { cart(id: $cartId) { ${CART} } }`;

export const CART_CREATE = `
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) { cart { ${CART} } userErrors { message } }
  }
`;
export const CART_LINES_ADD = `
  mutation CartAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) { cart { ${CART} } userErrors { message } }
  }
`;
export const CART_LINES_UPDATE = `
  mutation CartUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { ${CART} } userErrors { message } }
  }
`;
export const CART_LINES_REMOVE = `
  mutation CartRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { ${CART} } userErrors { message } }
  }
`;
