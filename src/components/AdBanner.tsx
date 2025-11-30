'use client';

interface AdBannerProps {
  size: 'leaderboard' | 'billboard' | 'mpu' | 'halfpage' | 'native' | 'sticky-sidebar';
  className?: string;
}

const adSizes = {
  leaderboard: { width: 728, height: 90, label: '728x90' },
  billboard: { width: 970, height: 250, label: '970x250' },
  mpu: { width: 300, height: 250, label: '300x250' },
  halfpage: { width: 300, height: 600, label: '300x600' },
  native: { width: 'full', height: 'auto', label: 'Native' },
  'sticky-sidebar': { width: 300, height: 600, label: '300x600' },
};

export default function AdBanner({ size, className = '' }: AdBannerProps) {
  const adSize = adSizes[size];

  if (size === 'native') {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 overflow-hidden ${className}`}>
        <div className="flex gap-4 p-4">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex-shrink-0 flex items-center justify-center">
            <span className="text-blue-300 text-xs">Bilde</span>
          </div>
          <div className="flex-1">
            <span className="text-[9px] text-gray-400 uppercase tracking-wider">Annonse</span>
            <h4 className="text-sm font-semibold text-gray-800 mb-1 line-clamp-2">
              Annonsørinnhold fra partner
            </h4>
            <p className="text-xs text-gray-500 line-clamp-2">
              Klikk her for å lese mer om dette spennende tilbudet fra vår samarbeidspartner.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (size === 'sticky-sidebar') {
    return (
      <div className={`sticky top-4 ${className}`}>
        <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-3">
          <span className="text-[9px] text-gray-400 uppercase tracking-wider block text-center mb-2">Annonse</span>
          <div
            className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg flex items-center justify-center border border-slate-200"
            style={{ width: '100%', height: '250px' }}
          >
            <div className="text-center">
              <div className="text-slate-300 text-sm mb-1">Annonseplass</div>
              <div className="text-slate-400 text-xs">{adSize.label}</div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div
              className="bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg flex items-center justify-center border border-slate-200"
              style={{ width: '100%', height: '250px' }}
            >
              <div className="text-center">
                <div className="text-slate-300 text-sm mb-1">Annonseplass</div>
                <div className="text-slate-400 text-xs">300x250</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="text-center">
        <span className="text-[9px] text-gray-400 uppercase tracking-wider">Annonse</span>
        <div
          className="mt-1 mx-auto bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg flex items-center justify-center border border-slate-200"
          style={{
            maxWidth: typeof adSize.width === 'number' ? `${adSize.width}px` : '100%',
            height: typeof adSize.height === 'number' ? `${adSize.height}px` : 'auto'
          }}
        >
          <div className="text-center p-4">
            <div className="text-slate-300 text-sm mb-1">Annonseplass</div>
            <div className="text-slate-400 text-xs">{adSize.label}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Sponsored content card that blends with article list
export function SponsoredCard() {
  return (
    <div className="group block">
      <article className="relative h-[200px] rounded-xl overflow-hidden border-2 border-blue-100">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700" />
        <div className="absolute top-3 left-3">
          <span className="text-[9px] text-white/60 uppercase tracking-wider bg-white/10 px-2 py-1 rounded">
            Annonsørinnhold
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="font-display text-lg font-bold text-white mb-2">
            Bli en bedre investor
          </h3>
          <p className="text-white/70 text-sm line-clamp-2">
            Lær hvordan du kan ta smartere beslutninger med din økonomi.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-white/50">Sponset av Partner AS</span>
          </div>
        </div>
      </article>
    </div>
  );
}
