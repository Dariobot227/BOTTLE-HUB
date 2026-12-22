import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  CartItem,
  CartSummary,
  Category,
  ContactSubmission,
  Order,
  OrderItem,
  OrderStatus,
  Product,
} from './src/types';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'store.json');
const FREE_DELIVERY_THRESHOLD = 4500;
const FLAT_DELIVERY_FEE = 250;

const IMAGES = {
  hero: '/src/assets/images/hero_bottles_editorial_1797940026782.jpg',
  flask: '/src/assets/images/product_insulated_flask_1797940026202.jpg',
  sport: '/src/assets/images/product_sport_bottle_1797940026904.jpg',
  tumbler: '/src/assets/images/product_travel_tumbler_1797940026774.jpg',
  glass: '/src/assets/images/product_glass_bottle_1797940028662.jpg',
  about: '/src/assets/images/about_lifestyle_hydration_1797940029247.jpg',
};

interface RawCartEntry {
  key: string;
  productId: number;
  quantity: number;
  selectedColour: string;
  selectedCapacity: string;
}

interface StoreDatabase {
  categories: Category[];
  products: Omit<Product, 'categoryName' | 'categorySlug'>[];
  carts: Record<string, RawCartEntry[]>;
  orders: Order[];
  contacts: ContactSubmission[];
  newsletter: string[];
  nextProductId: number;
  nextOrderId: number;
  nextContactId: number;
}

