
export type UserStatus = 'pending' | 'approved' | 'rejected';
export type ItemStatus = 'available' | 'reserved' | 'sold_out';

export interface User {
  id: string;
  name: string;
  password?: string;
  role: 'admin' | 'user';
  status: UserStatus;
}

export interface ClothingItem {
  id: string;
  categoryId: string;
  images: string[]; // Suporte a múltiplas fotos
  name: string;
  price?: string;
  status: ItemStatus;
}

export interface Category {
  id: string;
  name: string;
}

export interface AppState {
  currentUser: User | null;
  users: User[];
  categories: Category[];
  items: ClothingItem[];
  adminWhatsApp: string;
}
