import React, { useState, useEffect } from 'react';

interface NearbyStore {
  id: number;
  name: string;
  category: 'convenience' | 'supermarket' | 'drugstore' | 'homecenter';
  categoryLabel: string;
  distance: number;
  dealTip: string | null;
  officialUrl: string;
  officialLabel: string;
}

const CATEGORY_MAP: Record<string, { key: NearbyStore['category']; label: string; color: string }> = {
  convenience: { key: 'convenience', label: 'コンビニ', color: 'bg-orange-100 text-orange-700' },
  supermarket: { key: 'supermarket', label: 'スーパー', color: 'bg-green-100 text-green-700' },
  chemist: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  pharmacy: { key: 'drugstore', label: 'ドラッグストア', color: 'bg-blue-100 text-blue-700' },
  doityourself: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
  hardware: { key: 'homecenter', label: 'ホームセンター', color: 'bg-amber-100 text-amber-800' },
};

// チェーン名ごとの「公式サイトURL・ボタン名・お得情報」辞書
const CHAIN_OFFICIAL_RULES: {
  keywords: string[];
  officialLabel: string;
  officialUrl: string;
  tip: string;
}[] = [
  // コンビニ
  {
    keywords: ['セブン', '7-Eleven'],
    officialLabel: 'セブン公式キャンペーン',
    officialUrl: 'https://www.sej.co.jp/cmp/',
    tip: 'アプリ提示で無料クーポン・プライチ対象商品を要チェック',
  },
  {
    keywords: ['ローソン', 'LAWSON'],
    officialLabel: 'ローソン公式キャンペーン',
    officialUrl: 'https://www.lawson.co.jp/campaign/',
    tip: 'Ponta/dポイントお試し引換券・アプリ限定クーポン配信中',
  },
  {
    keywords: ['ファミリーマート', 'ファミマ', 'FamilyMart'],
    officialLabel: 'ファミマ公式キャンペーン',
    officialUrl: 'https://www.family.co.jp/campaign.html',
    tip: 'ファミペイ提示で無料クーポン・1個買うと1個もらえる企画実施中',
  },
  {
    keywords: ['ミニストップ', 'MINISTOP'],
    officialLabel: 'ミニストップ公式お得情報',
    officialUrl: 'https://www.ministop.co.jp/campaign/',
    tip: 'WAONポイントボーナス・アプリ限定クーポン配信中',
  },
  // スーパー
  {
    keywords: ['イオン', 'マックスバリュ', 'ザ・ビッグ', 'AEON'],
    officialLabel: 'イオン公式店舗・チラシ',
    officialUrl: 'https://www.aeon.com/store/',
    tip: '毎月20・30日はお客さま感謝デー5%OFF／火曜市・WAONポイント倍増',
  },
  {
    keywords: ['ライフ', 'LIFE'],
    officialLabel: 'ライフ公式店舗・チラシ',
    officialUrl: 'https://www.lifecorp.jp/store/',
    tip: 'LaCuCaポイント倍増デー・公式アプリクーポン配信中',
  },
  {
    keywords: ['万代', 'mandai'],
    officialLabel: '万代公式店舗・チラシ',
    officialUrl: 'https://www.mandai-net.co.jp/shop/',
    tip: '万代ポイントカード・公式アプリで日替わり特売チラシ公開中',
  },
  {
    keywords: ['玉出', 'スーパー玉出'],
    officialLabel: 'スーパー玉出公式チラシ',
    officialUrl: 'https://www.supertamade.co.jp/store/',
    tip: '毎日日替わり1円セール・激安特売チラシ公開中',
  },
  {
    keywords: ['イズミヤ', '阪急オアシス', '関西スーパー'],
    officialLabel: 'エイチ・ツー・オー公式チラシ',
    officialUrl: 'https://www.izumiya.jp/shop/',
    tip: 'Sポイント優待デー・公式アプリクーポン配信中',
  },
  {
    keywords: ['業務スーパー'],
    officialLabel: '業務スーパー公式特売情報',
    officialUrl: 'https://www.gyomusuper.jp/sale/',
    tip: '月間特売・総力祭セール情報を公式サイトで公開中',
  },
  {
    keywords: ['ドン・キホーテ', 'ドンキ', 'MEGAドン'],
    officialLabel: 'ドンキ公式店舗・チラシ',
    officialUrl: 'https://www.donki.com/store/',
    tip: 'majicaアプリ会員限定クーポン・驚安チラシ公開中',
  },
  {
    keywords: ['ロピア', 'LOPIA'],
    officialLabel: 'ロピア公式店舗情報',
    officialUrl: 'https://lopia.jp/shops',
    tip: '公式アプリ「ロピタ」で各店舗の最新チラシ・特売情報を配信中',
  },
  {
    keywords: ['フジ', 'FUJI'],
    officialLabel: 'フジ公式店舗・チラシ',
    officialUrl: 'https://www.the-fuji.com/store/',
    tip: 'エフカポイント倍増デー・公式アプリで特売チラシ配信中',
  },
  // ドラッグストア
  {
    keywords: ['ウエルシア', 'welcia'],
    officialLabel: 'ウエルシア公式店舗・チラシ',
    officialUrl: 'https://store.welcia.co.jp/welcia/',
    tip: '毎月20日はVポイント/WAON POINT1.5倍分お買い物可能・月曜ポイント2倍',
  },
  {
    keywords: ['スギ薬局', 'スギドラッグ'],
    officialLabel: 'スギ薬局公式店舗・チラシ',
    officialUrl: 'https://www.sugi-net.jp/tenpo',
    tip: '公式アプリで15%OFFクーポン・ポイント倍増デー配信中',
  },
  {
    keywords: ['マツモトキヨシ', 'マツキヨ'],
    officialLabel: 'マツキヨ公式店舗・チラシ',
    officialUrl: 'https://www.matsukiyococokara-online.com/store/',
    tip: '公式アプリルーレットで最大20%OFFクーポン・dポイント併用可',
  },
  {
    keywords: ['ココカラファイン'],
    officialLabel: 'ココカラ公式店舗・チラシ',
    officialUrl: 'https://www.matsukiyococokara-online.com/store/',
    tip: 'ポイント倍増デー・公式アプリクーポン配信中',
  },
  {
    keywords: ['ツルハ'],
    officialLabel: 'ツルハ公式店舗・チラシ',
    officialUrl: 'https://shop.tsuruha-g.com/',
    tip: '毎月1・10・20日はツルハお客様感謝デー5%OFF',
  },
  {
    keywords: ['コスモス'],
    officialLabel: 'コスモス公式店舗検索',
    officialUrl: 'https://www.cosmospc.co.jp/shop/',
    tip: '現金特価で毎日安売り・公式アプリ限定クーポン配信中',
  },
  {
    keywords: ['サンドラッグ'],
    officialLabel: 'サンドラッグ公式店舗・チラシ',
    officialUrl: 'https://sundrug-online.com/pages/store-search',
    tip: '楽天ポイント/dポイント併用可・公式アプリで15%OFFクーポン配信中',
  },
  {
    keywords: ['キリン堂'],
    officialLabel: 'キリン堂公式店舗・チラシ',
    officialUrl: 'https://www.kirindo-shop.com/manage/shop/shop.html',
    tip: 'キリン堂アプリクーポン・ポイント倍増デー実施中',
  },
  // ホームセンター
  {
    keywords: ['コーナン'],
    officialLabel: 'コーナン公式店舗・チラシ',
    officialUrl: 'https://map.hc-kohnan.com/shop',
    tip: '楽天ポイント/dポイント提示でポイント付与・アプリチラシ公開中',
  },
  {
    keywords: ['ダイキ', 'DCM'],
    officialLabel: 'DCM公式店舗・チラシ',
    officialUrl: 'https://www.dcm-hc.co.jp/shop/',
    tip: 'マイボポイント対象・公式アプリで週末特売チラシ公開中',
  },
  {
    keywords: ['コメリ'],
    officialLabel: 'コメリ公式店舗・チラシ',
    officialUrl: 'https://www.komeri.com/shop/storeSearch/CriteriaInput.aspx',
    tip: 'コメリカード・アプリ提示でポイント還元＆特価チラシ配信中',
  },
  {
    keywords: ['カインズ', 'CAINZ'],
    officialLabel: 'カインズ公式店舗・チラシ',
    officialUrl: 'https://map.cainz.com/',
    tip: 'カインズアプリで店舗在庫確認・会員限定特価チラシ公開中',
  },
  {
    keywords: ['ビバホーム'],
    officialLabel: 'ビバホーム公式店舗・チラシ',
    officialUrl: 'https://www.vivahome.co.jp/tenpo_annai/',
    tip: 'LIXILビバ公式チラシ・会員優待セール開催中',
  },
];

