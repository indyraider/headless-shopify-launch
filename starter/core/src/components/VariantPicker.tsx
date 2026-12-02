'use client';

import { useState } from 'react';
import { addToCartAction } from '@/app/cart/actions';
import { formatMoney } from '@/lib/format';
import type { Product } from '@/lib/shopify/types';

/* Buttons with aria-pressed, never a native select, checkbox or radio. */
export function VariantPicker({ product }: { product: Product }) {
  const firstAvailable = product.variants.find((v) => v.availableForSale) ?? product.variants[0];
  const [selected, setSelected] = useState<Record<string, string>>(
    Object.fromEntries((firstAvailable?.selectedOptions ?? []).map((o) => [o.name, o.value])),
  );

  const variant = product.variants.find((v) => v.selectedOptions.every((o) => selected[o.name] === o.value));
  const single = product.options.length === 1 && product.options[0].values.length === 1; // "Default Title"

  return (
    <div>
      {variant && <p className="text-xl">{formatMoney(variant.price)}</p>}
      {!single &&
        product.options.map((opt) => (
          <fieldset key={opt.name} className="mt-4">
            <legend className="text-sm text-neutral-600">{opt.name}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opt.values.map((value) => {
                const pressed = selected[opt.name] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={pressed}
                    onClick={() => setSelected({ ...selected, [opt.name]: value })}
                    className={`border px-3 py-2 text-sm ${pressed ? 'border-black bg-black text-white' : 'border-neutral-300 hover:border-black'}`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      <form action={addToCartAction} className="mt-6">
        <input type="hidden" name="variantId" value={variant?.id ?? ''} />
        <button
          type="submit"
          disabled={!variant || !variant.availableForSale}
          className="w-full bg-black px-4 py-3 text-white disabled:bg-neutral-300"
        >
          {!variant ? 'Unavailable' : variant.availableForSale ? 'Add to cart' : 'Sold out'}
        </button>
      </form>
    </div>
  );
}
