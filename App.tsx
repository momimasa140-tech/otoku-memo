import { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DealsTab } from './components/DealsTab';
import { ShoppingTab } from './components/ShoppingTab';
import { StoresTab } from './components/StoresTab';
import {
  INITIAL_DEAL_MEMOS,
  INITIAL_SHOPPING_ITEMS,
  INITIAL_STORES,
  STORAGE_KEYS,
} from './data/initialData';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DealMemo, ShoppingItem, StoreItem, TabId } from './types';
import { isDealActiveToday } from './utils/url';
import { NearbyFlyersTab } from './components/NearbyFlyersTab';

const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'] as const;

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('stores');

  const [stores, setStores] = useLocalStorage<StoreItem[]>(
    STORAGE_KEYS.STORES,
    INITIAL_STORES,
  );
  const [shoppingItems, setShoppingItems] = useLocalStorage<ShoppingItem[]>(
    STORAGE_KEYS.SHOPPING,
    INITIAL_SHOPPING_ITEMS,
  );
  const [deals, setDeals] = useLocalStorage<DealMemo[]>(
    STORAGE_KEYS.DEALS,
    INITIAL_DEAL_MEMOS,
  );

  const now = new Date();
  const formattedToday = `${now.getMonth() + 1}月${now.getDate()}日(${WEEKDAYS_JA[now.getDay()]})`;

  const pendingShoppingCount = shoppingItems.filter((item) => !item.completed).length;
  const todayDealsCount = deals.filter((deal) => isDealActiveToday(deal.schedule, now)).length;

  const handleAddStore = (newStore: Omit<StoreItem, 'id'>) => {
    setStores((prev) => [{ id: createId('store'), ...newStore }, ...prev]);
  };

  const handleUpdateStore = (updated: StoreItem) => {
    setStores((prev) =>
      prev.map((store) => (store.id === updated.id ? updated : store)),
    );
  };

  const handleDeleteStore = (id: string) => {
    setStores((prev) => prev.filter((store) => store.id !== id));
  };

  const handleAddShoppingItem = (name: string, storeName: string) => {
    setShoppingItems((prev) => [
      {
        id: createId('item'),
        name,
        storeName,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const handleDeleteShoppingItem = (id: string) => {
    setShoppingItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCompletedShopping = () => {
    setShoppingItems((prev) => prev.filter((item) => !item.completed));
  };

  const handleAddDeal = (newDeal: Omit<DealMemo, 'id' | 'createdAt'>) => {
    setDeals((prev) => [
      { id: createId('deal'), createdAt: Date.now(), ...newDeal },
      ...prev,
    ]);
  };

  const handleUpdateDeal = (updated: DealMemo) => {
    setDeals((prev) =>
      prev.map((deal) => (deal.id === updated.id ? updated : deal)),
    );
  };

  const handleDeleteDeal = (id: string) => {
    setDeals((prev) => prev.filter((deal) => deal.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F6F9F7] text-[#111F17]">
      {/* Non-sticky top bar keeps mobile sticky surfaces well below 15% cap */}
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-emerald-800 whitespace-nowrap shrink-0">
            お買い物お得帳
          </h1>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'stores'
                  ? 'text-emerald-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              店舗一覧
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shopping')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'shopping'
                  ? 'text-emerald-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              買い物メモ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'deals'
                  ? 'text-emerald-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              お得カレンダー
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('nearby')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'nearby'
                  ? 'text-emerald-700 font-semibold'
                  : 'hover:text-slate-900'
              }`}
            >
              📍 近くのチラシ
            </button>
          </div>

          <span className="text-xs sm:text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            {formattedToday}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28">
        {/* ▼ 開いた最初の画面にそのまま周辺店舗とお得情報を表示 ▼ */}
        {activeTab === 'stores' && <NearbyFlyersTab />}

        {activeTab === 'stores' && (
          <StoresTab
            stores={stores}
            onAddStore={handleAddStore}
            onUpdateStore={handleUpdateStore}
            onDeleteStore={handleDeleteStore}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingTab
            items={shoppingItems}
            stores={stores}
            onAddItem={handleAddShoppingItem}
            onToggleItem={handleToggleShoppingItem}
            onDeleteItem={handleDeleteShoppingItem}
            onClearCompleted={handleClearCompletedShopping}
          />
        )}

        {activeTab === 'deals' && (
          <DealsTab
            deals={deals}
            stores={stores}
            onAddDeal={handleAddDeal}
            onUpdateDeal={handleUpdateDeal}
            onDeleteDeal={handleDeleteDeal}
          />
        )}

        {activeTab === 'nearby' && <NearbyFlyersTab />}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        pendingShoppingCount={pendingShoppingCount}
        todayDealsCount={todayDealsCount}
      />
    </div>
  );
}
