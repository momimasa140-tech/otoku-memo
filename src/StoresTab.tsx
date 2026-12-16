import { FormEvent, useState } from 'react';
import { ExternalLink, Pencil, Plus, Store, Trash2 } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_TEXT_STYLES,
} from '../data/initialData';
import { StoreCategory, StoreCategoryFilter, StoreItem } from '../types';
import { extractDomainLabel, normalizeExternalUrl } from '../utils/url';
import { BottomSheet } from './BottomSheet';

interface StoresTabProps {
  stores: StoreItem[];
  onAddStore: (store: Omit<StoreItem, 'id'>) => void;
  onUpdateStore: (store: StoreItem) => void;
  onDeleteStore: (id: string) => void;
}

const FILTER_OPTIONS: Array<{ value: StoreCategoryFilter; label: string }> = [
  { value: 'all', label: 'すべて' },
  { value: 'convenience', label: 'コンビニ' },
  { value: 'supermarket', label: 'スーパー' },
  { value: 'drugstore', label: 'ドラッグストア' },
];

const CATEGORY_OPTIONS: Array<{ value: StoreCategory; label: string }> = [
  { value: 'convenience', label: 'コンビニ' },
  { value: 'supermarket', label: 'スーパー' },
  { value: 'drugstore', label: 'ドラッグストア' },
];

