import { FormEvent, useState } from 'react';
import { CalendarCheck, Pencil, Plus, Trash2 } from 'lucide-react';
import { DealMemo, StoreItem } from '../types';
import { isDealActiveToday } from '../utils/url';
import { BottomSheet } from './BottomSheet';

interface DealsTabProps {
  deals: DealMemo[];
  stores: StoreItem[];
  onAddDeal: (deal: Omit<DealMemo, 'id' | 'createdAt'>) => void;
  onUpdateDeal: (deal: DealMemo) => void;
  onDeleteDeal: (id: string) => void;
}

const SCHEDULE_PRESETS = [
  '毎週月曜',
  '毎週火曜',
  '毎週水曜',
  '毎週金曜',
  '毎月1日',
  '毎月20日',
  '毎月30日',
];

export function DealsTab({
  deals,
  stores,
  onAddDeal,
  onUpdateDeal,
  onDeleteDeal,
}: DealsTabProps) {
  const [scheduleInput, setScheduleInput] = useState('');
  const [storeInput, setStoreInput] = useState('');
  const [detailInput, setDetailInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [editingDeal, setEditingDeal] = useState<DealMemo | null>(null);
  const [editSchedule, setEditSchedule] = useState('');
  const [editStore, setEditStore] = useState('');
  const [editDetail, setEditDetail] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const today = new Date();
  const orderedDeals = [...deals].sort((a, b) => {
    const aToday = isDealActiveToday(a.schedule, today) ? 1 : 0;
    const bToday = isDealActiveToday(b.schedule, today) ? 1 : 0;
    return bToday - aToday;
  });

  const todayCount = deals.filter((d) => isDealActiveToday(d.schedule, today)).length;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!scheduleInput.trim()) {
      setFormError('曜日や日付（例: 毎週火曜、毎月20日）を入力してください。');
      return;
    }
    if (!detailInput.trim()) {
      setFormError('お得内容（例: ポイント2倍、5%OFF）を入力してください。');
      return;
    }

    onAddDeal({
      schedule: scheduleInput.trim(),
      storeName: storeInput.trim(),
      detail: detailInput.trim(),
    });
    setScheduleInput('');
    setStoreInput('');
    setDetailInput('');
    setFormError(null);
  };

  const openEditSheet = (deal: DealMemo) => {
    setEditingDeal(deal);
    setEditSchedule(deal.schedule);
    setEditStore(deal.storeName);
    setEditDetail(deal.detail);
    setEditError(null);
  };

  const handleSaveEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!editingDeal) return;
    if (!editSchedule.trim()) {
      setEditError('曜日や日付を入力してください。');
      return;
    }
    if (!editDetail.trim()) {
      setEditError('お得内容を入力してください。');
      return;
    }

    onUpdateDeal({
      ...editingDeal,
      schedule: editSchedule.trim(),
      storeName: editStore.trim(),
      detail: editDetail.trim(),
    });
    setEditingDeal(null);
  };

  return (
    <section aria-labelledby="deals-heading" className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="deals-heading" className="text-lg font-bold text-slate-900">
          お得カレンダー
        </h2>
        <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {todayCount > 0 ? `今日のお得 ${todayCount}件 · ` : ''}
          登録 {deals.length}件
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Add Deal Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-sm text-rose-700"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="deal-schedule-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              いつ（毎週〇曜日・毎月〇日） <span className="text-rose-600">*</span>
            </label>
            <input
              id="deal-schedule-input"
              type="text"
              value={scheduleInput}
              onChange={(e) => {
                setScheduleInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="例: 毎週水曜、毎月15日"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2">
              {SCHEDULE_PRESETS.map((preset) => {
                const selected = scheduleInput === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setScheduleInput(preset)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      selected
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#F6F9F7] text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="deal-store-select"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              対象店舗 <span className="text-xs font-normal text-slate-400">（任意）</span>
            </label>
            <select
              id="deal-store-select"
              value={storeInput}
              onChange={(e) => setStoreInput(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              <option value="">指定なし</option>
              {stores.map((store) => (
                <option key={store.id} value={store.name}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="deal-detail-input"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              お得イベント内容 <span className="text-rose-600">*</span>
            </label>
            <input
              id="deal-detail-input"
              type="text"
              value={detailInput}
              onChange={(e) => {
                setDetailInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="例: ポイント2倍、5%OFF、特売日"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
            <span>お得イベントを追加する</span>
          </button>
        </form>

        {/* Deals List */}
        <div className="lg:col-span-7 space-y-3">
          {orderedDeals.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-12 text-center">
              <CalendarCheck
                className="w-10 h-10 text-emerald-700/40 mx-auto mb-3"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-slate-700">
                定期お得イベントはまだ登録されていません
              </p>
              <p className="text-xs text-slate-500 mt-1">
                「毎週○曜」「毎月○日」のお得日を登録して買い逃しを防げます
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {orderedDeals.map((deal) => {
                const isToday = isDealActiveToday(deal.schedule, today);
                return (
                  <li
                    key={deal.id}
                    className={`rounded-2xl border p-4 flex items-start justify-between gap-3 transition-colors ${
                      isToday
                        ? 'bg-emerald-50/60 border-emerald-300'
                        : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-bold text-emerald-800 tabular-nums">
                          {deal.schedule}
                        </span>
                        {deal.storeName && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-semibold text-slate-700">
                              {deal.storeName}
                            </span>
                          </>
                        )}
                        {isToday && (
                          <>
                            <span aria-hidden="true" className="text-emerald-300">
                              ·
                            </span>
                            <span className="font-bold text-emerald-700">
                              今日のお得日
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed break-words">
                        {deal.detail}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 -mr-1.5 -mt-1">
                      <button
                        type="button"
                        onClick={() => openEditSheet(deal)}
                        aria-label={`${deal.schedule}のお得イベントを編集`}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-500 hover:text-emerald-800 hover:bg-emerald-100/70 transition-colors"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDeal(deal.id)}
                        aria-label={`${deal.schedule}のお得イベントを削除`}
                        className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Edit Deal Bottom Sheet */}
      <BottomSheet
        open={editingDeal !== null}
        title="お得イベントを編集"
        onClose={() => setEditingDeal(null)}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {editError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {editError}
            </div>
          )}

          <div>
            <label
              htmlFor="edit-deal-schedule"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              いつ（毎週〇曜日・毎月〇日） <span className="text-rose-600">*</span>
            </label>
            <input
              id="edit-deal-schedule"
              type="text"
              value={editSchedule}
              onChange={(e) => setEditSchedule(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-deal-store"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              対象店舗（任意）
            </label>
            <input
              id="edit-deal-store"
              type="text"
              value={editStore}
              onChange={(e) => setEditStore(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="edit-deal-detail"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              お得イベント内容 <span className="text-rose-600">*</span>
            </label>
            <input
              id="edit-deal-detail"
              type="text"
              value={editDetail}
              onChange={(e) => setEditDetail(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingDeal(null)}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
            >
              変更を保存する
            </button>
          </div>
        </form>
      </BottomSheet>
    </section>
  );
}
