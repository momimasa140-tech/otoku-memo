import React, { useState, useEffect } from 'react';

interface NearbyStore {
  id: number;
  name: string;
  category: 'convenience' | 'supermarket' | 'drugstore' | 'homecenter';
  categoryLabel: string;
  distance: number;
  dealTip: string | null;
}

const CATEGORY_MAP: Record<string, { key: NearbyStore['category']; label: string; color: string }> = {
  convenience: { key: 'convenience', label: 'コンビニ', color: 'bg-orange-100 text-orange-700' },
  supermarket: { key: 'supermarket', label: 'スーパー', color: 'bg-green-100 text-green-700' },
  chemist: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  pharmacy: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  doityourself: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
  hardware: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
};

const CHAIN_DEAL_RULES: { keywords: string[]; tip: string }[] = [
  { keywords: ['セブン', '7-Eleven'], tip: 'アプリ提示で無料クーポン・プライチ対象商品を要チェック' },
  { keywords: ['ローソン', 'LAWSON'], tip: 'Ponta/dポイントお試し引換券・アプリ限定クーポン配信中' },
  { keywords: ['ファミリーマート', 'ファミマ', 'FamilyMart'], tip: 'ファミペイ提示で無料クーポン・1個買うと1個もらえる企画実施中' },
  { keywords: ['イオン', 'マックスバリュ', 'ザ・ビッグ', 'AEON'], tip: '毎月20・30日はお客さま感謝デー5%OFF／火曜市・WAONポイント倍増' },
  { keywords: ['フジ', 'FUJI'], tip: 'エフカポイント倍増デー・公式アプリで特売チラシ配信中' },
  { keywords: ['マルナカ'], tip: 'WAON POINTお得デー・アプリクーポン配信中' },
  { keywords: ['ウエルシア', 'welcia'], tip: '毎月20日はVポイント/WAON POINT1.5倍分お買い物可能・月曜ポイント2倍' },
  { keywords: ['ツルハ'], tip: '毎月1・10・20日はツルハお客様感謝デー5%OFF' },
  { keywords: ['コスモス'], tip: '現金特価で毎日安売り・公式アプリ限定クーポン配信中' },
  { keywords: ['レデイ', 'くすりのレデイ'], tip: 'ポイント倍増デー・アプリ限定10〜15%OFFクーポン配信中' },
  { keywords: ['マツモトキヨシ', 'マツキヨ'], tip: '公式アプリルーレットで最大20%OFFクーポン・dポイント併用可' },
  { keywords: ['コーナン'], tip: '楽天ポイント/dポイント提示でポイント付与・アプリチラシ公開中' },
  { keywords: ['ダイキ', 'DCM'], tip: 'マイボポイント対象・公式アプリで週末特売チラシ公開中' },
  { keywords: ['コメリ'], tip: 'コメリカード・アプリ提示でポイント還元＆特価チラシ配信中' },
];

function detectDealTip(storeName: string): string | null {
  for (const rule of CHAIN_DEAL_RULES) {
    if (rule.keywords.some((kw) => storeName.includes(kw))) {
      return rule.tip;
    }
  }
  return null;
}

function calcDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export const NearbyFlyersTab: React.FC = () => {
  const [stores, setStores] = useState<NearbyStore[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | NearbyStore['category']>('all');
  const [areaQuery, setAreaQuery] = useState('');

  // 緯度・経度から周辺店舗を検索する共通処理
  const searchByCoords = async (latitude: number, longitude: number) => {
    setLoading(true);
    setError(null);
    const radius = 2500;

    const query = `
      [out:json][timeout:15];
      (
        node["shop"~"convenience|supermarket|chemist|doityourself|hardware"](around:${radius},${latitude},${longitude});
        way["shop"~"convenience|supermarket|chemist|doityourself|hardware"](around:${radius},${latitude},${longitude});
      );
      out center;
    `;

    try {
      const response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: query,
      });
      if (!response.ok) throw new Error('店舗データの取得に失敗しました');
      const data = await response.json();

      const parsed: NearbyStore[] = (data.elements || [])
        .map((el: any) => {
          const tags = el.tags || {};
          const name = tags.name || tags['name:ja'] || tags.brand;
          const shopType = tags.shop;
          const catInfo = CATEGORY_MAP[shopType];
          const elLat = el.lat ?? el.center?.lat;
          const elLon = el.lon ?? el.center?.lon;

          if (!name || !catInfo || !elLat || !elLon) return null;

          return {
            id: el.id,
            name,
            category: catInfo.key,
            categoryLabel: catInfo.label,
            distance: calcDistance(latitude, longitude, elLat, elLon),
            dealTip: detectDealTip(name),
          };
        })
        .filter(Boolean)
        .sort((a: NearbyStore, b: NearbyStore) => a.distance - b.distance);

      setStores(parsed);
      if (parsed.length === 0) {
        setError('半径2.5km以内に該当する店舗が見つかりませんでした。');
      }
    } catch {
      setError('周辺店舗データの取得中に通信エラーが発生しました。再度お試しください。');
    } finally {
      setLoading(false);
    }
  };

  // GPSで現在地を取得（iPhone・屋内対応の緩和設定）
  const fetchNearbyStores = () => {
    if (!navigator.geolocation) {
      setError('お使いのブラウザは位置情報に対応していません。下の駅名検索をご利用ください。');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        searchByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (geoErr) => {
        setLoading(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('位置情報の許可が拒否されています（iPhoneの設定＞プライバシー＞位置情報サービス＞SafariのWebサイトを確認してください）。下の地名・駅名検索も使えます。');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setError('現在地の測位がタイムアウトしました（屋内・地下で電波が弱い可能性があります）。Wi-Fiをオンにするか、下の地名・駅名検索をお試しください。');
        } else {
          setError(`位置情報を特定できませんでした（コード:${geoErr.code}）。下の地名・駅名から検索できます。`);
        }
      },
      {
        enableHighAccuracy: false, // 屋内でもWi-Fi/基地局から高速取得するためfalseに設定
        timeout: 20000,            // タイムアウトを20秒に延長
        maximumAge: 60000,         // 1分以内のキャッシュ位置情報を許容
      }
    );
  };

  // 地名・駅名から緯度経度を検索して周辺店舗を出す機能（GPS失敗時のバックアップ）
  const handleAreaSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaQuery.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(areaQuery.trim())}&limit=1`
      );
      const results = await res.json();
      if (results && results.length > 0) {
        await searchByCoords(parseFloat(results[0].lat), parseFloat(results[0].lon));
      } else {
        setLoading(false);
        setError('指定された駅名・地名が見つかりませんでした。別の地名でお試しください。');
      }
    } catch {
      setLoading(false);
      setError('地名検索中に通信エラーが発生しました。');
    }
  };

  useEffect(() => {
    fetchNearbyStores();
  }, []);

  const filteredStores =
    filter === 'all' ? stores : stores.filter((s) => s.category === filter);

  const getFlyerLinks = (storeName: string) => {
    const encoded = encodeURIComponent(`${storeName} チラシ`);
    const storeOnly = encodeURIComponent(storeName);
    return {
      tokubai: `https://tokubai.co.jp/bargain_informations/search?keyword=${storeOnly}`,
      shufoo: `https://www.shufoo.net/pntweb/shopSearch/searchResult/?searchWord=${storeOnly}`,
      google: `https://www.google.com/search?q=${encoded}`,
    };
  };

  return (
    <div className="space-y-3 mb-6">
      <div className="bg-white p-3.5 rounded-xl shadow-sm border border-emerald-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-emerald-900">
            📍 現在地周辺の店舗・お得情報
          </h2>
          <button
            type="button"
            onClick={fetchNearbyStores}
            disabled={loading}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-xs font-bold rounded-lg transition shrink-0"
          >
            {loading ? '検索中...' : '位置情報を再取得'}
          </button>
        </div>

        {/* GPSが効かない屋内でも使える駅名・市区町村検索フォーム */}
        <form onSubmit={handleAreaSearch} className="flex gap-1.5">
          <input
            type="text"
            value={areaQuery}
            onChange={(e) => setAreaQuery(e.target.value)}
            placeholder="GPSが使えない場合：駅名や市区町村を入力（例：難波駅）"
            className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !areaQuery.trim()}
            className="px-3 py-2 bg-slate-700 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-bold rounded-lg shrink-0"
          >
            地域検索
          </button>
        </form>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg leading-relaxed">
          {error}
        </div>
      )}

      {stores.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {[
            { id: 'all', label: `すべて (${stores.length})` },
            { id: 'supermarket', label: 'スーパー' },
            { id: 'drugstore', label: 'ドラッグストア' },
            { id: 'convenience', label: 'コンビニ' },
            { id: 'homecenter', label: 'ホームセンター' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                filter === tab.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2.5">
        {filteredStores.map((store) => {
          const links = getFlyerLinks(store.name);
          const badgeStyle =
            Object.values(CATEGORY_MAP).find((c) => c.key === store.category)?.color ||
            'bg-gray-100 text-gray-700';

          return (
            <div
              key={store.id}
              className="bg-white p-3.5 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div>
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded mb-1 ${badgeStyle}`}>
                    {store.categoryLabel}
                  </span>
                  <h3 className="font-bold text-gray-800 text-sm">{store.name}</h3>
                </div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded whitespace-nowrap">
                  約 {store.distance < 1000 ? `${store.distance}m` : `${(store.distance / 1000).toFixed(1)}km`}
                </span>
              </div>

              {store.dealTip && (
                <div className="my-2 px-2.5 py-1.5 bg-amber-50 border border-amber-200/80 rounded-lg text-xs text-amber-900 font-medium">
                  💡 {store.dealTip}
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5 mt-2">
                <a
                  href={links.tokubai}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-1.5 px-2 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-bold rounded border border-orange-200"
                >
                  トクバイで見る
                </a>
                <a
                  href={links.shufoo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-1.5 px-2 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded border border-sky-200"
                >
                  Shufoo!で見る
                </a>
                <a
                  href={links.google}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-1.5 px-2 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded border border-gray-200"
                >
                  公式チラシ検索
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
