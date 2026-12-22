import { STORE_IMAGES } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onShopNow: () => void;
}

export function AboutPage({ onShopNow }: AboutPageProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16">
      <div className="max-w-[720px]">
        <p className="text-xs font-medium text-[#5C6167] tracking-[0.06em] mb-3">
          About Us
        </p>
        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-[-0.025em] leading-[1.1] text-[#17191C]">
          Everyday hydration made simple, durable, and reusable.
        </h1>
        <p className="mt-6 text-[16px] text-[#5C6167] leading-relaxed">
          Bottle Hub is a small independent bottle storefront based in Nairobi. We
          curate dependable stainless steel flasks, insulated sport bottles, travel
          tumblers, and borosilicate glass bottles built to replace single-use plastic
          without unnecessary gimmicks.
        </p>
      </div>

      <div className="mt-12 aspect-[16/9] bg-[#EFECE6] overflow-hidden">
        <SafeImage
          src={STORE_IMAGES.about}
          alt="Bottle Hub minimalist hydration collection beside natural window light"
          fallbackLabel="Bottle Hub Studio"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="mt-14 pt-10 border-t border-[#E2DED6] grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#17191C]">
            01. Safe Materials
          </h2>
          <p className="mt-2.5 text-sm text-[#5C6167] leading-relaxed">
            Every bottle uses food-grade 18/8 stainless steel or thick borosilicate
            glass, completely free of BPA, phthalates, and metallic aftertaste.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-[#17191C]">
            02. Built for Longevity
          </h2>
          <p className="mt-2.5 text-sm text-[#5C6167] leading-relaxed">
            We focus on clean matte powder coatings, tight silicone gaskets, and sturdy
            carry caps designed to survive daily commuting and outdoor workouts.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg font-semibold text-[#17191C]">
            03. Honest Local Service
          </h2>
          <p className="mt-2.5 text-sm text-[#5C6167] leading-relaxed">
            Fair pricing in Kenyan Shillings, transparent stock counts, and simple Cash
            on Delivery dispatch directly from our Westlands stockroom.
          </p>
        </div>
      </div>

      <div className="mt-14 pt-10 border-t border-[#E2DED6] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#17191C]">
            Ready to switch to a better bottle?
          </h2>
          <p className="mt-1 text-sm text-[#5C6167]">
            Explore our core collection in four practical silhouettes.
          </p>
        </div>
        <button
          type="button"
          onClick={onShopNow}
          className="px-7 py-3.5 bg-[#1A4B4B] text-white text-sm font-medium hover:bg-[#123636] whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Shop Collection
        </button>
      </div>
    </div>
  );
}
