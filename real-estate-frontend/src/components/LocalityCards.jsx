import React, { useMemo } from 'react';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { FEATURED_LOCALITIES, CITIES } from '../data/mockProperties';

// Trending localities strip.
//
// The five localities are an editorial shortlist (name, city, photo) used as
// shortcuts into the collection page. Every NUMBER on a card is computed from
// the listings this page actually loaded -- the counts and the ₹/sq.ft rates
// used to be hardcoded ("1,420+ Listings", "+12.4% YoY") and had nothing to do
// with this site's own data. A locality with no listings says so.

const clean = (value) =>
  String(value === undefined || value === null ? '' : value)
    .trim()
    .toLowerCase();

const NCR_NAMES = [
  ...CITIES.map((c) => clean(c.name)),
  'ncr',
  'new delhi',
  'gurugram',
  'bahadurgarh'
];

const isNcrCity = (city) => {
  const c = clean(city);
  if (!c) return false;
  return NCR_NAMES.some((n) => c === n || c.includes(n));
};

// "Golf Course Extension, Gurgaon" -> "golf course extension"
const termOf = (name) => clean(String(name).split(',')[0]);

const matchesLocality = (prop, term) => {
  if (!term) return false;
  return clean(prop.locality).includes(term) || clean(prop.city).includes(term);
};

const rateOf = (prop) => {
  const direct = Number(prop.pricePerSqFt);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const price = Number(prop.price);
  const area = Number(prop.areaSqFt);
  if (Number.isFinite(price) && price > 0 && Number.isFinite(area) && area > 0) {
    return price / area;
  }
  return 0;
};

export default function LocalityCards({ onSelectLocality, properties = [] }) {
  const cards = useMemo(() => {
    const ncrList = (Array.isArray(properties) ? properties : []).filter((prop) =>
      isNcrCity(prop && prop.city)
    );

    const buildCardStats = (loc) => {
      const term = termOf(loc.name);
      const matches = ncrList.filter((prop) => matchesLocality(prop, term));
      // Rent listings are priced per month, so they are left out of a
      // per-sq.ft sale rate instead of being averaged into it.
      const rates = matches
        .filter((prop) => prop.purpose !== 'rent')
        .map(rateOf)
        .filter((rate) => rate > 0);
      const avgRate = rates.length
        ? Math.round(rates.reduce((sum, rate) => sum + rate, 0) / rates.length)
        : null;
      return { ...loc, count: matches.length, avgRate };
    };

    // Dynamically collect NCR localities from posted properties
    const dynamicMap = new Map();
    ncrList.forEach((prop, idx) => {
      const locText = String(prop.locality || '').trim();
      const cityText = String(prop.city || 'Delhi NCR').trim();
      const key = termOf(locText || cityText);
      if (!key || dynamicMap.has(key)) return;
      const displayName =
        locText && !clean(locText).includes(clean(cityText))
          ? `${locText}, ${cityText}`
          : locText || cityText;
      const propImg = Array.isArray(prop.images) && prop.images[0] ? prop.images[0] : '';
      const fallbackImg = FEATURED_LOCALITIES[idx % FEATURED_LOCALITIES.length].image;
      dynamicMap.set(
        key,
        buildCardStats({
          name: displayName,
          city: cityText,
          image: propImg || fallbackImg
        })
      );
    });

    const dynamicCards = Array.from(dynamicMap.values()).sort((a, b) => b.count - a.count);
    const result = [...dynamicCards];

    for (const loc of FEATURED_LOCALITIES) {
      if (result.length >= 5) break;
      const term = termOf(loc.name);
      if (!result.some((c) => termOf(c.name) === term)) {
        result.push(buildCardStats(loc));
      }
    }

    return result.slice(0, 5);
  }, [properties]);

  return (
    <section id="trends" className="py-12 bg-white border-b border-slate-200">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Localities on NCRBRIX</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Top Localities &amp; What They Are Listed At
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Listing counts and average sq.ft rates are taken from the properties posted on this
              site, so a locality with nothing posted shows no rate.
            </p>
          </div>
          <button className="mt-4 sm:mt-0 text-sm font-bold text-brand-600 hover:text-brand-800 flex items-center group">
            <span>View All City Insights</span>
            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Localities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {cards.map((loc, idx) => (
            <div
              key={idx}
              onClick={() => onSelectLocality(loc.name)}
              className="group relative bg-slate-50 hover:bg-white rounded-2xl p-3 border border-slate-200 hover:border-brand-300 hover:shadow-card-hover transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Thumbnail image with overlay */}
                <div className="relative h-32 rounded-xl overflow-hidden mb-3">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                  <span className="absolute bottom-2 left-2 text-white text-[11px] font-bold bg-black/40 backdrop-blur-md px-2 py-0.5 rounded">
                    {loc.city}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-800 line-clamp-1 group-hover:text-brand-600 transition">
                  {loc.name}
                </h3>
                <div className="mt-2 text-xs font-semibold text-slate-900">
                  {loc.avgRate
                    ? `₹ ${loc.avgRate.toLocaleString('en-IN')} / sq.ft avg`
                    : 'Rate shown once a sale listing is posted'}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {loc.count === 0
                    ? 'No listings yet'
                    : `${loc.count} ${loc.count === 1 ? 'listing' : 'listings'}`}
                </span>
                <span className="font-bold text-brand-600 group-hover:translate-x-0.5 transition-transform flex items-center">
                  Explore <ArrowRight className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
