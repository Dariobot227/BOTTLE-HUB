import { CheckCircle2 } from 'lucide-react';
import type { Order } from '../types';
import { formatKES, formatShortDate } from '../utils/format';

interface OrderSuccessPageProps {
  order: Order;
  onContinueShopping: () => void;
  onGoHome: () => void;
}

export function OrderSuccessPage({
  order,
  onContinueShopping,
  onGoHome,
}: OrderSuccessPageProps) {
  return (
    <div className="max-w-[780px] mx-auto px-5 md:px-8 py-14 md:py-20">
      <div className="text-center">
        <CheckCircle2
          className="w-11 h-11 mx-auto text-[#1A4B4B] stroke-[1.6]"
          aria-hidden="true"
        />
        <p className="mt-4 text-xs font-medium text-[#5C6167] tracking-[0.06em]">
          Order Confirmed · {formatShortDate(order.createdAt)}
        </p>
        <h1 className="mt-2 font-display text-3xl md:text-4xl font-bold text-[#17191C]">
          Thank you, {order.customerName}
        </h1>
        <p className="mt-3 text-sm text-[#5C6167] max-w-[46ch] mx-auto">
          Order <span className="font-mono font-medium text-[#17191C]">{order.orderNumber}</span>{' '}
          has been received. Stock has been reserved and our delivery team will contact{' '}
          <span className="text-[#17191C]">{order.phoneNumber}</span> shortly.
        </p>
      </div>

      <div className="mt-10 bg-white border border-[#E2DED6] p-6 md:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#E2DED6] text-sm">
          <div>
            <p className="text-xs font-medium text-[#5C6167] mb-1">Delivery Details</p>
            <p className="font-medium text-[#17191C]">{order.deliveryLocation}</p>
            <p className="text-[#5C6167] mt-0.5">{order.deliveryAddress}</p>
            {order.instructions && (
              <p className="text-xs text-[#787D84] mt-1">Note: {order.instructions}</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-[#5C6167] mb-1">Payment &amp; Status</p>
            <p className="font-medium text-[#17191C]">{order.paymentMethod}</p>
            <p className="text-[#1A4B4B] mt-0.5 font-medium">Status: {order.status}</p>
          </div>
        </div>

        <ul className="divide-y divide-[#EFECE6] my-4">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 flex justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-[#17191C]">{item.productName}</p>
                <p className="text-xs text-[#5C6167]">
                  {item.selectedColour} · {item.selectedCapacity} · {item.quantity} ×{' '}
                  {formatKES(item.unitPrice)}
                </p>
              </div>
              <p className="font-medium text-[#17191C] tabular-nums">
                {formatKES(item.subtotal)}
              </p>
            </li>
          ))}
        </ul>

        <dl className="pt-4 border-t border-[#E2DED6] space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-[#5C6167]">Subtotal</dt>
            <dd className="tabular-nums">{formatKES(order.subtotalAmount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[#5C6167]">Delivery</dt>
            <dd className="tabular-nums">
              {order.deliveryFee === 0 ? 'Free' : formatKES(order.deliveryFee)}
            </dd>
          </div>
          <div className="pt-3 border-t border-[#E2DED6] flex justify-between text-base font-bold text-[#17191C]">
            <dt>Total Due on Delivery</dt>
            <dd className="tabular-nums">{formatKES(order.totalAmount)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={onContinueShopping}
          className="px-7 py-3 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636]"
        >
          Continue Shopping
        </button>
        <button
          type="button"
          onClick={onGoHome}
          className="px-7 py-3 border border-[#D4CFC5] text-[#17191C] text-sm font-medium hover:bg-[#EFECE6]"
        >
          Return Home
        </button>
      </div>
    </div>
  );
}
