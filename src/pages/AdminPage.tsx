import { useEffect, useState, FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import type { Category, ContactSubmission, Order, OrderStatus, Product } from '../types';
import { formatKES, formatShortDate } from '../utils/format';

interface AdminOverview {
  orders: Order[];
  products: Product[];
  categories: Category[];
  contacts: ContactSubmission[];
  metrics: {
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    productCount: number;
    lowStockCount: number;
  };
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

interface AdminPageProps {
  onCatalogChanged: () => void;
}

export function AdminPage({ onCatalogChanged }: AdminPageProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [tab, setTab] = useState<'orders' | 'products' | 'messages'>('orders');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // New product form
  const [newName, setNewName] = useState('');
  const [newCategoryId, setNewCategoryId] = useState(1);
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('15');
  const [newCapacity, setNewCapacity] = useState('750ml');
  const [newColour, setNewColour] = useState('Alpine Teal');
  const [newDesc, setNewDesc] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const flash = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  const handleOrderStatus = async (orderId: number, status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      flash(`Order updated to ${status}.`);
      loadOverview();
    }
  };

  const handleStockUpdate = async (productId: number, delta: number, current: number) => {
    const nextStock = Math.max(0, current + delta);
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availableStock: nextStock, isAvailable: nextStock > 0 }),
    });
    if (res.ok) {
      flash('Stock updated.');
      loadOverview();
      onCatalogChanged();
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      flash('Product removed.');
      loadOverview();
      onCatalogChanged();
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newName,
        categoryId: newCategoryId,
        price: Number(newPrice),
        availableStock: Number(newStock),
        capacity: newCapacity,
        colour: newColour,
        shortDescription: newDesc,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      flash(json.error || 'Could not add product.');
      return;
    }
    setNewName('');
    setNewPrice('');
    setNewDesc('');
    flash(`Added "${json.product.name}".`);
    loadOverview();
    onCatalogChanged();
  };

  if (loading || !data) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14">
        <p className="text-sm text-[#5C6167]">Loading store dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <div className="pb-6 border-b border-[#E2DED6] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#5C6167] tracking-[0.06em]">
            Store Management
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#17191C]">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[#5C6167]">
            Manage customer orders, update delivery statuses, and adjust bottle inventory.
          </p>
        </div>
        {statusMsg && (
          <p role="status" className="text-xs font-medium text-[#1A4B4B]">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Metrics Row */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E2DED6] p-5">
          <p className="text-xs text-[#5C6167]">Total Orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17191C] tabular-nums">
            {data.metrics.totalOrders}
          </p>
        </div>
        <div className="bg-white border border-[#E2DED6] p-5">
          <p className="text-xs text-[#5C6167]">Pending Orders</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17191C] tabular-nums">
            {data.metrics.pendingOrders}
          </p>
        </div>
        <div className="bg-white border border-[#E2DED6] p-5">
          <p className="text-xs text-[#5C6167]">Order Revenue</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17191C] tabular-nums">
            {formatKES(data.metrics.totalRevenue)}
          </p>
        </div>
        <div className="bg-white border border-[#E2DED6] p-5">
          <p className="text-xs text-[#5C6167]">Low Stock Products</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#17191C] tabular-nums">
            {data.metrics.lowStockCount}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-6 border-b border-[#E2DED6]">
        {(['orders', 'products', 'messages'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`pb-3 text-sm font-medium capitalize border-b-2 transition-colors whitespace-nowrap ${
              tab === key
                ? 'border-[#1A4B4B] text-[#17191C]'
                : 'border-transparent text-[#5C6167] hover:text-[#17191C]'
            }`}
          >
            {key === 'orders'
              ? `Orders (${data.orders.length})`
              : key === 'products'
                ? `Products (${data.products.length})`
                : `Enquiries (${data.contacts.length})`}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="mt-6 overflow-x-auto bg-white border border-[#E2DED6]">
          <table className="w-full text-left text-sm min-w-[740px]">
            <thead className="bg-[#EFECE6] text-xs font-semibold text-[#17191C]">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {data.orders.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="px-4 py-4 font-mono text-xs text-[#17191C]">
                    <p className="font-medium">{order.orderNumber}</p>
                    <p className="text-[#787D84] font-sans mt-0.5">
                      {formatShortDate(order.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-[#17191C]">{order.customerName}</p>
                    <p className="text-xs text-[#5C6167]">{order.phoneNumber}</p>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#5C6167]">
                    <p className="text-[#17191C]">{order.deliveryLocation}</p>
                    <p className="mt-0.5">{order.deliveryAddress}</p>
                  </td>
                  <td className="px-4 py-4 text-xs text-[#5C6167]">
                    {order.items.map((item) => (
                      <div key={item.id}>
                        {item.quantity}× {item.productName} ({item.selectedCapacity})
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-[#17191C] tabular-nums whitespace-nowrap">
                    {formatKES(order.totalAmount)}
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={order.status}
                      aria-label={`Status for order ${order.orderNumber}`}
                      onChange={(e) =>
                        handleOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="bg-[#F8F7F4] border border-[#D4CFC5] px-2.5 py-1.5 text-xs font-medium text-[#17191C]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="mt-6 space-y-8">
          <form
            onSubmit={handleCreateProduct}
            className="bg-white border border-[#E2DED6] p-6"
          >
            <h2 className="font-display text-base font-bold text-[#17191C] mb-4">
              Add New Product
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                required
                placeholder="Product name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              />
              <select
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(Number(e.target.value))}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              >
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min={100}
                placeholder="Price (KES)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={0}
                placeholder="Stock"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Capacity (e.g. 750ml)"
                value={newCapacity}
                onChange={(e) => setNewCapacity(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Colour"
                value={newColour}
                onChange={(e) => setNewColour(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Short description"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="bg-[#F8F7F4] border border-[#D4CFC5] px-3 py-2 text-sm lg:col-span-2"
              />
            </div>
            <button
              type="submit"
              className="mt-4 px-5 py-2.5 bg-[#1A4B4B] text-white text-xs font-medium hover:bg-[#123636]"
            >
              Create Product
            </button>
          </form>

          <div className="overflow-x-auto bg-white border border-[#E2DED6]">
            <table className="w-full text-left text-sm min-w-[680px]">
              <thead className="bg-[#EFECE6] text-xs font-semibold text-[#17191C]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-center">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {data.products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3.5 font-medium text-[#17191C]">
                      {p.name}
                      <span className="block text-xs font-normal text-[#787D84]">
                        {p.capacity} · {p.colour}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5C6167]">
                      {p.categoryName}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[#17191C]">
                      {formatKES(p.price)}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(p.id, -1, p.availableStock)}
                          className="w-7 h-7 border border-[#D4CFC5] text-xs hover:bg-[#EFECE6]"
                          aria-label={`Decrease stock for ${p.name}`}
                        >
                          −
                        </button>
                        <span className="w-8 text-center tabular-nums text-xs font-semibold">
                          {p.availableStock}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleStockUpdate(p.id, 5, p.availableStock)}
                          className="px-2 h-7 border border-[#D4CFC5] text-xs hover:bg-[#EFECE6]"
                          aria-label={`Add 5 stock for ${p.name}`}
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="inline-flex items-center gap-1 text-xs text-[#8F3B32] hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Enquiries Tab */}
      {tab === 'messages' && (
        <div className="mt-6 bg-white border border-[#E2DED6] divide-y divide-[#EFECE6]">
          {data.contacts.length === 0 ? (
            <p className="p-8 text-sm text-[#5C6167] text-center">
              No customer enquiries received yet.
            </p>
          ) : (
            data.contacts.map((msg) => (
              <div key={msg.id} className="p-6">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#5C6167]">
                  <span className="font-semibold text-[#17191C]">{msg.subject}</span>
                  <span>{formatShortDate(msg.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm text-[#17191C] leading-relaxed">
                  {msg.message}
                </p>
                <p className="mt-3 text-xs text-[#5C6167]">
                  {msg.name} · {msg.email}
                  {msg.phone ? ` · ${msg.phone}` : ''}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
