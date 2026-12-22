export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount?: number;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  image: string;
  availableStock: number;
  capacity: string;
  capacities: string[];
  colour: string;
  colours: { name: string; hex: string }[];
  isFeatured: boolean;
  isBestseller: boolean;
  isAvailable: boolean;
  createdAt: string;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedColour: string;
  selectedCapacity: string;
  availableStock: number;
  subtotal: number;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  total: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  selectedColour: string;
  selectedCapacity: string;
  subtotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  phoneNumber: string;
  email: string;
  deliveryLocation: string;
  deliveryAddress: string;
  instructions: string;
  paymentMethod: 'Cash on Delivery';
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface ContactSubmission {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export type PageRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'about'
  | 'contact'
  | 'admin';
