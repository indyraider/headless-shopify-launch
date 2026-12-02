export function NotConnected() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Store not connected yet</h1>
      <p className="mt-3 text-neutral-600">
        Add your Shopify store address and Storefront access token to <code>.env.local</code>, then restart.
        See <code>.env.example</code> for where to find each value.
      </p>
    </main>
  );
}
