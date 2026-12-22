import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PageRoute } from '../types';

interface HeaderProps {
  currentPage: PageRoute;
  cartCount: number;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

export function Header({ currentPage, cartCount, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E2DED6]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-[17px] font-bold tracking-[0.08em] text-[#17191C] whitespace-nowrap shrink-0 hover:text-[#1A4B4B] transition-colors"
        >
          BOTTLE HUB
        </button>

        {/* Zone 2: Primary navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.route ||
              (item.route === 'shop' && currentPage === 'product');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  active
                    ? 'text-[#17191C] border-[#1A4B4B]'
                    : 'text-[#5C6167] border-transparent hover:text-[#17191C] hover:border-[#C5BFB3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Cart) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('cart')}
            aria-label={`Shopping cart with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1A4B4B] text-white hover:bg-[#123636] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#17191C] border border-[#E2DED6] bg-white hover:bg-[#EFECE6] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#FFFFFF] border-t border-[#E2DED6] px-5 py-3 flex flex-col"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`text-left py-3 text-sm font-medium border-b border-[#EFECE6] last:border-b-0 ${
                  active ? 'text-[#1A4B4B]' : 'text-[#17191C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
