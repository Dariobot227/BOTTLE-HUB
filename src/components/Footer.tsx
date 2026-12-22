import type { PageRoute } from '../types';
import { STORE_CONTACT } from '../utils/format';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (slug: string) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  return (
    <footer className="bg-[#17191C] text-[#E6E3DD] mt-20">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-display text-base font-bold tracking-[0.08em] text-white">
            BOTTLE HUB
          </p>
          <p className="mt-3 text-sm text-[#B7B9BC] leading-relaxed max-w-[260px]">
            Thoughtfully designed reusable bottles for daily hydration, work commutes,
            workouts, and outdoor adventures across Kenya.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
          <ul className="space-y-2.5 text-sm text-[#B7B9BC]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white transition-colors"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="hover:text-white transition-colors"
              >
                Shop All Bottles
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-white transition-colors"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white transition-colors"
              >
                Contact
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Categories</h3>
          <ul className="space-y-2.5 text-sm text-[#B7B9BC]">
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('insulated-flasks')}
                className="hover:text-white transition-colors"
              >
                Insulated Flasks
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('sport-fitness')}
                className="hover:text-white transition-colors"
              >
                Sport &amp; Fitness
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('travel-tumblers')}
                className="hover:text-white transition-colors"
              >
                Travel Tumblers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('glass-everyday')}
                className="hover:text-white transition-colors"
              >
                Glass &amp; Everyday
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
          <ul className="space-y-2.5 text-sm text-[#B7B9BC]">
            <li>{STORE_CONTACT.phone}</li>
            <li>{STORE_CONTACT.email}</li>
            <li className="leading-relaxed">{STORE_CONTACT.location}</li>
            <li>
              <a
                href={STORE_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8FC6C3] hover:text-white underline underline-offset-4 transition-colors"
              >
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#9EA1A6]">
          <p>© {new Date().getFullYear()} Bottle Hub. Cash on Delivery available across Nairobi and selected towns.</p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Store Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
