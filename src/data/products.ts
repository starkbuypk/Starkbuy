export type WatchCategory = 'Analog' | 'Chronograph' | 'Smart' | 'Luxury' | 'Sports' | 'Sale' | 'A+ Replica' | 'Automatic' | 'Ladies' | 'Couple' | 'Boxes';

export interface ColorVariant {
  color: string;
  hex: string;
  images: string[];
  video?: string;
}
export type WatchGender = 'Men' | 'Women' | 'Unisex';
export type CaseSize = '36mm' | '38mm' | '40mm' | '42mm' | '44mm' | '46mm';
export type Strap = 'Leather' | 'Steel Bracelet' | 'Silicone' | 'Mesh';

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: WatchCategory;
  gender: WatchGender;
  caseSizeOptions: CaseSize[];
  strapOptions: Strap[];
  codPrice: number;
  discountPercent: number;
  image: string;
  hoverImage?: string;
  gallery: string[];
  video?: string;
  colorVariants?: ColorVariant[];
  inStock: boolean;
  stock: Record<string, number>;
  newArrival: boolean;
  featured: boolean;
  flashSale: boolean;
  limited: boolean;
  rating: number;
  reviewCount: number;
  unitsSold: number;
  description: string;
  movement: string;
  caseMaterial: string;
  waterResistance: string;
}

export function formatPrice(pkr: number): string {
  return `Rs. ${pkr.toLocaleString('en-PK')}`;
}
