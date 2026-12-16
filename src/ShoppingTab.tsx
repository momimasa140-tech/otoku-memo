import { FormEvent, useRef, useState } from 'react';
import { Check, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { ShoppingItem, StoreItem } from '../types';

interface ShoppingTabProps {
  items: ShoppingItem[];
  stores: StoreItem[];
  onAddItem: (name: string, storeName: string) => void;
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearCompleted: () => void;
}

export function ShoppingTab({
  items,
  stores,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  onClearCompleted,
}: ShoppingTabProps) {
  const [itemName, setItemName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const itemInputRef = useRef<HTMLInputElement>(null);

  const pendingItems = items.filter((item) => !item.completed);
  const completedItems = items.filter((item) => item.completed);
  const orderedItems = [...pendingItems, ...completedItems];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = itemName.trim();
    if (!trimmed) {
      setError('商品名を入力してください。');
      itemInputRef.current?.focus();
      return;
    }

    onAddItem(trimmed, storeName.trim());
    setItemName('');
    setStoreName('');
    setError(null);
    itemInputRef.current?.focus();
  };

  return (
    <section aria-labelledby="shopping-heading" className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="shopping-heading" className="text-lg font-bold text-slate-900">
          買い物メモ
        </h2>
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          残り {pendingItems.length}件 · 完了 {completedItems.length}件
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Add Item Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5"
        >
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="shopping-item-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              商品名 <span className="text-rose-600">*</span>
            </label>
            <input
              ref={itemInputRef}
              id="shopping-item-input"
              type="text"
              value={itemName}
              onChange={(e) => {
                setItemName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="例: 牛乳、たまご、トイレットペーパー"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="shopping-store-select"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              買う予定の店
            </label>
            <select
              id="shopping-store-select"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              <option value="">未指定</option>
              {stores.map((store) => (
                <option key={store.id} value={store.name}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            <span>メモに追加する</span>
          </button>
        </form>

        {/* Shopping List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              項目をタップすると完了（取り消し線）になります
            </p>
            <button
              type="button"
              onClick={onClearCompleted}
              disabled={completedItems.length === 0}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                completedItems.length > 0
                  ? 'bg-white border border-rose-200 text-rose-600 hover:bg-rose-50'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                完了済みを一括削除
                {completedItems.length > 0 ? ` (${completedItems.length})` : ''}
              </span>
            </button>
          </div>

          {orderedItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-12 text-center">
              <ShoppingBasket
                className="w-10 h-10 text-emerald-700/40 mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-slate-700">
                買い物メモはまだありません
              </p>
              <p className="text-xs text-slate-500 mt-1">
                買う予定の商品を入力して追加しましょう
              </p>
            </div>
          ) : (
            <ul className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
              {orderedItems.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-center gap-2 transition-colors ${
                    item.completed ? 'bg-slate-50/70' : 'bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    aria-pressed={item.completed}
                    className="flex-1 min-h-[58px] px-4 py-3 flex items-center gap-3.5 text-left hover:bg-emerald-50/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                        item.completed
                          ? 'bg-emerald-700 border-emerald-700 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {item.completed && <Check className="w-4 h-4" strokeWidth={3} />}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-base font-medium leading-snug break-words ${
                          item.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {item.name}
                      </p>
                      {item.storeName && (
                        <p
                          className={`text-xs mt-0.5 truncate ${
                            item.completed
                              ? 'line-through text-slate-400'
                              : 'text-emerald-700 font-medium'
                          }`}
                        >
                          {item.storeName}
                        </p>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`${item.name}を削除`}
                    className="min-h-[44px] min-w-[44px] mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
