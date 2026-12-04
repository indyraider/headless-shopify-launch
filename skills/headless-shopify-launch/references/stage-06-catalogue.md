# Stage 6: Catalogue

**Inputs:** stage 3 done; Admin API token working. Read the Catalogue section of `traps.md`.

**Who:** Claude queries and fixes. The person decides which products to hide and fills in missing photos or prices.

## Build the catalogue

Take this path when the store has no products yet, or sells made-to-order or personalised items. The count checks in "Steps" come after it.

1. Agree the product shape with the person: one product per item, or one product with options (Material, Frame, Size). Shopify allows 3 options and up to 2,048 variants per product. Write the option list into Decisions before creating anything.
2. Prices. Ask the way people mean it: "Do you mean a markup on cost (price = cost x 1.8 for 80%) or a margin on the price (cost is 20% of the price)?" Show one worked example with their real cost before calculating the rest. Ask what rounding they want (for example up to the next dollar ending in 9) and whether shipping is in the price. Record the rule in Decisions so later prices follow it.
3. Build the product data as a file in the repo (a CSV or JSON from the supplier's price list, made by a script), not by hand in the admin. Then create the products through the Admin API (`productSet` handles options and variants in one call; check it against the live schema first). Turn inventory tracking off for made-to-order variants. Publish to the Headless channel. Why: a script can be rerun when prices change, and admin clicks cannot be read back or repeated.
4. Personalised items: the customer's choice (an uploaded file id, a name, a painting id) rides on the cart line as line item attributes (`attributes` on `cartLinesAdd`). They show on the order in Shopify and in the order webhook. Decide with the person whether a product page without the personalisation can still be bought; if not, send those pages to the step that collects it.
5. Read every product back through the Storefront API and compare every variant's price with the data file.

## Steps

1. Count active products in the Admin API (needs `read_publications` for the channel count) and count products published to the Headless channel. Write both numbers down. They must match, except items the person marks as not for the web.
2. List active products with zero sales channels (the usual gap: new products created without a channel). List the cause for each gap. Never bulk-publish items that exist only for point of sale; ask the person to review the list.
3. Fix the gap. Offer the opt-in script: `node scripts/publish-to-headless.mjs <projectDir>` lists ACTIVE products not published to the Headless channel (dry run). After the person approves the list, `--write` publishes them (needs the `write_publications` scope). Never run `--write` without that approval.
4. Collections: for each collection the site links to, confirm it is on the Headless channel (a linked collection that is not there returns 404) and has products. Read the `ruleSet` of every smart collection. If someone renamed a vendor or tag, the rule may now match nothing.
5. Menus: if menus are managed through the API, `menuUpdate` replaces the whole menu. Snapshot first, edit, diff against the snapshot, then push.
6. Prices: a sale shows only when compare-at price is above price. Automatic discounts show only at checkout. A product at $0 may be a deliberate dummy (gift wrap, a fee line); ask before changing it.
7. Products with no photo: count them on the Headless publication and list them for the person.
8. Variants: open one product with several options on the preview and confirm the variant selector picks the right price, image and stock state.
9. Read back every bulk write by querying again and comparing counts and a sample.
10. Metafield definitions: never delete one with `deleteAllAssociatedMetafields` on a live store; it wipes values on every product. Probe on a throwaway definition first.

## Checks

- Headless-channel product count equals active product count (or the difference is listed and approved).
- Every collection link on the site returns 200 with products.
- A search or filter query with no match shows "no results", not the whole catalogue (see traps: malformed queries).

## Done when

Every active product shows and the Headless channel counts match.

## LAUNCH.md

Stage 6 = done. Write the two counts, the date, and any approved exceptions. Note the publish-new-products mechanism.
