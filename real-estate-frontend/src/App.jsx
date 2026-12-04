import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Header from './components/Header';
import HeroSearch from './components/HeroSearch';
import LocalityCards from './components/LocalityCards';
import PropertyCard from './components/PropertyCard';
import PropertyDetailPage from './components/PropertyDetailPage';
import CollectionPage from './components/CollectionPage';
import CityLandingPage from './components/CityLandingPage';
import RoleDashboard from './components/RoleDashboard';
import PostPropertyModal from './components/PostPropertyModal';
import EditPropertyModal from './components/EditPropertyModal';
import EmiCalculator from './components/EmiCalculator';
import AuthModal from './components/AuthModal';
import ShortlistDrawer from './components/ShortlistDrawer';
import Footer from './components/Footer';
import { 
  BUDGET_RANGES, 
  PROPERTY_TYPES,
  getPropertySlug,
  findPropertyBySlug
} from './data/mockProperties';
// API rows ko UI ki shape me laata hai, aur decide karta hai ki sample
// listings public feed me aane dein ya nahi (default: nahi).
import {
  normalizeApiProperties,
  normalizeApiProperty,
  SAMPLE_FEED,
  cityMatches
} from './data/propertyApi';
import {
  mergeStoredProperties,
  saveLocalListing,
  savePropertyEdit,
  isLocalListing
} from './data/propertyStore';
import { findCityPageByPath } from './data/cityPages';
import { useDocumentMeta } from './lib/seo';
import { useAuthUser, getStoredUser } from './auth/authStore';
import { API_AUTH_ENABLED } from './config/featureFlags';
import { apiFetch } from './api/client';
import { uiToApiPatch } from './data/apiProperties';
import { recordPropertyView, useRecentViews } from './auth/activityStore';
import { 
  getStoredShortlist, 
  saveStoredShortlist, 
  getCachedProperties, 
  SHORTLIST_EVENT 
} from './auth/shortlistStore';
import { 
  Filter, 
  ArrowUpDown, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  RefreshCw, 
  Home, 
  Compass, 
  Building, 
  Key, 
  ArrowLeft,
  SlidersHorizontal,
  ArrowRight,
  Layers
} from 'lucide-react';

