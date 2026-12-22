import { useState, FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { CartSummary, Order } from '../types';
import { formatKES } from '../utils/format';
import { supabase } from '../lib/supabase';

interface CheckoutPageProps {
  cart: CartSummary;
  onBackToCart: () => void;
  onOrderCreated: (order: Order, nextCart: CartSummary) => void;
}

export function CheckoutPage({
  cart,
  onBackToCart,
  onOrderCreated,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data, error: orderError } = await supabase.rpc('place_order', {
        p_customer_name: customerName.trim(),
        p_phone_number: phoneNumber.trim(),
        p_delivery_location: deliveryLocation.trim(),
        p_delivery_address: deliveryAddress.trim(),
        p_items: cart.items.map((item) => ({ product_id: item.productId, quantity: item.quantity })),
        p_email: email.trim() || null,
        p_instructions: instructions.trim() || null,
        p_delivery_fee: 0,
      });
      if (orderError) throw orderError;
      const created = Array.isArray(data) ? data[0] : data;
      const order: Order = {
        id: created.id, orderNumber: created.order_number, customerName, phoneNumber, email,
        deliveryLocation, deliveryAddress, instructions, paymentMethod: 'Cash on Delivery',
        subtotalAmount: Number(created.subtotal), deliveryFee: Number(created.delivery_fee),
        totalAmount: Number(created.total_amount), status: 'pending', createdAt: new Date().toISOString(),
        items: cart.items.map((item) => ({ id: item.key, productId: item.productId, productName: item.name, unitPrice: item.unitPrice, quantity: item.quantity, selectedColour: item.selectedColour, selectedCapacity: item.selectedCapacity, subtotal: item.subtotal })),
      };
      onOrderCreated(order, { items: [], itemCount: 0, subtotal: 0, deliveryFee: 0, freeDeliveryThreshold: 4500, total: 0 });
    } catch {
      setError('Connection error. Please try submitting your order again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#17191C]">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-[#5C6167]">
          Please add at least one bottle to your cart before checking out.
        </p>
        <button
          type="button"
          onClick={onBackToCart}
          className="mt-6 px-6 py-3 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636]"
        >
          Back to Cart
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <button
        type="button"
        onClick={onBackToCart}
        className="inline-flex items-center gap-2 text-sm text-[#5C6167] hover:text-[#17191C] mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Cart</span>
      </button>

      <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#17191C] pb-6 border-b border-[#E2DED6]">
        Checkout
      </h1>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="customerName"
                className="block text-xs font-medium text-[#17191C] mb-2"
              >
                Full Name *
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Jane Kamau"
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="phoneNumber"
                className="block text-xs font-medium text-[#17191C] mb-2"
              >
                Phone Number *
              </label>
              <input
                id="phoneNumber"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+254 712 345 678"
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[#17191C] mb-2"
              >
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="deliveryLocation"
                className="block text-xs font-medium text-[#17191C] mb-2"
              >
                Delivery Location / Area *
              </label>
              <input
                id="deliveryLocation"
                type="text"
                required
                value={deliveryLocation}
                onChange={(e) => setDeliveryLocation(e.target.value)}
                placeholder="e.g. Westlands, Nairobi"
                className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="deliveryAddress"
              className="block text-xs font-medium text-[#17191C] mb-2"
            >
              Street / Building Address *
            </label>
            <input
              id="deliveryAddress"
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Road, apartment/office building, floor or house number"
              className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] min-h-[44px]"
            />
          </div>

          <div>
            <label
              htmlFor="instructions"
              className="block text-xs font-medium text-[#17191C] mb-2"
            >
              Delivery Instructions (Optional)
            </label>
            <textarea
              id="instructions"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Preferred delivery window, landmark, or gate instructions..."
              className="w-full bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C]"
            />
          </div>

          {/* Payment Method */}
          <div className="bg-[#EFECE6] p-5">
            <p className="text-xs font-semibold text-[#17191C]">Payment Method</p>
            <p className="mt-1 text-sm text-[#17191C] font-medium">
              Cash on Delivery
            </p>
            <p className="mt-1 text-xs text-[#5C6167] leading-relaxed">
              Pay when your bottles are delivered. No online card payment is
              collected on this store MVP. Totals are verified server-side.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm font-medium text-[#8F3B32] bg-[#FBF2F1] border border-[#E6C9C5] px-4 py-3"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors disabled:opacity-60 min-h-[48px]"
          >
            {submitting
              ? 'Placing Order...'
              : `Place Order — ${formatKES(cart.total)}`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#E2DED6] p-6">
          <h2 className="font-display text-lg font-bold text-[#17191C]">
            Order Summary
          </h2>

          <ul className="mt-5 divide-y divide-[#EFECE6]">
            {cart.items.map((item) => (
              <li key={item.key} className="py-3 flex justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#17191C] truncate">{item.name}</p>
                  <p className="text-xs text-[#5C6167] mt-0.5">
                    {item.selectedColour} · {item.selectedCapacity} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-medium text-[#17191C] tabular-nums shrink-0">
                  {formatKES(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 pt-4 border-t border-[#E2DED6] space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#5C6167]">Subtotal</dt>
              <dd className="tabular-nums text-[#17191C]">{formatKES(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5C6167]">Delivery</dt>
              <dd className="tabular-nums text-[#17191C]">
                {cart.deliveryFee === 0 ? 'Free' : formatKES(cart.deliveryFee)}
              </dd>
            </div>
            <div className="pt-3 border-t border-[#E2DED6] flex justify-between text-base">
              <dt className="font-semibold text-[#17191C]">Total Due on Delivery</dt>
              <dd className="font-bold text-[#17191C] tabular-nums">
                {formatKES(cart.total)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
