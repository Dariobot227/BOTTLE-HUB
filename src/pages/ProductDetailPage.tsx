import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import type { Product } from '../types';
import { formatKES } from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  slug: string;
  addingProductId: number | null;
  onBackToShop: () => void;
  onViewProduct: (slug: string) => void;
  onAddToCart: (
    product: Product,
    options?: { quantity: number; colour: string; capacity: string }
  ) => Promise<void>;
}

export function ProductDetailPage({
  slug,
  addingProductId,
  onBackToShop,
  onViewProduct,
  onAddToCart,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedColour, setSelectedColour] = useState('');
  const [selectedCapacity, setSelectedCapacity] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetch(`/api/products/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setProduct(data.product);
        setRelated(data.related || []);
        setSelectedColour(data.product.colour);
        setSelectedCapacity(data.product.capacity);
        setQuantity(1);
      })
      .catch(() => {
        if (!cancelled) setError('We could not find that bottle.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 animate-pulse">
        <div className="h-4 w-32 bg-[#EFECE6] mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 aspect-[4/3] bg-[#EFECE6]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-8 w-3/4 bg-[#EFECE6]" />
            <div className="h-6 w-1/3 bg-[#EFECE6]" />
            <div className="h-24 w-full bg-[#EFECE6]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#17191C]">
          Product Not Found
        </h1>
        <p className="mt-2 text-sm text-[#5C6167]">{error}</p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636]"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const outOfStock = !product.isAvailable || product.availableStock <= 0;

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-8 md:py-12">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm text-[#5C6167] hover:text-[#17191C] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Shop</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 bg-[#EFECE6] aspect-[4/3] overflow-hidden">
          <SafeImage
            src={product.image}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <p className="text-xs font-medium text-[#5C6167] tracking-[0.04em]">
            {product.categoryName}
            <span className="mx-2" aria-hidden="true">·</span>
            <span className={outOfStock ? 'text-[#8F3B32]' : 'text-[#1A4B4B]'}>
              {outOfStock
                ? 'Currently Out of Stock'
                : `${product.availableStock} in stock`}
            </span>
          </p>

          <h1 className="mt-2.5 font-display text-3xl font-bold tracking-[-0.02em] text-[#17191C]">
            {product.name}
          </h1>

          <p className="mt-3 font-display text-2xl font-semibold text-[#17191C] tabular-nums">
            {formatKES(product.price)}
          </p>

          <p className="mt-5 text-[15px] text-[#5C6167] leading-relaxed">
            {product.description}
          </p>

          {/* Colour Selector */}
          <div className="mt-7 pt-6 border-t border-[#E2DED6]">
            <p className="text-xs font-medium text-[#17191C] mb-3">
              Colour: <span className="text-[#5C6167] font-normal">{selectedColour}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {product.colours.map((c) => {
                const active = selectedColour === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColour(c.name)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border transition-colors min-h-[38px] ${
                      active
                        ? 'border-[#1A4B4B] bg-[#EBF1F0] text-[#17191C]'
                        : 'border-[#E2DED6] bg-white text-[#5C6167] hover:border-[#B5AFA4]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Capacity Selector */}
          <div className="mt-6">
            <p className="text-xs font-medium text-[#17191C] mb-3">
              Capacity: <span className="text-[#5C6167] font-normal">{selectedCapacity}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.capacities.map((cap) => {
                const active = selectedCapacity === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setSelectedCapacity(cap)}
                    className={`px-4 py-2 text-xs font-medium border transition-colors min-h-[38px] ${
                      active
                        ? 'border-[#1A4B4B] bg-[#1A4B4B] text-white'
                        : 'border-[#E2DED6] bg-white text-[#5C6167] hover:border-[#B5AFA4]'
                    }`}
                  >
                    {cap}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <div className="inline-flex items-center justify-between border border-[#D4CFC5] bg-white h-[48px] sm:w-[132px] shrink-0">
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-11 h-full flex items-center justify-center text-[#17191C] disabled:opacity-40 hover:bg-[#EFECE6]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-semibold tabular-nums" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                disabled={outOfStock || quantity >= product.availableStock}
                onClick={() =>
                  setQuantity((q) => Math.min(product.availableStock, q + 1))
                }
                aria-label="Increase quantity"
                className="w-11 h-full flex items-center justify-center text-[#17191C] disabled:opacity-40 hover:bg-[#EFECE6]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || addingProductId === product.id}
              onClick={() =>
                onAddToCart(product, {
                  quantity,
                  colour: selectedColour,
                  capacity: selectedCapacity,
                })
              }
              className={`flex-1 h-[48px] px-6 text-sm font-medium tracking-[0.02em] transition-colors ${
                outOfStock
                  ? 'bg-[#E2DED6] text-[#787D84] cursor-not-allowed'
                  : 'bg-[#1A4B4B] text-white hover:bg-[#123636]'
              }`}
            >
              {outOfStock
                ? 'Out of Stock'
                : addingProductId === product.id
                  ? 'Adding to Cart...'
                  : `Add to Cart — ${formatKES(product.price * quantity)}`}
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E2DED6] space-y-2 text-xs text-[#5C6167]">
            <p>Payment option: Cash on Delivery upon arrival.</p>
            <p>Free delivery in Nairobi on orders of KES 4,500 or more.</p>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E2DED6]">
          <h2 className="font-display text-2xl font-bold text-[#17191C] mb-8">
            More in {product.categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                adding={addingProductId === item.id}
                onViewDetails={onViewProduct}
                onAddToCart={(p) => onAddToCart(p)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
