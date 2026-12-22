import type { Product } from '../types';
import { formatKES } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onViewDetails: (slug: string) => void;
  onAddToCart: (product: Product) => void;
  adding?: boolean;
}

export function ProductCard({
  product,
  onViewDetails,
  onAddToCart,
  adding = false,
}: ProductCardProps) {
  const outOfStock = !product.isAvailable || product.availableStock <= 0;

  return (
    <article className="group flex flex-col h-full transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onViewDetails(product.slug)}
        className="block w-full aspect-[4/3] bg-[#EFECE6] overflow-hidden text-left focus-visible:outline-offset-2"
        aria-label={`View details for ${product.name}`}
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-col flex-1 pt-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#5C6167] mb-1.5">
          <span className="truncate">{product.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap shrink-0">{product.capacity}</span>
          {outOfStock ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap shrink-0 text-[#8F3B32] font-medium">
                Out of stock
              </span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onViewDetails(product.slug)}
          className="text-left font-display text-base font-semibold text-[#17191C] hover:text-[#1A4B4B] transition-colors leading-snug"
        >
          {product.name}
        </button>

        <p className="mt-1.5 text-sm text-[#5C6167] leading-relaxed line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-3 border-t border-[#E2DED6] flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold text-[#17191C] tabular-nums whitespace-nowrap shrink-0">
            {formatKES(product.price)}
          </span>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onViewDetails(product.slug)}
              className="text-xs font-medium text-[#5C6167] hover:text-[#17191C] underline-offset-4 hover:underline whitespace-nowrap shrink-0 py-1.5"
            >
              View Details
            </button>
            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={() => onAddToCart(product)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                outOfStock
                  ? 'bg-[#E2DED6] text-[#787D84] cursor-not-allowed'
                  : 'bg-[#1A4B4B] text-white hover:bg-[#123636] active:bg-[#0D2A2A]'
              }`}
            >
              {outOfStock ? 'Sold Out' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
