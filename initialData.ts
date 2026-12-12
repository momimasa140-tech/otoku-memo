import { DealMemo, ShoppingItem, StoreCategory, StoreItem } from '../types';

export const STORAGE_KEYS = {
  STORES: 'otoku_stores_v2',
  SHOPPING: 'otoku_shopping_v1',
  DEALS: 'otoku_deals_v2',
} as const;

export const CATEGORY_LABELS: Record<StoreCategory, string> = {
  convenience: 'コンビニ',
  supermarket: 'スーパー',
  drugstore: 'ドラッグストア',
};

export const CATEGORY_TEXT_STYLES: Record<StoreCategory, string> = {
  convenience: 'text-emerald-700',
  supermarket: 'text-teal-700',
  drugstore: 'text-sky-700',
};

export const INITIAL_STORES: StoreItem[] = [
  {
    id: 'store-seven-eleven',
    name: 'セブン-イレブン',
    category: 'convenience',
    url: 'https://www.sej.co.jp/cmp/',
    memo: '毎週火曜更新。プライチ（1個買うと1個無料）要チェック',
  },
  {
    id: 'store-lawson',
    name: 'ローソン',
    category: 'convenience',
    url: 'https://www.lawson.co.jp/sp/recommend/sale/index.html',
    memo: '毎週火曜セール更新。アプリでお試し引換券あり',
  },
  {
    id: 'store-familymart',
    name: 'ファミリーマート',
    category: 'convenience',
    url: 'https://www.family.co.jp/campaign.html',
    memo: '毎週火曜更新。ファミペイに割引クーポンあり',
  },
  {
    id: 'store-aeon',
    name: 'イオン',
    category: 'supermarket',
    url: 'https://chirashi.otoku.aeonsquare.net/',
    memo: '毎週火曜は火曜市。毎月20・30日は5%OFF',
  },
  {
    id: 'store-itoyokado',
    name: 'イトーヨーカドー',
    category: 'supermarket',
    url: 'https://www.itoyokado.co.jp/',
    memo: '毎月8・18・28日はハッピーデーで5%OFF',
  },
  {
    id: 'store-shufoo',
    name: 'Shufoo! 近所のチラシ検索',
    category: 'supermarket',
    url: 'https://www.shufoo.net/',
    memo: '地域のスーパーの最新チラシをまとめて検索可能',
  },
  {
    id: 'store-matsukiyo',
    name: 'マツモトキヨシ',
    category: 'drugstore',
    url: 'https://www.matsukiyococokara-online.com/campaign',
    memo: '毎月1・2日は化粧品ポイント10倍。アプリルーレットで割引クーポンあり',
  },
  {
    id: 'store-welcia',
    name: 'ウエルシア',
    category: 'drugstore',
    url: 'https://www.welcia-yakkyoku.co.jp/campaign',
    memo: '毎月20日はWAON POINT利用で1.5倍買い物可能。毎週月曜ポイント2倍',
  },
  {
    id: 'store-tsuruha',
    name: 'ツルハドラッグ',
    category: 'drugstore',
    url: 'https://www.tsuruha.co.jp/campaign/',
    memo: '毎月1・10・20日は5%OFF。5・15・25日はポイント2倍',
  },
];

export const INITIAL_SHOPPING_ITEMS: ShoppingItem[] = [];

export const INITIAL_DEAL_MEMOS: DealMemo[] = [
  {
    id: 'deal-weekly-mon',
    schedule: '毎週月曜',
    storeName: '',
    detail: 'ウエルシア ポイント2倍',
    createdAt: 1700000001000,
  },
  {
    id: 'deal-weekly-tue',
    schedule: '毎週火曜',
    storeName: '',
    detail: 'イオン火曜市／コンビニ新キャンペーン',
    createdAt: 1700000002000,
  },
  {
    id: 'deal-monthly-1-10-20',
    schedule: '毎月1・10・20日',
    storeName: '',
    detail: 'ツルハ 5%OFF',
    createdAt: 1700000003000,
  },
  {
    id: 'deal-monthly-8-18-28',
    schedule: '毎月8・18・28日',
    storeName: '',
    detail: 'イトーヨーカドー 5%OFF',
    createdAt: 1700000004000,
  },
  {
    id: 'deal-monthly-20',
    schedule: '毎月20日',
    storeName: '',
    detail: 'ウエルシア 1.5倍デー／イオン 5%OFF',
    createdAt: 1700000005000,
  },
  {
    id: 'deal-monthly-30',
    schedule: '毎月30日',
    storeName: '',
    detail: 'イオン 5%OFF',
    createdAt: 1700000006000,
  },
];
