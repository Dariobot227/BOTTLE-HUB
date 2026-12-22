export const STORE_IMAGES = {
  hero: '/src/assets/images/hero_bottles_editorial_1797940026782.jpg',
  about: '/src/assets/images/about_lifestyle_hydration_1797940029247.jpg',
};

export const STORE_CONTACT = {
  phone: '+254 700 123 456',
  email: 'hello@bottlehub.co.ke',
  location: 'Westlands Commercial Centre, Waiyaki Way, Nairobi, Kenya',
  hours: 'Mon – Sat, 9:00 AM – 6:30 PM',
  whatsappNumber: '254700123456',
  whatsappUrl:
    'https://wa.me/254700123456?text=Hello%20Bottle%20Hub%2C%20I%20would%20like%20to%20enquire%20about%20your%20bottles.',
};

export function formatKES(amount: number): string {
  return `KES ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}
