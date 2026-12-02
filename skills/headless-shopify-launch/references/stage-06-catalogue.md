# Stage 6: Catalogue

**Inputs:** stage 3 done; Admin API token working. Read the Catalogue section of `traps.md`.

**Who:** Claude queries and fixes. The person decides which products to hide and fills in missing photos or prices.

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