export default function App() {
  // With the real backend the database is the only source of listings. Samples
  // appear only when VITE_SHOW_SAMPLE_LISTINGS=true (see src/data/propertyApi.js).
  const [properties, setProperties] = useState(() =>
    API_AUTH_ENABLED ? SAMPLE_FEED : mergeStoredProperties(SAMPLE_FEED)
  );
  const [dataSource, setDataSource] = useState('loading'); // 'loading' | 'live' | 'offline'
  const [apiError, setApiError] = useState('');
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [selectedCity, setSelectedCity] = useState(() => {
    try {
      return localStorage.getItem('selectedCity') || 'Delhi NCR';
    } catch (e) {
      return 'Delhi NCR';
    }
  });

  const handleCityChange = useCallback((city) => {
    setSelectedCity(city);
    try {
      localStorage.setItem('selectedCity', city);
    } catch (e) {}
  }, []);
  const [activeTab, setActiveTab] = useState('buy'); // 'buy', 'rent', 'commercial', 'plot'
  
  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedBhk, setSelectedBhk] = useState([]);
  const [selectedBudget, setSelectedBudget] = useState(BUDGET_RANGES[0]);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyOwner, setOnlyOwner] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');

  // Modals & Drawers
  const [isPostPropertyOpen, setIsPostPropertyOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isShortlistOpen, setIsShortlistOpen] = useState(false);
  
  // Shortlisted property IDs (persisted across refreshes and synced to user account)
  const [shortlistIds, setShortlistIds] = useState(() => {
    const user = getStoredUser();
    return getStoredShortlist(user && user.email ? user.email : null);
  });

  // Handle URL history and routing
  const navigateTo = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fetch properties from backend if available.
  // If it fails we still render the sample dataset, but dataSource/apiError make
  // that visible in the dashboard instead of silently passing mock data off as live.
  const loadProperties = useCallback(() => {
    setDataSource('loading');
    setApiError('');
    apiFetch('/api/v1/properties?limit=100&sortBy=createdAt&sortOrder=desc')
      .then((data) => {
        // The API answers { status, data: { properties: [...] } }.
        const payload = data && data.data ? data.data : null;
        const rows = payload && Array.isArray(payload.properties) ? payload.properties : null;
        if (!rows) {
          setDataSource('offline');
          setApiError('the properties API replied in a shape this app does not understand');
          return;
        }
        const live = normalizeApiProperties(rows);
        // Browser-only listings from the old version are ignored once the API is on.
        const withLocal = (list) => (API_AUTH_ENABLED ? list : mergeStoredProperties(list));
        if (live.length > 0) {
          setProperties(withLocal([...live, ...SAMPLE_FEED]));
          setDataSource('live');
        } else {
          // The API answered properly and the database simply has no listings yet.
          setProperties(withLocal(SAMPLE_FEED));
          setDataSource('empty');
          setApiError('');
        }
      })
      .catch((err) => {
        setDataSource('offline');
        setApiError(err && err.message ? err.message : 'request failed');
      });
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  // Determine current active route for /property/:slug
  const propertyMatch = currentPath.match(/^\/property\/(.+)$/);
  const propertySlug = propertyMatch ? propertyMatch[1] : null;
  const currentProperty = propertySlug ? findPropertyBySlug(properties, propertySlug) : null;

  // The list endpoint only returns each cover photo; open a listing and the full
  // row (all photos, owner contact) is fetched once.
  const detailFetched = useRef(new Set());
  const openedApiId = currentProperty && currentProperty.source === 'api' ? String(currentProperty.id) : null;
  useEffect(() => {
    if (!openedApiId || detailFetched.current.has(openedApiId)) return;
    detailFetched.current.add(openedApiId);
    apiFetch(`/api/v1/properties/${openedApiId}`)
      .then((data) => {
        const full = normalizeApiProperty(data.data.property);
        setProperties((prev) =>
          prev.map((p) => (String(p.id) === openedApiId ? { ...p, ...full } : p))
        );
      })
      .catch(() => {});
  }, [openedApiId]);

  const isCollectionRoute = currentPath === '/collection' || currentPath === '/properties' || currentPath.startsWith('/collection');

  // SEO city landing pages: /properties-in-delhi, /properties-in-noida, ...
  const cityPage = findCityPageByPath(currentPath);

  // One place that owns the document head, so leaving a city page puts the
  // site-wide title and description back instead of leaving the city's behind.
  useDocumentMeta(
    cityPage
      ? {
          title: cityPage.metaTitle,
          description: cityPage.metaDescription,
          canonicalPath: `/${cityPage.slug}`,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: cityPage.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: { '@type': 'Answer', text: faq.a }
            }))
          }
        }
      : null
  );

  const isDashboardRoute = currentPath === '/dashboard' || currentPath.startsWith('/dashboard');

  // Signed-in account drives what the dashboard route is allowed to render.
  const authUser = useAuthUser();
  const recentViews = useRecentViews(authUser && authUser.email);
  const authEmail = authUser && authUser.email ? authUser.email : null;

  // "Recently viewed" on the buyer dashboard is built from listings this account
  // actually opened, recorded here when a /property/:slug route resolves.
  const viewedPropertyId = currentProperty ? currentProperty.id : null;
  useEffect(() => {
    if (!authEmail || !viewedPropertyId || !currentProperty) return;
    recordPropertyView(authEmail, {
      ...currentProperty,
      slug: getPropertySlug(currentProperty)
    });
  }, [authEmail, viewedPropertyId]);

  // Keep shortlist in sync with account switches and across tabs
  useEffect(() => {
    setShortlistIds(getStoredShortlist(authEmail));
  }, [authEmail]);

  useEffect(() => {
    const syncShortlist = () => {
      setShortlistIds(getStoredShortlist(authEmail));
    };
    window.addEventListener(SHORTLIST_EVENT, syncShortlist);
    window.addEventListener('storage', syncShortlist);
    return () => {
      window.removeEventListener(SHORTLIST_EVENT, syncShortlist);
      window.removeEventListener('storage', syncShortlist);
    };
  }, [authEmail]);

  // Shortlist Toggle (persisted to localStorage)
  const handleToggleShortlist = (propertyId, propObj) => {
    const rawId = propertyId;
    setShortlistIds((prev) => {
      const exists = prev.some((id) => String(id) === String(rawId));
      const next = exists
        ? prev.filter((id) => String(id) !== String(rawId))
        : [...prev, rawId];
      const targetProp = propObj || properties.find((p) => String(p.id) === String(rawId));
      saveStoredShortlist(
        authEmail,
        next,
        targetProp ? { [String(rawId)]: targetProp } : {}
      );
      return next;
    });
  };

  const handleRemoveShortlist = (propertyId) => {
    const rawId = propertyId;
    setShortlistIds((prev) => {
      const next = prev.filter((id) => String(id) !== String(rawId));
      saveStoredShortlist(authEmail, next);
      return next;
    });
  };

  const shortlistedProperties = useMemo(() => {
    const cachedMap = getCachedProperties(authEmail);
    return shortlistIds
      .map((id) => {
        const found = properties.find((p) => String(p.id) === String(id));
        if (found) return found;
        return cachedMap[String(id)] || null;
      })
      .filter(Boolean);
  }, [properties, shortlistIds, authEmail]);

  // Filtered Properties for Home preview
  const filteredProperties = useMemo(() => {
    return properties.filter((prop) => {
      // Gurgaon / Noida / Faridabad ko bhi "Delhi NCR" maana jaata hai.
      if (selectedCity && !cityMatches(prop.city, selectedCity)) {
        if (!searchQuery) return false;
      }
      if (activeTab === 'rent' && prop.purpose !== 'rent') return false;
      if (activeTab === 'buy' && prop.purpose !== 'buy') return false;
      if (activeTab === 'commercial' && prop.type !== 'commercial') return false;
      if (activeTab === 'plot' && prop.type !== 'plot') return false;
      if (selectedType !== 'all' && prop.type !== selectedType) return false;
      if (selectedBhk.length > 0) {
        const matchesBhk = selectedBhk.some((b) => prop.bhk.includes(b.split(' ')[0]));
        if (!matchesBhk) return false;
      }
      if (selectedBudget.min > 0 && prop.price < selectedBudget.min) return false;
      if (selectedBudget.max < 1000000000 && prop.price > selectedBudget.max) return false;
      if (onlyVerified && !prop.verified) return false;
      if (onlyOwner && !prop.postedBy.includes('Owner')) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inTitle = prop.title.toLowerCase().includes(q);
        const inLocality = prop.locality.toLowerCase().includes(q);
        const inCity = prop.city.toLowerCase().includes(q);
        const inDesc = prop.description?.toLowerCase().includes(q);
        if (!inTitle && !inLocality && !inCity && !inDesc) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'area-desc') return b.areaSqFt - a.areaSqFt;
      return 0;
    });
  }, [
    properties,
    selectedCity,
    activeTab,
    selectedType,
    selectedBhk,
    selectedBudget,
    onlyVerified,
    onlyOwner,
    searchQuery,
    sortBy
  ]);

  const handleAddProperty = (newProp) => {
    // A listing from the API is already in the database; only add it to the list.
    // A browser-only one (API auth off) is also written to this browser.
    if (newProp && newProp.source !== 'api') saveLocalListing(newProp);
    setProperties((prev) => [newProp, ...prev.filter((p) => String(p.id) !== String(newProp.id))]);
    navigateTo(`/property/${getPropertySlug(newProp)}`);
  };

  // Sample listings (and anything added in-browser) use the `prop-` id prefix and
  // live only in this tab. Anything else came from /api/v1/properties, so an edit
  // there has to go back to the API instead of only changing local state.
  const isBrowserOnlyListing = (id) =>
    String(id || '').startsWith('prop-') || isLocalListing(id);

  const handleUpdateProperty = async (updated) => {
    if (!isBrowserOnlyListing(updated.id)) {
      try {
        await apiFetch(`/api/v1/properties/${updated.id}`, {
          method: 'PATCH',
          json: uiToApiPatch(updated)
        });
      } catch (err) {
        throw new Error(`Not saved — the properties API rejected this change: ${err.message}`);
      }
    }

    if (isBrowserOnlyListing(updated.id)) {
      // There is no database row to PATCH for these, so the edit is kept on
      // this device instead of being dropped on the next reload.
      savePropertyEdit(updated);
    }

    setProperties((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

    return {
      message: isBrowserOnlyListing(updated.id)
        ? 'Saved on this device — the change stays after a refresh. This listing has no database row, so other devices still see the original.'
        : 'Saved to the properties API and refreshed in the table.'
    };
  };

  // Listings that live in the database are removed there (soft delete), so they
  // disappear for every visitor, not just in this browser.
  const handleDeleteProperty = async (prop) => {
    if (!prop || prop.source !== 'api') return;
    if (!window.confirm(`Delete "${prop.title}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/v1/properties/${prop.id}`, { method: 'DELETE' });
    } catch (err) {
      window.alert(`Not deleted: ${err.message}`);
      return;
    }
    setProperties((prev) => prev.filter((p) => String(p.id) !== String(prop.id)));
  };

  const handleSelectLocality = (localityName) => {
    const clean = localityName.split(',')[0];
    setSearchQuery(clean);
    navigateTo('/collection');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedBhk([]);
    setSelectedBudget(BUDGET_RANGES[0]);
    setOnlyVerified(false);
    setOnlyOwner(false);
    setSortBy('relevance');
  };

  const handleSelectProperty = (prop) => {
    navigateTo(`/property/${getPropertySlug(prop)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f7fb]">
      
      {/* 99acres Header */}
      <Header
        selectedCity={selectedCity}
        setSelectedCity={handleCityChange}
        shortlistCount={shortlistIds.length}
        onOpenShortlist={() => setIsShortlistOpen(true)}
        onOpenPostProperty={() => setIsPostPropertyOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNavigate={navigateTo}
        currentPath={currentPath}
      />

      {/* Main View Router */}
      {propertySlug ? (
        currentProperty ? (
          <PropertyDetailPage
            property={currentProperty}
            allProperties={properties}
            onNavigate={navigateTo}
            isShortlisted={shortlistIds.some((id) => String(id) === String(currentProperty.id))}
            onToggleShortlist={handleToggleShortlist}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        ) : (
          <div className="flex-1 max-w-4xl mx-auto px-4 py-20 text-center">
            <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-3" />
            <h2 className="text-2xl font-black text-slate-800">Property Listing Not Found</h2>
            <p className="text-sm text-slate-500 mt-2 mb-6 max-w-md mx-auto">
              The property you are looking for may have been removed, sold, or the link may be invalid.
            </p>
            <button
              onClick={() => navigateTo('/collection')}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm shadow-md transition inline-flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Browse All Properties</span>
            </button>
          </div>
        )
      ) : isDashboardRoute ? (
        /* Private dashboard — signed in only, and different per account role */
        <RoleDashboard
          user={authUser}
          properties={properties}
          dataSource={dataSource}
          apiError={apiError}
          onRetryFetch={loadProperties}
          onNavigate={navigateTo}
          shortlistIds={shortlistIds}
          shortlistedProperties={shortlistedProperties}
          recentViews={recentViews}
          onToggleShortlist={handleToggleShortlist}
          onOpenPostProperty={() => setIsPostPropertyOpen(true)}
          onEditProperty={(prop) => setEditingProperty(prop)}
          onDeleteProperty={handleDeleteProperty}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
      ) : cityPage ? (
        /* SEO city landing page: heading + description, listings with filters, SEO copy */
        <CityLandingPage
          page={cityPage}
          properties={properties}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          shortlistIds={shortlistIds}
          onToggleShortlist={handleToggleShortlist}
          onNavigate={navigateTo}
          onOpenAuth={() => setIsAuthOpen(true)}
          onCityChange={handleCityChange}
        />
      ) : isCollectionRoute ? (
        /* Full 99acres Detailed Collection Page with Left Filter Sidebar */
        <CollectionPage
          properties={properties}
          selectedCity={selectedCity}
          setSelectedCity={handleCityChange}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          shortlistIds={shortlistIds}
          onToggleShortlist={handleToggleShortlist}
          onNavigate={navigateTo}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
      ) : (
        /* Marketplace Home Page View */
        <>
          {/* Hero Multi-Tab Search Engine */}
          <HeroSearch
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedCity={selectedCity}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            selectedBhk={selectedBhk}
            setSelectedBhk={setSelectedBhk}
            selectedBudget={selectedBudget}
            setSelectedBudget={setSelectedBudget}
            onlyVerified={onlyVerified}
            setOnlyVerified={setOnlyVerified}
            onlyOwner={onlyOwner}
            setOnlyOwner={setOnlyOwner}
            onPerformSearch={() => navigateTo('/collection')}
          />

          {/* Market Intelligence / Trending Localities */}
          <LocalityCards onSelectLocality={handleSelectLocality} properties={properties} />

          {/* Collection Showcase Banner */}
          <section className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 text-center md:text-left">
                <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>NCRBRIX Collection View</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black">
                  Explore All Properties with Detailed Filters
                </h2>
                <p className="text-slate-200 text-xs sm:text-sm max-w-xl">
                  Filter by Budget, BHK, Locality, Possession status, RERA approval, Furnishing, Facing, and Amenities in our full collection page.
                </p>
              </div>

              <button
                onClick={() => navigateTo('/collection')}
                className="shrink-0 bg-white hover:bg-slate-100 text-brand-900 font-extrabold px-6 py-3.5 rounded-2xl text-sm shadow-lg hover:shadow-xl transition transform active:scale-95 flex items-center space-x-2"
              >
                <Layers className="w-4 h-4 text-brand-700" />
                <span>Open Collection & Filters</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Main Listings Section */}
          <main id="listings-section" className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
            
            {/* Category Shortcuts */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
              <span className="text-xs font-bold text-slate-400 uppercase shrink-0 mr-2">Quick Browse:</span>
              {PROPERTY_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedType(t.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                    selectedType === t.id
                      ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300 hover:bg-slate-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Where these listings came from — a sample is never passed off as live */}
            {dataSource === 'offline' && (
              <div className="mb-6 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-semibold">
                  <span className="font-black uppercase tracking-wide">Listings could not be loaded</span>
                  <span className="block font-medium mt-0.5">
                    The properties API did not answer{apiError ? ` (${apiError})` : ''}. Nothing below is
                    a stand-in for it — this page stays empty until the API responds.
                  </span>
                </p>
                <button
                  onClick={loadProperties}
                  className="shrink-0 inline-flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Try again</span>
                </button>
              </div>
            )}

            {dataSource === 'empty' && (
              <div className="mb-6 bg-slate-100 border border-slate-200 text-slate-700 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-semibold">
                  <span className="font-black uppercase tracking-wide">No properties listed yet</span>
                  <span className="block font-medium mt-0.5">
                    The properties API is connected and the database currently holds no listings.
                    Post one and it will appear here for every visitor.
                  </span>
                </p>
                <button
                  onClick={() => setIsPostPropertyOpen(true)}
                  className="shrink-0 bg-brand-600 hover:bg-brand-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition"
                >
                  Post a Property
                </button>
              </div>
            )}

            {/* Results Bar & Sorting */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {filteredProperties.length} Properties in {selectedCity} {searchQuery && `matching "${searchQuery}"`}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified listings with photos, floor plans & owner contact details
                </p>
              </div>

              <div className="flex items-center space-x-3 self-end sm:self-auto">
                <button
                  onClick={() => navigateTo('/collection')}
                  className="bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-brand-600" />
                  <span>Full Filter Sidebar</span>
                </button>

                {(searchQuery || selectedType !== 'all' || selectedBhk.length > 0 || onlyVerified || onlyOwner) && (
                  <button
                    onClick={resetFilters}
                    className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center space-x-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}

                <div className="flex items-center space-x-2">
                  <ArrowUpDown className="w-4 h-4 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="relevance">Sort by: Relevance</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="area-desc">Area: Largest First</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Property Cards Feed */}
            {filteredProperties.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm my-8">
                <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-3" />
                <h3 className="text-xl font-black text-slate-800">No matching properties found</h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  We couldn't find any properties matching your exact filter criteria in {selectedCity}. Try expanding your budget or resetting filters.
                </p>
                <button
                  onClick={resetFilters}
                  className="mt-6 bg-brand-600 hover:bg-brand-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition"
                >
                  Show All Properties
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    isShortlisted={shortlistIds.some((id) => String(id) === String(prop.id))}
                    onToggleShortlist={handleToggleShortlist}
                    onSelectProperty={handleSelectProperty}
                    onContactClick={handleSelectProperty}
                  />
                ))}
              </div>
            )}

            {/* View Full Collection button */}
            <div className="text-center mt-10">
              <button
                onClick={() => navigateTo('/collection')}
                className="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white font-extrabold px-8 py-3.5 rounded-2xl text-sm shadow-lg shadow-brand-500/25 transition transform active:scale-95"
              >
                <Layers className="w-4 h-4" />
                <span>View All Properties in Detailed Collection Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </main>

          {/* Interactive Home Loan EMI Calculator */}
          <EmiCalculator />
        </>
      )}

      {/* 99acres Footer */}
      <Footer onNavigate={navigateTo} />

      {/* Post Free Property Ad Modal */}
      <PostPropertyModal
        isOpen={isPostPropertyOpen}
        onClose={() => setIsPostPropertyOpen(false)}
        onPropertyAdded={handleAddProperty}
      />

      {/* Edit an existing listing from the dashboard table */}
      <EditPropertyModal
        isOpen={Boolean(editingProperty)}
        property={editingProperty}
        onClose={() => setEditingProperty(null)}
        onSave={handleUpdateProperty}
      />

      {/* User Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Shortlist Drawer */}
      <ShortlistDrawer
        isOpen={isShortlistOpen}
        onClose={() => setIsShortlistOpen(false)}
        shortlistedProperties={shortlistedProperties}
        onRemoveShortlist={handleRemoveShortlist}
        onSelectProperty={handleSelectProperty}
      />

    </div>
  );
}