function getChainInfo(storeName: string) {
  for (const rule of CHAIN_OFFICIAL_RULES) {
    if (rule.keywords.some((kw) => storeName.includes(kw))) {
      return {
        officialLabel: rule.officialLabel,
        officialUrl: rule.officialUrl,
        tip: rule.tip,
      };
    }
  }
  // 辞書にない店舗は公式Webチラシ検索へ直接誘導
  return {
    officialLabel: '公式サイト・チラシを開く',
    officialUrl: `https://www.google.com/search?q=${encodeURIComponent(`${storeName} 公式 チラシ`)}`,
    tip: null,
  };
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

          const chainInfo = getChainInfo(name);

          return {
            id: el.id,
            name,
            category: catInfo.key,
            categoryLabel: catInfo.label,
            distance: calcDistance(latitude, longitude, elLat, elLon),
            dealTip: chainInfo.tip,
            officialUrl: chainInfo.officialUrl,
            officialLabel: chainInfo.officialLabel,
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
          setError('位置情報の許可が拒否されています。ブラウザの設定から許可するか、下の駅名・市区町村検索をご利用ください。');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setError('現在地の測位がタイムアウトしました。下の駅名・市区町村検索をお試しください。');
        } else {
          setError(`位置情報を特定できませんでした（コード:${geoErr.code}）。下の駅名・市区町村から検索できます。`);
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 20000,
        maximumAge: 60000,
      }
    );
  };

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

  return (
    <div className="space-y-3 mb-6">
      <div className="bg-white p-3.5 rounded-xl shadow-sm border border-emerald-100 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-emerald-900">
            📍 現在地周辺の店舗・公式チラシ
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

        <form onSubmit={handleAreaSearch} className="flex gap-1.5">
          <input
            type="text"
            value={areaQuery}
            onChange={(e) => setAreaQuery(e.target.value)}
            placeholder="駅名や市区町村で検索（例：難波駅、住之江区）"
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

              {/* 公式サイト直通のメインボタン＋店舗名公式検索 */}
              <div className="grid grid-cols-2 gap-2 mt-2.5">
                <a
                  href={store.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition"
                >
                  🏢 {store.officialLabel}
                </a>
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(`${store.name} 公式サイト チラシ`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  🔍 この店舗の公式ページ
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
