import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartSummary } from '../types';
import { formatKES } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface CartPageProps {
  cart: CartSummary;
  updatingKey: string | null;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onViewProduct: (slug: string) => void;
  onContinueShopping: () => void;
  onProceedToCheckout: () => void;
}

export function CartPage({
  cart,
  updatingKey,
  onUpdateQuantity,
  onRemoveItem,
  onViewProduct,
  onContinueShopping,
  onProceedToCheckout,
}: CartPageProps) {
  const remainingForFreeDelivery = Math.max(
    0,
    cart.freeDeliveryThreshold - cart.subtotal
  );

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20 text-center">
        <ShoppingBag
          className="w-10 h-10 mx-auto text-[#787D84] stroke-[1.5]"
          aria-hidden="true"
        />
        <h1 className="mt-5 font-display text-3xl font-bold text-[#17191C]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-[#5C6167] max-w-[42ch] mx-auto">
          Browse our collection of insulated flasks, sports bottles, travel tumblers,
          and glass bottles to get started.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="mt-7 px-7 py-3.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors"
        >
          Browse Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <div className="pb-6 border-b border-[#E2DED6] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#17191C]">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-[#5C6167] tabular-nums">
            {cart.itemCount} item(s) saved in your session cart
          </p>
        </div>
        <button
          type="button"
          onClick={onContinueShopping}
          className="text-sm font-medium text-[#1A4B4B] hover:text-[#123636] underline underline-offset-4 self-start sm:self-auto"
        >
          Continue Shopping
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Itemized Cart Table */}
        <div className="lg:col-span-8 divide-y divide-[#E2DED6] border-b border-[#E2DED6]">
          {cart.items.map((item) => {
            const busy = updatingKey === item.key;
            return (
              <div
                key={item.key}
                className="py-6 flex flex-col sm:flex-row gap-5 sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => onViewProduct(item.slug)}
                  className="w-28 aspect-[4/3] bg-[#EFECE6] shrink-0 overflow-hidden"
                  aria-label={`View ${item.name}`}
                >
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    fallbackLabel={item.name}
                    className="w-full h-full object-cover"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onViewProduct(item.slug)}
                    className="font-display text-base font-semibold text-[#17191C] hover:text-[#1A4B4B] text-left truncate block max-w-full"
                  >
                    {item.name}
                  </button>
                  <p className="mt-1 text-xs text-[#5C6167]">
                    {item.selectedColour}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {item.selectedCapacity}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatKES(item.unitPrice)} each</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <div className="inline-flex items-center border border-[#D4CFC5] bg-white h-9">
                      <button
                        type="button"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="w-9 h-full flex items-center justify-center text-[#17191C] disabled:opacity-40 hover:bg-[#EFECE6]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={busy || item.quantity >= item.availableStock}
                        onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="w-9 h-full flex items-center justify-center text-[#17191C] disabled:opacity-40 hover:bg-[#EFECE6]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRemoveItem(item.key)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#5C6167] hover:text-[#8F3B32] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="text-base font-semibold text-[#17191C] tabular-nums">
                    {formatKES(item.subtotal)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4 bg-white border border-[#E2DED6] p-6">
          <h2 className="font-display text-lg font-bold text-[#17191C]">
            Order Summary
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C6167]">Subtotal</dt>
              <dd className="font-medium text-[#17191C] tabular-nums">
                {formatKES(cart.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C6167]">Delivery</dt>
              <dd className="font-medium text-[#17191C] tabular-nums">
                {cart.deliveryFee === 0 ? 'Free' : formatKES(cart.deliveryFee)}
              </dd>
            </div>
            <div className="pt-4 border-t border-[#E2DED6] flex justify-between text-base">
              <dt className="font-semibold text-[#17191C]">Total</dt>
              <dd className="font-bold text-[#17191C] tabular-nums">
                {formatKES(cart.total)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-[#5C6167] leading-relaxed">
            {remainingForFreeDelivery > 0
              ? `Add ${formatKES(remainingForFreeDelivery)} more to unlock free delivery.`
              : 'Your order qualifies for free delivery.'}
          </p>

          <button
            type="button"
            onClick={onProceedToCheckout}
            className="mt-6 w-full py-3.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors min-h-[46px]"
          >
            Proceed to Checkout
          </button>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-3 w-full py-3 border border-[#D4CFC5] text-[#17191C] text-sm font-medium hover:bg-[#EFECE6] transition-colors"
          >
            Continue Shopping
          </button>
        </aside>
      </div>
    </div>
  );
}
