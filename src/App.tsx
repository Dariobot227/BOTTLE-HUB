import { useCallback, useEffect, useState } from 'react';
import type { CartSummary, Category, Order, PageRoute, Product } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const EMPTY_CART: CartSummary = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  deliveryFee: 0,
  freeDeliveryThreshold: 4500,
  total: 0,
};

export default function App() {
  const [page, setPage] = useState<PageRoute>('home');
  const [activeProductSlug, setActiveProductSlug] = useState('');
  const [shopCategory, setShopCategory] = useState('all');
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);

  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [updatingCartKey, setUpdatingCartKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    isError?: boolean;
    showCartLink?: boolean;
  } | null>(null);

  const showToast = useCallback(
    (message: string, options?: { isError?: boolean; showCartLink?: boolean }) => {
      setToast({ message, ...options });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const loadCatalog = useCallback(async () => {
    const [catRes, prodRes] = await Promise.all([
      fetch('/api/categories'),
      fetch('/api/products'),
    ]);
    if (catRes.ok) {
      const data = await catRes.json();
      setCategories(data.categories || []);
    }
    if (prodRes.ok) {
      const data = await prodRes.json();
      setAllProducts(data.products || []);
    }
  }, []);

  const loadCart = useCallback(async () => {
    const res = await fetch('/api/cart');
    if (res.ok) {
      const data = await res.json();
      setCart(data.cart || EMPTY_CART);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
    loadCart();
  }, [loadCatalog, loadCart]);

  const navigate = useCallback((nextPage: PageRoute) => {
    setPage(nextPage);
    if (nextPage === 'shop') {
      setShopCategory('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCategory = useCallback((slug: string) => {
    setShopCategory(slug);
    setPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleViewProduct = useCallback((slug: string) => {
    setActiveProductSlug(slug);
    setPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddToCart = useCallback(
    async (
      product: Product,
      options?: { quantity: number; colour: string; capacity: string }
    ) => {
      setAddingProductId(product.id);
      try {
        const res = await fetch('/api/cart/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: product.id,
            quantity: options?.quantity || 1,
            colour: options?.colour || product.colour,
            capacity: options?.capacity || product.capacity,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Could not add item to cart.', { isError: true });
          return;
        }
        setCart(data.cart);
        showToast(`${product.name} added to cart.`, { showCartLink: true });
      } catch {
        showToast('Network error while adding to cart.', { isError: true });
      } finally {
        setAddingProductId(null);
      }
    },
    [showToast]
  );

  const handleUpdateCartQuantity = useCallback(
    async (key: string, quantity: number) => {
      setUpdatingCartKey(key);
      try {
        const res = await fetch(`/api/cart/items/${encodeURIComponent(key)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || 'Could not update quantity.', { isError: true });
          return;
        }
        setCart(data.cart);
      } finally {
        setUpdatingCartKey(null);
      }
    },
    [showToast]
  );

  const handleRemoveCartItem = useCallback(
    async (key: string) => {
      setUpdatingCartKey(key);
      try {
        const res = await fetch(`/api/cart/items/${encodeURIComponent(key)}`, {
          method: 'DELETE',
        });
        const data = await res.json();
        if (res.ok) {
          setCart(data.cart);
          showToast('Item removed from cart.');
        }
      } finally {
        setUpdatingCartKey(null);
      }
    },
    [showToast]
  );

  const handleOrderCreated = useCallback(
    (order: Order, nextCart: CartSummary) => {
      setLastOrder(order);
      setCart(nextCart);
      loadCatalog();
      setPage('order-success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [loadCatalog]
  );

  const featuredProducts = allProducts.filter((p) => p.isFeatured);
  const bestsellerProducts = allProducts.filter((p) => p.isBestseller);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#17191C]">
      <Header
        currentPage={page}
        cartCount={cart.itemCount}
        onNavigate={navigate}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomePage
            categories={categories}
            featuredProducts={featuredProducts.length > 0 ? featuredProducts : allProducts.slice(0, 3)}
            bestsellerProducts={bestsellerProducts}
            addingProductId={addingProductId}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => handleAddToCart(p)}
          />
        )}

        {page === 'shop' && (
          <ShopPage
            categories={categories}
            initialCategory={shopCategory}
            addingProductId={addingProductId}
            onViewProduct={handleViewProduct}
            onAddToCart={(p) => handleAddToCart(p)}
          />
        )}

        {page === 'product' && (
          <ProductDetailPage
            slug={activeProductSlug}
            addingProductId={addingProductId}
            onBackToShop={() => navigate('shop')}
            onViewProduct={handleViewProduct}
            onAddToCart={handleAddToCart}
          />
        )}

        {page === 'cart' && (
          <CartPage
            cart={cart}
            updatingKey={updatingCartKey}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onViewProduct={handleViewProduct}
            onContinueShopping={() => navigate('shop')}
            onProceedToCheckout={() => navigate('checkout')}
          />
        )}

        {page === 'checkout' && (
          <CheckoutPage
            cart={cart}
            onBackToCart={() => navigate('cart')}
            onOrderCreated={handleOrderCreated}
          />
        )}

        {page === 'order-success' && lastOrder && (
          <OrderSuccessPage
            order={lastOrder}
            onContinueShopping={() => navigate('shop')}
            onGoHome={() => navigate('home')}
          />
        )}

        {page === 'about' && <AboutPage onShopNow={() => navigate('shop')} />}

        {page === 'contact' && <ContactPage />}

        {page === 'admin' && <AdminPage onCatalogChanged={loadCatalog} />}
      </main>

      <Footer onNavigate={navigate} onSelectCategory={handleSelectCategory} />

      {/* Subtle Action Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 shadow-lg border flex items-center gap-4 text-sm ${
            toast.isError
              ? 'bg-[#8F3B32] text-white border-[#742D26]'
              : 'bg-[#17191C] text-white border-white/10'
          }`}
        >
          <span>{toast.message}</span>
          {toast.showCartLink && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                navigate('cart');
              }}
              className="text-xs font-semibold text-[#8FC6C3] underline underline-offset-4 hover:text-white whitespace-nowrap shrink-0"
            >
              View Cart
            </button>
          )}
        </div>
      )}
    </div>
  );
}