function seedDatabase(): StoreDatabase {
  const categories: Category[] = [
    {
      id: 1,
      name: 'Insulated Flasks',
      slug: 'insulated-flasks',
      description: 'Double-wall vacuum stainless steel flasks engineered to keep water cold for 24 hours and tea or coffee hot for 12.',
      image: IMAGES.flask,
    },
    {
      id: 2,
      name: 'Sport & Fitness',
      slug: 'sport-fitness',
      description: 'Wide-mouth durable bottles with quick-sip carry lids built for gym sessions, trail runs, and daily training.',
      image: IMAGES.sport,
    },
    {
      id: 3,
      name: 'Travel Tumblers',
      slug: 'travel-tumblers',
      description: 'Cup-holder-friendly thermal tumblers with leak-proof flip lids made for commuting, desks, and weekend road trips.',
      image: IMAGES.tumbler,
    },
    {
      id: 4,
      name: 'Glass & Everyday',
      slug: 'glass-everyday',
      description: 'Pure borosilicate glass bottles wrapped in tactile silicone sleeves with natural bamboo lids for clean daily sipping.',
      image: IMAGES.glass,
    },
  ];

  const products: StoreDatabase['products'] = [
    {
      id: 1,
      categoryId: 1,
      name: 'Rift Vacuum Flask 750ml',
      slug: 'rift-vacuum-flask-750ml',
      shortDescription: 'Powder-coated stainless steel flask with brushed twist cap.',
      description:
        'Crafted from food-grade 18/8 stainless steel, the Rift Vacuum Flask keeps drinks ice-cold for up to 24 hours or piping hot for 12 without condensation. Its slim silhouette fits neatly into backpacks and side pockets while the brushed steel cap provides a reliable, plastic-free seal.',
      price: 2450,
      image: IMAGES.flask,
      availableStock: 24,
      capacity: '750ml',
      capacities: ['500ml', '750ml', '1L'],
      colour: 'Alpine Teal',
      colours: [
        { name: 'Alpine Teal', hex: '#1A4B4B' },
        { name: 'Warm Sand', hex: '#CBBBA3' },
        { name: 'Slate Charcoal', hex: '#2B2F34' },
      ],
      isFeatured: true,
      isBestseller: true,
      isAvailable: true,
      createdAt: '2026-10-01T08:00:00Z',
    },
    {
      id: 2,
      categoryId: 2,
      name: 'Highland Sport Bottle 1L',
      slug: 'highland-sport-bottle-1l',
      shortDescription: 'Wide-mouth insulated training bottle with carry-loop spout lid.',
      description:
        'Built for demanding workouts and long hikes, the Highland Sport Bottle pairs a generous 1-litre capacity with a rugged powder-coated grip. The wide mouth makes adding ice cubes and cleaning effortless, and the ergonomic carry loop attaches cleanly to gym bags or packs.',
      price: 2950,
      image: IMAGES.sport,
      availableStock: 18,
      capacity: '1L',
      capacities: ['750ml', '1L', '1.2L'],
      colour: 'Slate Charcoal',
      colours: [
        { name: 'Slate Charcoal', hex: '#2B2F34' },
        { name: 'Alpine Teal', hex: '#1A4B4B' },
      ],
      isFeatured: true,
      isBestseller: true,
      isAvailable: true,
      createdAt: '2026-10-04T09:30:00Z',
    },
    {
      id: 3,
      categoryId: 3,
      name: 'Commute Travel Tumbler 500ml',
      slug: 'commute-travel-tumbler-500ml',
      shortDescription: 'Leak-proof matte tumbler sized for standard car cup holders.',
      description:
        'Designed for Nairobi mornings and unhurried desk hours, the Commute Travel Tumbler locks in heat without risking spills in your bag. The low-profile flip lid opens smoothly with one hand, while the tapered base seats firmly in vehicle cup holders.',
      price: 1850,
      image: IMAGES.tumbler,
      availableStock: 31,
      capacity: '500ml',
      capacities: ['350ml', '500ml'],
      colour: 'Warm Sand',
      colours: [
        { name: 'Warm Sand', hex: '#CBBBA3' },
        { name: 'Slate Charcoal', hex: '#2B2F34' },
        { name: 'Stone White', hex: '#E5E2DC' },
      ],
      isFeatured: true,
      isBestseller: true,
      isAvailable: true,
      createdAt: '2026-10-06T11:15:00Z',
    },
    {
      id: 4,
      categoryId: 4,
      name: 'Pure Glass Sleeve Bottle 600ml',
      slug: 'pure-glass-sleeve-bottle-600ml',
      shortDescription: 'Borosilicate glass bottle with sage silicone grip and bamboo cap.',
      description:
        'For purists who prefer crisp, untainted flavour, our borosilicate glass bottle resists odours, stains, and thermal shock. A thick, removable sage-olive silicone sleeve cushions daily bumps, topped with a sustainably sourced bamboo lid and stainless interior seal.',
      price: 1650,
      image: IMAGES.glass,
      availableStock: 14,
      capacity: '600ml',
      capacities: ['500ml', '600ml', '750ml'],
      colour: 'Sage Olive',
      colours: [
        { name: 'Sage Olive', hex: '#7C8568' },
        { name: 'Warm Sand', hex: '#CBBBA3' },
      ],
      isFeatured: true,
      isBestseller: false,
      isAvailable: true,
      createdAt: '2026-10-09T14:20:00Z',
    },
    {
      id: 5,
      categoryId: 1,
      name: 'Meridian Slim Flask 500ml',
      slug: 'meridian-slim-flask-500ml',
      shortDescription: 'Lightweight everyday thermal flask engineered for compact totes.',
      description:
        'Trim, quiet, and balanced in the hand, the Meridian Slim Flask is tailored for office commutes and light travel. Double-wall vacuum insulation keeps chilled citrus water refreshing through afternoon meetings and maintains zero outer sweat.',
      price: 2100,
      image: IMAGES.flask,
      availableStock: 9,
      capacity: '500ml',
      capacities: ['350ml', '500ml'],
      colour: 'Alpine Teal',
      colours: [
        { name: 'Alpine Teal', hex: '#1A4B4B' },
        { name: 'Warm Sand', hex: '#CBBBA3' },
      ],
      isFeatured: false,
      isBestseller: true,
      isAvailable: true,
      createdAt: '2026-10-12T08:00:00Z',
    },
    {
      id: 6,
      categoryId: 2,
      name: 'Trailhead Wide-Mouth 1.2L',
      slug: 'trailhead-wide-mouth-1-2l',
      shortDescription: 'High-capacity insulated expedition bottle for outdoor adventures.',
      description:
        'Whether heading out to Karura Forest or packing for a weekend upcountry drive, the Trailhead 1.2L stores generous hydration in a durable matte finish built to shrug off scuffs. Wide threads guarantee fast refills and drip-free pouring.',
      price: 3450,
      image: IMAGES.sport,
      availableStock: 7,
      capacity: '1.2L',
      capacities: ['1L', '1.2L'],
      colour: 'Slate Charcoal',
      colours: [
        { name: 'Slate Charcoal', hex: '#2B2F34' },
        { name: 'Alpine Teal', hex: '#1A4B4B' },
      ],
      isFeatured: false,
      isBestseller: false,
      isAvailable: true,
      createdAt: '2026-10-14T10:45:00Z',
    },
    {
      id: 7,
      categoryId: 3,
      name: 'Studio Desk Tumbler 350ml',
      slug: 'studio-desk-tumbler-350ml',
      shortDescription: 'Compact insulated mug designed for specialty coffee and loose-leaf tea.',
      description:
        'Keep your morning brew warm without scorched edges. The Studio Desk Tumbler features a smooth interior rim for comfortable sipping with or without the lid, and a non-slip base that rests quietly beside your laptop.',
      price: 1550,
      image: IMAGES.tumbler,
      availableStock: 22,
      capacity: '350ml',
      capacities: ['350ml', '500ml'],
      colour: 'Warm Sand',
      colours: [
        { name: 'Warm Sand', hex: '#CBBBA3' },
        { name: 'Stone White', hex: '#E5E2DC' },
      ],
      isFeatured: false,
      isBestseller: false,
      isAvailable: true,
      createdAt: '2026-10-17T15:00:00Z',
    },
    {
      id: 8,
      categoryId: 4,
      name: 'Atelier Table Carafe Bottle 750ml',
      slug: 'atelier-table-carafe-750ml',
      shortDescription: 'Generous glass bottle tailored for home desks and shared tables.',
      description:
        'Bring calm clarity to your workspace or dining table. Thick-walled borosilicate glass pairs with a minimalist sleeve window so you can track daily hydration at a glance. Fully recyclable and 100% BPA-free.',
      price: 1950,
      image: IMAGES.glass,
      availableStock: 0,
      capacity: '750ml',
      capacities: ['600ml', '750ml'],
      colour: 'Sage Olive',
      colours: [{ name: 'Sage Olive', hex: '#7C8568' }],
      isFeatured: false,
      isBestseller: false,
      isAvailable: false,
      createdAt: '2026-10-19T12:15:00Z',
    },
  ];

  const sampleOrders: Order[] = [
    {
      id: 1001,
      orderNumber: 'BH-1001',
      customerName: 'Wanjiku Mwangi',
      phoneNumber: '+254 712 345 678',
      email: 'wanjiku.m@example.co.ke',
      deliveryLocation: 'Westlands, Nairobi',
      deliveryAddress: 'Ring Road Parklands, Apt 4B',
      instructions: 'Call reception upon arrival.',
      paymentMethod: 'Cash on Delivery',
      subtotalAmount: 4900,
      deliveryFee: 0,
      totalAmount: 4900,
      status: 'Delivered',
      createdAt: '2026-12-18T10:15:00Z',
      items: [
        {
          id: 1,
          productId: 1,
          productName: 'Rift Vacuum Flask 750ml',
          unitPrice: 2450,
          quantity: 2,
          selectedColour: 'Alpine Teal',
          selectedCapacity: '750ml',
          subtotal: 4900,
        },
      ],
    },
    {
      id: 1002,
      orderNumber: 'BH-1002',
      customerName: 'Brian Otieno',
      phoneNumber: '+254 720 881 204',
      email: 'brian.otieno@example.co.ke',
      deliveryLocation: 'Kilimani, Nairobi',
      deliveryAddress: 'Argwings Kodhek Rd, Suite 12',
      instructions: 'Deliver between 2pm and 5pm.',
      paymentMethod: 'Cash on Delivery',
      subtotalAmount: 2950,
      deliveryFee: 250,
      totalAmount: 3200,
      status: 'Confirmed',
      createdAt: '2026-12-21T14:40:00Z',
      items: [
        {
          id: 2,
          productId: 2,
          productName: 'Highland Sport Bottle 1L',
          unitPrice: 2950,
          quantity: 1,
          selectedColour: 'Slate Charcoal',
          selectedCapacity: '1L',
          subtotal: 2950,
        },
      ],
    },
  ];

  return {
    categories,
    products,
    carts: {},
    orders: sampleOrders,
    contacts: [],
    newsletter: [],
    nextProductId: 9,
    nextOrderId: 1003,
    nextContactId: 1,
  };
}

