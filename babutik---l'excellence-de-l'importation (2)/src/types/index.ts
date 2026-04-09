export interface Product {
  id: string;
  name: string;
  price: number;
  currency: 'USD' | 'CDF';
  origin: 'dubai' | 'china';
  category: string;
  image_url: string;
  images?: string[];
  description?: string;
  created_at: string;
  is_active: boolean;
}

export interface Promotion {
  id: string;
  title?: string;
  subtitle?: string;
  description?: string;
  image_url?: string;
  code?: string;
  button_text?: string;
  whatsapp_number?: string;
  is_active: boolean;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  whatsapp_primary: string;
  whatsapp_secondary?: string;
  instagram_url?: string;
  facebook_url?: string;
  updated_at: string;
}

export type ProductCategory = 'all' | 'electronics' | 'cars' | 'fashion' | 'beauty' | 'home' | 'other';
