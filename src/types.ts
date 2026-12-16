export type StoreCategory = 'convenience' | 'supermarket' | 'drugstore';

export type StoreCategoryFilter = 'all' | StoreCategory;

export interface StoreItem {
  id: string;
  name: string;
  category: StoreCategory;
  url: string;
  memo: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  storeName: string;
  completed: boolean;
  createdAt: number;
}

export interface DealMemo {
  id: string;
  schedule: string;
  storeName: string;
  detail: string;
  createdAt: number;
}

export type TabId = 'stores' | 'shopping' | 'deals';