function loadDatabase(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    const fallback = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let db: StoreDatabase = loadDatabase();

function saveDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function enrichProduct(p: StoreDatabase['products'][number]): Product {
  const cat = db.categories.find((c) => c.id === p.categoryId);
  return {
    ...p,
    categoryName: cat?.name || 'Bottles',
    categorySlug: cat?.slug || 'bottles',
  };
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    result[key] = decodeURIComponent(val);
  }
  return result;
}

function getOrCreateSessionId(req: Request, res: Response): string {
  const cookies = parseCookies(req.headers.cookie);
  let sid = cookies['bh_sid'];
  if (!sid || sid.length < 16) {
    sid = crypto.randomBytes(20).toString('hex');
    res.setHeader(
      'Set-Cookie',
      `bh_sid=${encodeURIComponent(sid)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
    );
  }
  return sid;
}

function buildCartSummary(sessionId: string): CartSummary {
  const entries = db.carts[sessionId] || [];
  const validEntries: RawCartEntry[] = [];
  const items: CartItem[] = [];

  for (const entry of entries) {
    const prod = db.products.find((p) => p.id === entry.productId);
    if (!prod || !prod.isAvailable || prod.availableStock <= 0) continue;
    const safeQty = Math.max(1, Math.min(entry.quantity, prod.availableStock));
    validEntries.push({ ...entry, quantity: safeQty });
    items.push({
      key: entry.key,
      productId: prod.id,
      slug: prod.slug,
      name: prod.name,
      image: prod.image,
      unitPrice: prod.price,
      quantity: safeQty,
      selectedColour: entry.selectedColour || prod.colour,
      selectedCapacity: entry.selectedCapacity || prod.capacity,
      availableStock: prod.availableStock,
      subtotal: prod.price * safeQty,
    });
  }

  // Keep persisted cart synchronized if items went out of stock
  if (validEntries.length !== entries.length) {
    db.carts[sessionId] = validEntries;
    saveDatabase();
  }

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FLAT_DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  return {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    total,
  };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- Storefront API ---

  app.get('/api/categories', (_req: Request, res: Response) => {
    const categories = db.categories.map((cat) => ({
      ...cat,
      productCount: db.products.filter((p) => p.categoryId === cat.id).length,
    }));
    res.json({ categories });
  });

  app.get('/api/products', (req: Request, res: Response) => {
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
    const inStockOnly = req.query.inStock === 'true';
    const featuredOnly = req.query.featured === 'true';
    const bestsellerOnly = req.query.bestseller === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

    let results = db.products.map(enrichProduct);

    if (categorySlug && categorySlug !== 'all') {
      results = results.filter((p) => p.categorySlug === categorySlug);
    }
    if (search) {
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.shortDescription.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.categoryName.toLowerCase().includes(search) ||
          p.colour.toLowerCase().includes(search)
      );
    }
    if (minPrice !== null && !Number.isNaN(minPrice)) {
      results = results.filter((p) => p.price >= minPrice);
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      results = results.filter((p) => p.price <= maxPrice);
    }
    if (inStockOnly) {
      results = results.filter((p) => p.isAvailable && p.availableStock > 0);
    }
    if (featuredOnly) {
      results = results.filter((p) => p.isFeatured);
    }
    if (bestsellerOnly) {
      results = results.filter((p) => p.isBestseller);
    }

    if (sort === 'price-asc') {
      results.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      results.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    } else {
      results.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.id - b.id);
    }

    res.json({ products: results });
  });

  app.get('/api/products/:slug', (req: Request, res: Response) => {
    const product = db.products.find((p) => p.slug === req.params.slug);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const related = db.products
      .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 3)
      .map(enrichProduct);
    res.json({ product: enrichProduct(product), related });
  });

  // --- Session Shopping Cart ---

  app.get('/api/cart', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    res.json({ cart: buildCartSummary(sid) });
  });

  app.post('/api/cart/items', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    const productId = Number(req.body?.productId);
    const quantity = Math.max(1, Math.min(50, Math.floor(Number(req.body?.quantity || 1))));
    const selectedColour =
      typeof req.body?.colour === 'string' ? req.body.colour.trim() : '';
    const selectedCapacity =
      typeof req.body?.capacity === 'string' ? req.body.capacity.trim() : '';

    const product = db.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    if (!product.isAvailable || product.availableStock <= 0) {
      res.status(400).json({ error: 'This product is currently out of stock.' });
      return;
    }

    const colour =
      selectedColour && product.colours.some((c) => c.name === selectedColour)
        ? selectedColour
        : product.colour;
    const capacity =
      selectedCapacity && product.capacities.includes(selectedCapacity)
        ? selectedCapacity
        : product.capacity;

    const key = `${product.id}__${slugify(colour)}__${slugify(capacity)}`;
    if (!db.carts[sid]) db.carts[sid] = [];
    const existing = db.carts[sid].find((item) => item.key === key);

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > product.availableStock) {
        res.status(400).json({
          error: `Only ${product.availableStock} unit(s) of ${product.name} are currently in stock.`,
        });
        return;
      }
      existing.quantity = nextQty;
    } else {
      if (quantity > product.availableStock) {
        res.status(400).json({
          error: `Only ${product.availableStock} unit(s) of ${product.name} are currently in stock.`,
        });
        return;
      }
      db.carts[sid].push({
        key,
        productId: product.id,
        quantity,
        selectedColour: colour,
        selectedCapacity: capacity,
      });
    }

    saveDatabase();
    res.json({ cart: buildCartSummary(sid), message: `${product.name} added to cart.` });
  });

  app.patch('/api/cart/items/:key', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    const key = req.params.key;
    const quantity = Math.floor(Number(req.body?.quantity));
    const list = db.carts[sid] || [];
    const entry = list.find((i) => i.key === key);
    if (!entry) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }
    if (quantity <= 0) {
      db.carts[sid] = list.filter((i) => i.key !== key);
    } else {
      const product = db.products.find((p) => p.id === entry.productId);
      if (!product || !product.isAvailable) {
        res.status(400).json({ error: 'This product is no longer available.' });
        return;
      }
      if (quantity > product.availableStock) {
        res.status(400).json({
          error: `Maximum available stock is ${product.availableStock}.`,
        });
        return;
      }
      entry.quantity = quantity;
    }
    saveDatabase();
    res.json({ cart: buildCartSummary(sid) });
  });

  app.delete('/api/cart/items/:key', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    db.carts[sid] = (db.carts[sid] || []).filter((i) => i.key !== req.params.key);
    saveDatabase();
    res.json({ cart: buildCartSummary(sid) });
  });

  app.delete('/api/cart', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    db.carts[sid] = [];
    saveDatabase();
    res.json({ cart: buildCartSummary(sid) });
  });

  // --- Checkout & Orders (Server-Side Price Calculation & Stock Deduction) ---

  app.post('/api/orders', (req: Request, res: Response) => {
    const sid = getOrCreateSessionId(req, res);
    const cartEntries = db.carts[sid] || [];

    if (cartEntries.length === 0) {
      res.status(400).json({ error: 'Your shopping cart is empty.' });
      return;
    }

    const customerName = String(req.body?.customerName || '').trim();
    const phoneNumber = String(req.body?.phoneNumber || '').trim();
    const email = String(req.body?.email || '').trim();
    const deliveryLocation = String(req.body?.deliveryLocation || '').trim();
    const deliveryAddress = String(req.body?.deliveryAddress || '').trim();
    const instructions = String(req.body?.instructions || '').trim();

    if (customerName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (phoneNumber.length < 7) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (deliveryLocation.length < 2) {
      res.status(400).json({ error: 'Please provide your delivery location or estate.' });
      return;
    }
    if (deliveryAddress.length < 4) {
      res.status(400).json({ error: 'Please enter your street or building address.' });
      return;
    }

    // Verify stock and build authoritative server-side line items
    const orderItems: OrderItem[] = [];
    let subtotalAmount = 0;

    for (let i = 0; i < cartEntries.length; i++) {
      const entry = cartEntries[i];
      const product = db.products.find((p) => p.id === entry.productId);
      if (!product || !product.isAvailable) {
        res.status(400).json({
          error: `One of the items in your cart is no longer available.`,
        });
        return;
      }
      if (entry.quantity > product.availableStock) {
        res.status(400).json({
          error: `Only ${product.availableStock} unit(s) left for ${product.name}. Please adjust your cart.`,
        });
        return;
      }
      const lineSubtotal = product.price * entry.quantity;
      subtotalAmount += lineSubtotal;
      orderItems.push({
        id: i + 1,
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: entry.quantity,
        selectedColour: entry.selectedColour,
        selectedCapacity: entry.selectedCapacity,
        subtotal: lineSubtotal,
      });
    }

    // Safe stock deduction
    for (const item of orderItems) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        product.availableStock = Math.max(0, product.availableStock - item.quantity);
        if (product.availableStock === 0) {
          product.isAvailable = false;
        }
      }
    }

    const deliveryFee =
      subtotalAmount >= FREE_DELIVERY_THRESHOLD ? 0 : FLAT_DELIVERY_FEE;
    const totalAmount = subtotalAmount + deliveryFee;

    const orderId = db.nextOrderId++;
    const order: Order = {
      id: orderId,
      orderNumber: `BH-${orderId}`,
      customerName,
      phoneNumber,
      email,
      deliveryLocation,
      deliveryAddress,
      instructions,
      paymentMethod: 'Cash on Delivery',
      subtotalAmount,
      deliveryFee,
      totalAmount,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      items: orderItems,
    };

    db.orders.unshift(order);
    db.carts[sid] = [];
    saveDatabase();

    res.status(201).json({ order, cart: buildCartSummary(sid) });
  });

  // --- Contact & Newsletter ---

  app.post('/api/contact', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const subject = String(req.body?.subject || '').trim() || 'General Enquiry';
    const message = String(req.body?.message || '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 8) {
      res.status(400).json({ error: 'Please enter a short message (at least 8 characters).' });
      return;
    }

    const submission: ContactSubmission = {
      id: db.nextContactId++,
      name,
      email,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };
    db.contacts.unshift(submission);
    saveDatabase();
    res.status(201).json({
      submission,
      message: 'Thanks for reaching out. Our team will get back to you shortly.',
    });
  });

  app.post('/api/newsletter', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!db.newsletter.includes(email)) {
      db.newsletter.push(email);
      saveDatabase();
    }
    res.status(201).json({ message: 'You are subscribed to Bottle Hub updates.' });
  });

  // --- Store Admin Endpoints (Mirrors Django Admin capabilities) ---

  app.get('/api/admin/overview', (_req: Request, res: Response) => {
    const totalRevenue = db.orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const lowStockCount = db.products.filter(
      (p) => p.availableStock > 0 && p.availableStock <= 10
    ).length;
    res.json({
      orders: db.orders,
      products: db.products.map(enrichProduct),
      categories: db.categories,
      contacts: db.contacts,
      metrics: {
        totalOrders: db.orders.length,
        pendingOrders: db.orders.filter((o) => o.status === 'Pending').length,
        totalRevenue,
        productCount: db.products.length,
        lowStockCount,
      },
    });
  });

  app.patch('/api/admin/orders/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '') as OrderStatus;
    if (!VALID_ORDER_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    order.status = status;
    saveDatabase();
    res.json({ order });
  });

  app.patch('/api/admin/products/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const product = db.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    if (req.body?.price !== undefined) {
      const nextPrice = Number(req.body.price);
      if (Number.isNaN(nextPrice) || nextPrice < 0) {
        res.status(400).json({ error: 'Price must be a non-negative number.' });
        return;
      }
      product.price = Math.round(nextPrice);
    }
    if (req.body?.availableStock !== undefined) {
      const nextStock = Math.floor(Number(req.body.availableStock));
      if (Number.isNaN(nextStock) || nextStock < 0) {
        res.status(400).json({ error: 'Stock must be a non-negative integer.' });
        return;
      }
      product.availableStock = nextStock;
      if (nextStock === 0) product.isAvailable = false;
    }
    if (typeof req.body?.isAvailable === 'boolean') {
      product.isAvailable = req.body.isAvailable && product.availableStock > 0;
    }
    if (typeof req.body?.isFeatured === 'boolean') {
      product.isFeatured = req.body.isFeatured;
    }
    saveDatabase();
    res.json({ product: enrichProduct(product) });
  });

  app.post('/api/admin/products', (req: Request, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const categoryId = Number(req.body?.categoryId);
    const price = Math.round(Number(req.body?.price));
    const availableStock = Math.max(0, Math.floor(Number(req.body?.availableStock || 0)));
    const capacity = String(req.body?.capacity || '750ml').trim();
    const colour = String(req.body?.colour || 'Alpine Teal').trim();
    const shortDescription =
      String(req.body?.shortDescription || '').trim() ||
      'Quality reusable bottle designed for everyday hydration.';
    const description = String(req.body?.description || '').trim() || shortDescription;

    const category = db.categories.find((c) => c.id === categoryId);
    if (name.length < 3 || !category || Number.isNaN(price) || price <= 0) {
      res.status(400).json({
        error: 'Please provide a valid product name, category, and positive KES price.',
      });
      return;
    }

    const baseSlug = slugify(name);
    const existingSlug = db.products.some((p) => p.slug === baseSlug);
    const slug = existingSlug ? `${baseSlug}-${db.nextProductId}` : baseSlug;

    const newProduct: StoreDatabase['products'][number] = {
      id: db.nextProductId++,
      categoryId: category.id,
      name,
      slug,
      shortDescription,
      description,
      price,
      image: category.image,
      availableStock,
      capacity,
      capacities: [capacity],
      colour,
      colours: [{ name: colour, hex: '#1A4B4B' }],
      isFeatured: Boolean(req.body?.isFeatured),
      isBestseller: false,
      isAvailable: availableStock > 0,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    saveDatabase();
    res.status(201).json({ product: enrichProduct(newProduct) });
  });

  app.delete('/api/admin/products/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    db.products.splice(idx, 1);
    saveDatabase();
    res.json({ ok: true });
  });

  // --- Frontend / Vite Middleware ---
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bottle Hub server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
