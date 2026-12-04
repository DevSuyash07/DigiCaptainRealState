import React, { useMemo, useState } from 'react';
import {
  Home,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Search,
  ArrowRight,
} from 'lucide-react';
import CollectionPage from './CollectionPage';
import { CITY_PAGES, cityPagePath, matchesCityPage } from '../data/cityPages';

// ---------------------------------------------------------------------------
// City landing page: /properties-in-<city>
//
// Fixed structure, same on every city, because that is what the page is for:
//   1. Heading + short description at the top
//   2. The real listings feed with the full filter sidebar in the middle
//   3. Long-form SEO content, FAQs and links to the other NCR cities at the end
//
// The listings part is the existing CollectionPage, so filters, sorting and the
// inquiry flow behave exactly as they do on /collection. The only difference is
// that the city is locked to this page's city instead of the loose NCR-wide
// match the city selector uses.
// ---------------------------------------------------------------------------

export default function CityLandingPage({
  page,
  properties = [],
  activeTab,
  setActiveTab,
  shortlistIds = [],
  onToggleShortlist,
  onNavigate,
  onOpenAuth,
  onCityChange,
}) {
  const [openFaq, setOpenFaq] = useState(0);

  const cityFilter = useMemo(() => (prop) => matchesCityPage(prop, page), [page]);

  const listingCount = useMemo(
    () => properties.filter((prop) => matchesCityPage(prop, page)).length,
    [properties, page]
  );

  const otherCities = CITY_PAGES.filter((item) => item.cityKey !== page.cityKey);

  // Picking a different city in the filter sidebar should move to that city's
  // own page when it has one, so the URL never disagrees with the results.
  const handleCityChange = (cityName) => {
    const target = CITY_PAGES.find(
      (item) =>
        item.filterCity.toLowerCase() === String(cityName || '').toLowerCase() ||
        item.cityName.toLowerCase() === String(cityName || '').toLowerCase()
    );
    if (target) {
      onNavigate(cityPagePath(target));
      return;
    }
    if (onCityChange) onCityChange(cityName);
    onNavigate('/collection');
  };

  const goTo = (path) => (event) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="flex-1 bg-[#f4f7fb]">
      {/* ---------- 1. HEADING + BASIC DESCRIPTION ---------- */}
      <section className="bg-gradient-to-br from-[#00203d] via-[#013a66] to-[#005ca8] text-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10">
          <nav className="flex items-center flex-wrap gap-2 text-[11px] text-sky-200/90 mb-5">
            <a href="/" onClick={goTo('/')} className="hover:text-white font-semibold flex items-center">
              <Home className="w-3.5 h-3.5 mr-1" />
              <span>Home</span>
            </a>
            <ChevronRight className="w-3 h-3 text-sky-300/60" />
            <a href="/collection" onClick={goTo('/collection')} className="hover:text-white font-semibold">
              Properties
            </a>
            <ChevronRight className="w-3 h-3 text-sky-300/60" />
            <span className="font-bold text-white">{page.cityName}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <span className="inline-flex items-center space-x-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-100">
                <MapPin className="w-3 h-3" />
                <span>Delhi NCR · {page.cityName}</span>
              </span>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-tight">
                {page.h1}
              </h1>

              <p className="mt-3 text-sm sm:text-[0.95rem] text-sky-100/90 leading-relaxed max-w-3xl">
                {page.intro}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#listings"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById('listings');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold px-5 py-2.5 rounded-xl text-sm shadow-lg transition"
                >
                  <Search className="w-4 h-4" />
                  <span>
                    {listingCount > 0
                      ? `View ${listingCount} ${listingCount === 1 ? 'listing' : 'listings'}`
                      : 'Browse listings'}
                  </span>
                </a>
                <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-sky-100/80">
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Verified owner, agent &amp; builder listings</span>
                </span>
              </div>
            </div>

            <ul className="bg-white/10 border border-white/15 rounded-2xl p-5 space-y-3 backdrop-blur-sm">
              {page.highlights.map((item) => (
                <li key={item} className="flex items-start space-x-2.5 text-xs text-sky-50 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Popular localities in this city */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Popular in {page.cityName}
            </span>
            {page.localities.map((locality) => (
              <span
                key={locality}
                className="inline-flex items-center space-x-1 bg-slate-50 border border-slate-200 text-slate-700 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <MapPin className="w-3 h-3 text-brand-600" />
                <span>{locality}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 2. LISTINGS + FILTERS ---------- */}
      <div id="listings">
        <CollectionPage
          properties={properties}
          selectedCity={page.filterCity}
          setSelectedCity={handleCityChange}
          cityFilter={cityFilter}
          cityLabel={page.cityName}
          headingTag="h2"
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          shortlistIds={shortlistIds}
          onToggleShortlist={onToggleShortlist}
          onNavigate={onNavigate}
          onOpenAuth={onOpenAuth}
        />
      </div>

      {/* ---------- 3. SEO CONTENT ---------- */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-2xl sm:text-[1.7rem] font-black text-slate-900 tracking-tight">
            Real estate in {page.cityName}: a buyer’s guide
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 mb-8">
            Written for buyers and tenants comparing {page.cityName} against the rest of Delhi NCR.
          </p>

          <div className="space-y-8">
            {page.seoSections.map((section) => (
              <article key={section.heading}>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2">{section.heading}</h3>
                <p className="text-sm text-slate-600 leading-7">{section.body}</p>
              </article>
            ))}
          </div>

          {/* FAQs */}
          <div className="mt-12">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Frequently asked questions about property in {page.cityName}
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
              {page.faqs.map((faq, index) => (
                <div key={faq.q} className="bg-white">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                    className="w-full flex items-center justify-between text-left px-5 py-4 hover:bg-slate-50 transition"
                    aria-expanded={openFaq === index}
                  >
                    <span className="text-sm font-bold text-slate-800 pr-4">{faq.q}</span>
                    {openFaq === index ? (
                      <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </button>
                  {openFaq === index && (
                    <p className="px-5 pb-4 -mt-1 text-sm text-slate-600 leading-7">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Internal links to the other NCR city pages */}
          <div className="mt-12 pt-8 border-t border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-brand-600" />
              <span>Looking elsewhere in NCR?</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {otherCities.map((item) => (
                <a
                  key={item.slug}
                  href={cityPagePath(item)}
                  onClick={goTo(cityPagePath(item))}
                  className="group flex items-center justify-between bg-slate-50 hover:bg-brand-50 border border-slate-200 hover:border-brand-200 rounded-xl px-4 py-3 transition"
                >
                  <span className="text-xs font-bold text-slate-700 group-hover:text-brand-700">
                    Properties in {item.cityName}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600" />
                </a>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-4">
              NCRBRIX lists property in Delhi NCR only — Delhi, Noida, Greater Noida, Gurugram,
              Faridabad and Ghaziabad.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
