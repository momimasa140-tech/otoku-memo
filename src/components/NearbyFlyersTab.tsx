import React, { useState } from 'react';

interface NearbyStore {
  id: number;
  name: string;
  category: 'convenience' | 'supermarket' | 'drugstore' | 'homecenter';
  categoryLabel: string;
  distance: number; // メートル
  lat: number;
  lon: number;
}

const CATEGORY_MAP: Record<string, { key: NearbyStore['category']; label: string; color: string }> = {
  convenience: { key: 'convenience', label: 'コンビニ', color: 'bg-orange-100 text-orange-700' },
  supermarket: { key: 'supermarket', label: 'スーパー', color: 'bg-green-100 text-green-700' },
  chemist: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  pharmacy: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  doityourself: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
  hardware: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
};

// 2点間の距離（メートル）を計算する関数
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

  const fetchNearbyStores = () => {
    if (!navigator.geolocation) {
      setError('お使いのブラウザは位置情報に対応していません。');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const radius = 2500; // 半径2.5km以内を検索

        // Overpass API（OpenStreetMap）で4業種を一括取得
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
                lat: elLat,
                lon: elLon,
              };
            })
            .filter(Boolean)
            // 距離が近い順に並び替え
            .sort((a: NearbyStore, b: NearbyStore) => a.distance - b.distance);

          setStores(parsed);
          if (parsed.length === 0) {
            setError('半径2.5km以内に該当する店舗が見つかりませんでした。');
          }
        } catch (err) {
          setError('周辺店舗の取得中に通信エラーが発生しました。少し時間をおいて再度お試しください。');
        } finally {
          setLoading(false);
        }
      },
      (geoErr) => {
        setLoading(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('位置情報の利用が許可されていません。ブラウザの設定から位置情報を許可してください。');
        } else {
          setError('現在地を取得できませんでした。屋外や電波の良い場所で再度お試しください。');
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const filteredStores =
    filter === 'all' ? stores : stores.filter((s) => s.category === filter);

  // 店舗名から各種チラシ・特売検索URLを生成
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
    <div className="space-y-4 pb-8">
      {/* ヘッダー・現在地取得ボタン */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-base font-bold text-gray-800 mb-1">
          📍 現在地から近くのチラシを探す
        </h2>
        <p className="text-xs text-gray-500 mb-3">
          半径2.5km以内のコンビニ・スーパー・ドラッグストア・ホームセンターを自動検索します。
        </p>
        <button
          onClick={fetchNearbyStores}
          disabled={loading}
          className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-bold rounded-lg shadow-sm transition flex items-center justify-center gap-2"
        >
          {loading ? '現在地と周辺店舗を検索中...' : '現在地を取得して店舗を更新する'}
        </button>
      </div>

      {/* エラー表示 */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
          {error}
        </div>
      )}

      {/* 業種フィルター */}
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

      {/* 店舗一覧カード */}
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
              <div className="flex items-start justify-between gap-2 mb-2">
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

              {/* 各種チラシ・公式検索リンク */}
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