export function StoresTab({
  stores,
  onAddStore,
  onUpdateStore,
  onDeleteStore,
}: StoresTabProps) {
  const [filter, setFilter] = useState<StoreCategoryFilter>('all');
  const [sheetMode, setSheetMode] = useState<'add' | 'edit' | null>(null);
  const [editingStoreId, setEditingStoreId] = useState<string | null>(null);

  const [nameInput, setNameInput] = useState('');
  const [categoryInput, setCategoryInput] = useState<StoreCategory>('convenience');
  const [urlInput, setUrlInput] = useState('');
  const [memoInput, setMemoInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const filteredStores =
    filter === 'all'
      ? stores
      : stores.filter((store) => store.category === filter);

  const countByFilter = (value: StoreCategoryFilter) =>
    value === 'all'
      ? stores.length
      : stores.filter((store) => store.category === value).length;

  const openAddSheet = () => {
    setSheetMode('add');
    setEditingStoreId(null);
    setNameInput('');
    setCategoryInput(filter === 'all' ? 'convenience' : filter);
    setUrlInput('');
    setMemoInput('');
    setFormError(null);
    setConfirmingDelete(false);
  };

  const openEditSheet = (store: StoreItem) => {
    setSheetMode('edit');
    setEditingStoreId(store.id);
    setNameInput(store.name);
    setCategoryInput(store.category);
    setUrlInput(store.url);
    setMemoInput(store.memo);
    setFormError(null);
    setConfirmingDelete(false);
  };

  const closeSheet = () => {
    setSheetMode(null);
    setEditingStoreId(null);
    setFormError(null);
    setConfirmingDelete(false);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setFormError('店舗名を入力してください。');
      return;
    }

    const normalizedUrl = normalizeExternalUrl(urlInput);
    if (!normalizedUrl) {
      setFormError('有効な公式ページのURL（例: https://...）を入力してください。');
      return;
    }

    const payload = {
      name: trimmedName,
      category: categoryInput,
      url: normalizedUrl,
      memo: memoInput.trim(),
    };

    if (sheetMode === 'add') {
      onAddStore(payload);
    } else if (sheetMode === 'edit' && editingStoreId) {
      onUpdateStore({ id: editingStoreId, ...payload });
    }
    closeSheet();
  };

  const handleDelete = () => {
    if (!editingStoreId) return;
    onDeleteStore(editingStoreId);
    closeSheet();
  };

  return (
    <section aria-labelledby="stores-heading" className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="stores-heading" className="text-lg font-bold text-slate-900">
          店舗一覧・公式クーポン
        </h2>
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {filteredStores.length}店舗を表示中
        </span>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="tablist"
        aria-label="店舗カテゴリ絞り込み"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
      >
        {FILTER_OPTIONS.map((option) => {
          const isSelected = filter === option.value;
          const count = countByFilter(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setFilter(option.value)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                isSelected
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200/90 hover:bg-emerald-50/70 hover:text-emerald-800'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`ml-1.5 text-xs tabular-nums ${
                  isSelected ? 'text-emerald-100' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Store Cards Grid */}
      {filteredStores.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-12 text-center">
          <Store className="w-10 h-10 text-emerald-700/40 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">
            このカテゴリの店舗はまだ登録されていません
          </p>
          <p className="text-xs text-slate-500 mt-1">
            右下の「＋」ボタンからよく行くお店を追加できます
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredStores.map((store) => (
            <article
              key={store.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col justify-between gap-3.5"
            >
              <div className="space-y-2.5">
                <div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span
                      className={`font-semibold ${CATEGORY_TEXT_STYLES[store.category]}`}
                    >
                      {CATEGORY_LABELS[store.category]}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-slate-400 truncate">
                      {extractDomainLabel(store.url)}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 leading-snug">
                    {store.name}
                  </h3>
                </div>

                <div className="bg-[#F6F9F7] rounded-xl px-3.5 py-2.5">
                  <p className="text-[11px] font-medium text-slate-500 mb-0.5">
                    お得メモ
                  </p>
                  <p
                    className={`text-sm leading-relaxed ${
                      store.memo ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {store.memo || 'メモなし（「メモ編集」から登録できます）'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => openEditSheet(store)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  <span>メモ編集</span>
                </button>
                <a
                  href={store.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
                >
                  <span>公式サイト・チラシを見る</span>
                  <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Floating Add Button */}
      <button
        type="button"
        onClick={openAddSheet}
        aria-label="新しい店舗を追加"
        className="fixed right-4 bottom-20 lg:right-8 lg:bottom-24 z-30 w-14 h-14 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white shadow-lg shadow-emerald-900/20 flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
      >
        <Plus className="w-7 h-7" strokeWidth={2.4} aria-hidden="true" />
      </button>

      {/* Add / Edit Store Bottom Sheet */}
      <BottomSheet
        open={sheetMode !== null}
        title={sheetMode === 'add' ? '店舗を追加' : '店舗・メモを編集'}
        onClose={closeSheet}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="store-name-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              店舗名 <span className="text-rose-600">*</span>
            </label>
            <input
              id="store-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="例: ライフ、スギ薬局、ミニストップ"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              カテゴリ
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = categoryInput === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategoryInput(cat.value)}
                    className={`min-h-[44px] rounded-xl text-sm font-medium px-2 py-2 transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="store-url-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              公式クーポン・キャンペーンURL <span className="text-rose-600">*</span>
            </label>
            <input
              id="store-url-input"
              type="url"
              inputMode="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.co.jp/coupon"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="store-memo-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              自分用お得メモ
            </label>
            <textarea
              id="store-memo-input"
              rows={3}
              value={memoInput}
              onChange={(e) => setMemoInput(e.target.value)}
              placeholder="例: 毎週火曜ポイント2倍、アプリクーポン提示で5%OFF"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeSheet}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {sheetMode === 'add' ? '店舗を追加する' : '変更を保存する'}
            </button>
          </div>

          {sheetMode === 'edit' && editingStoreId && (
            <div className="pt-3 border-t border-slate-100">
              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="w-full min-h-[44px] rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>この店舗を削除</span>
                </button>
              ) : (
                <div className="rounded-xl bg-rose-50 p-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-rose-800">
                    本当に削除しますか？
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(false)}
                      className="min-h-[40px] px-3 rounded-lg bg-white text-slate-700 text-xs font-medium border border-slate-200"
                    >
                      やめる
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="min-h-[40px] px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                    >
                      削除する
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </BottomSheet>
    </section>
  );
}
