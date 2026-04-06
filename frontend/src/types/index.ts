export interface User {
  id: string;
  username: string;
  role: 'owner' | 'client';
}

export interface Category {
  id: string;
  name: string;
  display_order: number;
  items?: MenuItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id: string;
  is_available?: boolean;
  ingredients?: Ingredient[];
  extras?: Extra[];
}

export interface Ingredient {
  id: string;
  name: string;
  is_default: boolean;
}

export interface Extra {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  menu_item_id: string;
  name: string;
  unit_price: number;
  notes?: string;
  removed_ingredients: string[];
  added_extras: { name: string; price: number }[];
}

export interface Order {
  id: string;
  status: string;
  total_price: number;
  created_at: string;
}
