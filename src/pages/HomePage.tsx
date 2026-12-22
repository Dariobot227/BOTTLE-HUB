import { useState, FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Category, PageRoute, Product } from '../types';
import { STORE_IMAGES } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  categories: Category[];
  featuredProducts: Product[];
  bestsellerProducts: Product[];
  addingProductId: string | null;
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (slug: string) => void;
  onViewProduct: (slug: string) => void;
  onAddToCart: (product: Product) => void;
}

const SAMPLE_TESTIMONIALS = [
  {
    name: 'Mercy Njeri',
    role: 'Architect · Westlands (Sample Review)',
    quote:
      'I carry the Rift Vacuum Flask 750ml between site visits and the studio. Water stays noticeably cold all afternoon without leaving condensation inside my bag.',
  },
  {
    name: 'David Kiprop',
    role: 'Fitness Coach · Kilimani (Sample Review)',
    quote:
      'The Highland 1L bottle handles daily gym sessions without leaking or retaining odours. Paying Cash on Delivery made ordering straightforward.',
  },
  {
    name: 'Amina Hassan',
    role: 'Product Manager · Lavington (Sample Review)',
    quote:
      'Clean design, fair KES pricing, and the warm sand tumbler fits my car cup holder properly. Easily my most used desk essential.',
  },
];

