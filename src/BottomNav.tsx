import { CalendarCheck, ShoppingBasket, Store } from 'lucide-react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  pendingShoppingCount: number;
  todayDealsCount: number;
}

export function BottomNav({
  activeTab,
  onChangeTab,
  pendingShoppingCount,
  todayDealsCount,
}: BottomNavProps) {
  const tabs: Array<{
    id: TabId;
    label: string;
    icon: typeof Store;
    count?: number;
  }> = [
    { id: 'stores', label: '店舗一覧', icon: Store },
    {
      id: 'shopping',
      label: '買い物メモ',
      icon: ShoppingBasket,
      count: pendingShoppingCount > 0 ? pendingShoppingCount : undefined,
    },
    {
      id: 'deals',
      label: 'お得カレンダー',
      icon: CalendarCheck,
      count: todayDealsCount > 0 ? todayDealsCount : undefined,
    },
  ];

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 pb-safe"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-3 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] px-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                isActive
                  ? 'text-emerald-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 w-10 h-0.5 rounded-full bg-emerald-700"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex items-center justify-center">
                <Icon
                  className="w-[22px] h-[22px]"
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
                {tab.count !== undefined && (
                  <span className="ml-1 text-[11px] font-bold tabular-nums leading-none">
                    {tab.count}
                  </span>
                )}
              </div>
              <span
                className={`mt-1 text-[11px] leading-none whitespace-nowrap shrink-0 ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
