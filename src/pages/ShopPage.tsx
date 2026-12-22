import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  categories: Category[];
  initialCategory: string;
  addingProductId: number | null;
  onViewProduct: (slug: string) => void;
  onAddToCart: (product: Product) => void;
}

export function ShopPage({
  categories,
  initialCategory,
  addingProductId,
  onViewProduct,
  onAddToCart,
}: ShopPageProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || 'all');
  const [search, setSearch] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'all') params.set('category', selectedCategory);
        if (search.trim()) params.set('search', search.trim());
        if (priceRange === 'under-2000') {
          params.set('maxPrice', '2000');
        } else if (priceRange === '2000-2800') {
          params.set('minPrice', '2000');
          params.set('maxPrice', '2800');
        } else if (priceRange === 'over-2800') {
          params.set('minPrice', '2800');
        }
        if (inStockOnly) params.set('inStock', 'true');
        if (sort) params.set('sort', sort);

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Could not load products.');
        const data = await res.json();
        setProducts(data.products || []);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Unable to load the catalog right now. Please refresh.');
        }
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [selectedCategory, search, priceRange, inStockOnly, sort]);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearch('');
    setPriceRange('all');
    setInStockOnly(false);
    setSort('featured');
  };

  const hasFilters =
    selectedCategory !== 'all' || search.trim() !== '' || priceRange !== 'all' || inStockOnly;

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-10 md:py-14">
      <div className="pb-8 border-b border-[#E2DED6] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-[-0.025em] text-[#17191C]">
            Shop All Bottles
          </h1>
          <p className="mt-2 text-sm text-[#5C6167]">
            Filter by category, KES price range, or availability to find your everyday bottle.
          </p>
        </div>
        <p className="text-xs text-[#5C6167] tabular-nums">
          {loading ? 'Loading catalog...' : `${products.length} product(s) shown`}
        </p>
      </div>

      {/* Category Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border min-h-[38px] ${
            selectedCategory === 'all'
              ? 'bg-[#1A4B4B] text-white border-[#1A4B4B]'
              : 'bg-white text-[#5C6167] border-[#E2DED6] hover:text-[#17191C] hover:border-[#C5BFB3]'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border min-h-[38px] ${
              selectedCategory === cat.slug
                ? 'bg-[#1A4B4B] text-white border-[#1A4B4B]'
                : 'bg-white text-[#5C6167] border-[#E2DED6] hover:text-[#17191C] hover:border-[#C5BFB3]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Controls Toolbar */}
      <div className="mt-5 pb-8 border-b border-[#E2DED6] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 relative">
          <Search
            className="w-4 h-4 text-[#787D84] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bottles by name, material, or colour..."
            aria-label="Search bottles"
            className="w-full bg-white border border-[#D4CFC5] pl-10 pr-9 py-2.5 text-sm text-[#17191C] placeholder:text-[#787D84] min-h-[42px]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#787D84] hover:text-[#17191C]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="price-filter" className="sr-only">
            Price range
          </label>
          <select
            id="price-filter"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="w-full bg-white border border-[#D4CFC5] px-3 py-2.5 text-sm text-[#17191C] min-h-[42px]"
          >
            <option value="all">All Prices</option>
            <option value="under-2000">Under KES 2,000</option>
            <option value="2000-2800">KES 2,000 – 2,800</option>
            <option value="over-2800">Above KES 2,800</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="sort-filter" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-filter"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full bg-white border border-[#D4CFC5] px-3 py-2.5 text-sm text-[#17191C] min-h-[42px]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>

        <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-[#17191C] cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#1A4B4B]"
            />
            <span>In stock only</span>
          </label>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#1A4B4B] underline underline-offset-4 whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {error ? (
        <div className="py-16 text-center">
          <p className="text-sm text-[#8F3B32]">{error}</p>
        </div>
      ) : loading ? (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse">
              <div className="aspect-[4/3] bg-[#EFECE6]" />
              <div className="h-3 w-24 bg-[#EFECE6] mt-4" />
              <div className="h-5 w-48 bg-[#EFECE6] mt-2" />
              <div className="h-4 w-full bg-[#EFECE6] mt-2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="font-display text-xl font-semibold text-[#17191C]">
            No bottles match your filters
          </h2>
          <p className="mt-2 text-sm text-[#5C6167]">
            Try clearing your search term or widening the price range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 px-6 py-2.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              adding={addingProductId === product.id}
              onViewDetails={onViewProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </div>
  );
}