export function HomePage({
  categories,
  featuredProducts,
  bestsellerProducts,
  addingProductId,
  onNavigate,
  onSelectCategory,
  onViewProduct,
  onAddToCart,
}: HomePageProps) {
  const [email, setEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    setNewsletterMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNewsletterMsg({ type: 'error', text: data.error || 'Subscription failed.' });
      } else {
        setNewsletterMsg({ type: 'success', text: data.message });
        setEmail('');
      }
    } catch {
      setNewsletterMsg({
        type: 'error',
        text: 'Could not reach the server. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-8 md:pt-12 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center py-4 lg:py-8">
            <p className="text-xs font-medium text-[#5C6167] tracking-[0.06em] mb-4">
              Everyday Hydration · Nairobi, Kenya
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#17191C]">
              Hydrate Better. Live Better.
            </h1>
            <p className="mt-5 text-[16px] leading-relaxed text-[#5C6167] max-w-[44ch]">
              Discover quality bottles designed for everyday hydration, travel,
              fitness and adventure. Built from BPA-free stainless steel and
              borosilicate glass.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#1A4B4B] text-white text-sm font-medium tracking-[0.03em] hover:bg-[#123636] transition-colors min-h-[46px]"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-4 py-3 text-sm font-medium text-[#17191C] underline underline-offset-4 decoration-[#C5BFB3] hover:decoration-[#1A4B4B] transition-colors"
              >
                Our Story
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="w-full h-full min-h-[300px] aspect-[4/3] bg-[#EFECE6] overflow-hidden">
              <SafeImage
                src={STORE_IMAGES.hero}
                alt="Minimalist matte insulated water bottles in alpine teal, warm sand, and charcoal on stone plinth"
                fallbackLabel="Bottle Hub Collection"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width quiet service guarantees row */}
        <div className="mt-10 pt-6 border-t border-[#E2DED6] grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="font-semibold text-[#17191C]">Free Local Delivery</p>
            <p className="mt-0.5 text-xs text-[#5C6167]">Orders above KES 4,500</p>
          </div>
          <div>
            <p className="font-semibold text-[#17191C]">Cash on Delivery</p>
            <p className="mt-0.5 text-xs text-[#5C6167]">Pay easily when your order arrives</p>
          </div>
          <div>
            <p className="font-semibold text-[#17191C]">24h Cold · 12h Hot</p>
            <p className="mt-0.5 text-xs text-[#5C6167]">Double-wall vacuum insulation</p>
          </div>
          <div>
            <p className="font-semibold text-[#17191C]">BPA-Free Materials</p>
            <p className="mt-0.5 text-xs text-[#5C6167]">18/8 steel &amp; borosilicate glass</p>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#E2DED6]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#17191C]">
              Featured Collection
            </h2>
            <p className="mt-2 text-sm text-[#5C6167]">
              Clean, dependable vessels tailored for desk, gym, and weekend travel.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-sm font-medium text-[#1A4B4B] hover:text-[#123636] underline underline-offset-4 whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View All Bottles
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {featuredProducts.slice(0, 3).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              adding={addingProductId === product.id}
              onViewDetails={onViewProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#E2DED6]">
        <div className="mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#17191C]">
            Shop by Category
          </h2>
          <p className="mt-2 text-sm text-[#5C6167]">
            Choose the lid style, capacity, and finish built for your routine.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className="group text-left flex flex-col focus-visible:outline-offset-2"
            >
              <div className="w-full aspect-[4/3] bg-[#EFECE6] overflow-hidden">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  fallbackLabel={cat.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="pt-3.5 flex items-baseline justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#17191C] group-hover:text-[#1A4B4B] transition-colors">
                  {cat.name}
                </h3>
                {cat.productCount !== undefined && (
                  <span className="text-xs text-[#5C6167] tabular-nums">
                    {cat.productCount} items
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Best Sellers + Editorial About Split */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#E2DED6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 bg-[#EFECE6] overflow-hidden aspect-[16/9] lg:aspect-auto">
            <SafeImage
              src={STORE_IMAGES.about}
              alt="Matte deep teal bottle beside a glass tumbler on a sunlit oak table"
              fallbackLabel="Built to Replace Single-Use Plastic"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#5C6167] tracking-[0.06em] mb-3">
              About Bottle Hub
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-[-0.02em] text-[#17191C]">
              Refill Once, Carry Everywhere
            </h2>
            <p className="mt-4 text-[15px] text-[#5C6167] leading-relaxed">
              We started Bottle Hub to make durable, understated hydration bottles
              accessible without inflated markups. Every model in our catalog is
              selected for leak-proof seals, clean materials, and repairable lids
              you can rely on season after season.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-[#17191C]">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="font-medium underline underline-offset-4 decoration-[#1A4B4B] hover:text-[#1A4B4B] transition-colors"
              >
                Read About Us
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="font-medium text-[#5C6167] hover:text-[#17191C] underline underline-offset-4 decoration-[#C5BFB3] transition-colors"
              >
                Explore Best Sellers ({bestsellerProducts.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials (Sample Content) */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 border-t border-[#E2DED6]">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#17191C]">
            Customer Notes
          </h2>
          <p className="text-xs text-[#787D84]">Sample customer reviews for storefront preview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {SAMPLE_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="flex flex-col justify-between pb-2 border-b border-[#E2DED6] md:border-b-0"
            >
              <p className="text-[15px] text-[#17191C] leading-relaxed">
                “{item.quote}”
              </p>
              <footer className="mt-5 pt-4 border-t border-[#E2DED6]">
                <p className="text-sm font-semibold text-[#17191C]">{item.name}</p>
                <p className="text-xs text-[#5C6167] mt-0.5">{item.role}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter Strip */}
      <section className="max-w-[1200px] mx-auto px-5 md:px-8 pt-6 pb-4">
        <div className="bg-[#EFECE6] px-6 py-10 md:px-12 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6">
            <h2 className="font-display text-xl md:text-2xl font-bold text-[#17191C]">
              Restock &amp; New Colour Alerts
            </h2>
            <p className="mt-1.5 text-sm text-[#5C6167]">
              Receive occasional updates when new bottle sizes and seasonal finishes arrive.
            </p>
          </div>
          <div className="lg:col-span-6">
            <form
              onSubmit={handleNewsletter}
              className="flex flex-col sm:flex-row gap-3"
              noValidate
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 bg-white border border-[#D4CFC5] px-4 py-3 text-sm text-[#17191C] placeholder:text-[#787D84] min-h-[44px]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                {submitting ? 'Subscribing...' : 'Subscribe'}
              </button>
            </form>
            {newsletterMsg && (
              <p
                role="status"
                className={`mt-2.5 text-xs font-medium ${
                  newsletterMsg.type === 'success' ? 'text-[#1A4B4B]' : 'text-[#8F3B32]'
                }`}
              >
                {newsletterMsg.text}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
